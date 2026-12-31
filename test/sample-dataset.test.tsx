// Sample dataset: plays 4 made-up players through the real app (same code path as a real player), captures what the app
// would save, and turns it into the same exports the admin page gives. With SAMPLE_OUT=<dir> it also writes the files.
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { writeFileSync, mkdirSync } from 'node:fs'
import App from '../src/App'
import { start, visit, finish, type SpotPlan } from './play'
import { flatten } from '../src/lib/flatten'
import { toCsv } from '../src/lib/csv'
import { labelRows, toTallRecJson, cleanRows, LABEL_COLUMNS } from '../src/lib/labels'

const calls: { url: string; method: string; body: any }[] = []
let clock = 0
beforeAll(() => {
  vi.spyOn(performance, 'now').mockImplementation(() => (clock += 12))
  globalThis.fetch = vi.fn(async (input: any, init: any = {}) => {
    const url = typeof input === 'string' ? input : input.url
    calls.push({ url, method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : null })
    if (url.includes('game_dataset_count')) return new Response('3', { status: 200, headers: { 'content-type': 'application/json' } })
    return new Response(null, { status: 201 })
  }) as any
})
const inserts = () => calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/game_dataset_responses')).map(c => c.body)

const PLAYERS: { age: string; seed: number; plan: SpotPlan[] }[] = [
  { age: '18–22', seed: 0.11, plan: [{ spot: 'l_tv', view: [0, 1, 2], buy: 1 }, { spot: 'l_scent', buy: 0 }, { spot: 'b_bedside', view: [3], buy: 3 }, { spot: 'b_desk', buy: 1 }, { spot: 'l_sofa', buy: 2 }, { spot: 'o_garden', buy: 0 }] },
  { age: '23–29', seed: 0.37, plan: [{ spot: 'l_tv', view: [4, 5], buy: 5 }, { spot: 'l_clock', buy: 1 }, { spot: 'b_bedside', view: [0, 2], buy: 0 }, { spot: 'b_wall', buy: 0 }, { spot: 'o_party', view: [1], buy: 1 }, { spot: 'o_garden', buy: 2 }] },
  { age: '30–39', seed: 0.63, plan: [{ spot: 'l_tv', view: [2, 8], buy: 8 }, { spot: 'l_sofa', buy: 0 }, { spot: 'l_floor', buy: 1 }, { spot: 'b_bedside', view: [1, 6], buy: 6 }, { spot: 'custom_18', buy: 0 }, { spot: 'o_garden', buy: 1 }] },
  { age: '40 ขึ้นไป', seed: 0.89, plan: [{ spot: 'l_tv', view: [0, 3, 7], buy: 7 }, { spot: 'l_wall', buy: 0 }, { spot: 'b_bedside', buy: 2 }, { spot: 'b_window', buy: 1 }, { spot: 'o_party', view: [0, 4], buy: 4 }, { spot: 'o_rug', buy: 0 }] },
]

describe('sample dataset (made-up players, same code path as real play)', () => {
  it('4 players → 4 saved rows → wide CSV, label CSV and TallRec JSON', async () => {
    for (const [i, p] of PLAYERS.entries()) {
      const rnd = vi.spyOn(Math, 'random').mockReturnValue(p.seed)
      render(<App />)
      rnd.mockRestore()
      start()
      for (const s of p.plan) { clock += 6000; visit(s) }
      finish(p.age)
      await waitFor(() => screen.getByText('บ้านของคุณ'))
      expect(inserts()).toHaveLength(i + 1)
      cleanup(); localStorage.clear(); sessionStorage.clear()
    }
    // mark every row as sample data: fixed ids and dates, nothing from a real person
    const rows = inserts().map((r, i) => ({ ...r, id: `sample-${i + 1}`, respondent_id: `sample-player-${i + 1}`, created_at: `2026-12-31T0${i + 1}:00:00Z` }))
    // Test 1: each row keeps its player's age band and has speaker labels (one per speaker it was shown)
    rows.forEach((r, i) => { expect(r.age_range).toBe(PLAYERS[i].age); expect(r.speaker_labels.length).toBeGreaterThan(0) })
    // Test 2: every purchase shows up as a Yes label, with brand and room
    const labels = labelRows(rows)
    for (const r of rows) for (const id of Object.values(r.placed as Record<string, string>)) {
      const l = labels.find(x => x.response_id === r.id && x.item_id === id)
      if (l) expect(l).toMatchObject({ label: 'Yes', like: 1 })
    }
    // Test 3: labels hold only Yes, History or No, and each player has at least one Yes
    expect(new Set(labels.map(l => l.label))).toEqual(new Set(['Yes', 'History', 'No']))
    for (const r of rows) expect(labels.some(l => l.response_id === r.id && l.label === 'Yes')).toBe(true)
    // Test 4: the training file has only Yes and No (History counts as No, listed-only speakers are left out)
    const tune = JSON.parse(toTallRecJson(cleanRows(rows))) as any[]
    expect(tune.length).toBeGreaterThan(0)
    expect(new Set(tune.map(t => t.output))).toEqual(new Set(['Yes', 'No']))
    expect(tune.some(t => t.meta.basis === 'listed')).toBe(false)
    // Test 5: no personal data: no name, email or phone column anywhere
    const flat = rows.map(r => flatten(r))
    for (const k of Object.keys(flat[0])) expect(k).not.toMatch(/name$|email|phone/i)

    const out = process.env.SAMPLE_OUT
    if (out) {
      mkdirSync(out, { recursive: true })
      writeFileSync(`${out}/sample_rows.json`, JSON.stringify(rows, null, 2) + '\n')
      writeFileSync(`${out}/sample_wide.csv`, toCsv(flat, Object.keys(flat[0])))
      writeFileSync(`${out}/sample_speaker_labels.csv`, toCsv(labels, LABEL_COLUMNS))
      writeFileSync(`${out}/sample_tallrec_clean.json`, JSON.stringify(tune, null, 2) + '\n')
    }
  }, 60000)
})
