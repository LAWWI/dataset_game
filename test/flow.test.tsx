import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { ROUND_IDS, SCENE_SPEAKERS, TOTAL_SPEAKERS, type SceneRound } from '../src/data/products'
import { walkJourney } from './walk'

const calls: { url: string; method: string; body: any }[] = []
let clock = 0
beforeAll(() => {
  // every read of the clock moves 5 s on, so picks look like a person reading the cards
  vi.spyOn(performance, 'now').mockImplementation(() => (clock += 5000))
  globalThis.fetch = vi.fn(async (input: any, init: any = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const body = init.body ? JSON.parse(init.body) : null
    calls.push({ url, method: init.method ?? 'GET', body })
    if (url.includes('mbti_dataset_count')) return new Response('3', { status: 200, headers: { 'content-type': 'application/json' } })
    return new Response(null, { status: 201 })
  }) as any
})

describe('full participant flow', () => {
  it('consent → 8 activities (48 items, 24 picks, home split by accessory kind, linked steps, no direct music question) → age → saved → result', async () => {
    render(<App />)
    const start = screen.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }) as HTMLButtonElement
    expect(start.disabled).toBe(true)
    // nothing saved before consent
    expect(calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/mbti_dataset_responses'))).toHaveLength(0)
    const boxes = screen.getAllByRole('checkbox')
    fireEvent.click(boxes[0]); fireEvent.click(boxes[1])
    expect(start.disabled).toBe(false)
    fireEvent.click(start)

    // Personality items aiming for INTJ; picks: a speaker whenever one is shown, except "none" in the party scene
    // running in the workout step and then the sport earbuds there; the bottle in the attention check.
    const { seenRounds, speakers } = walkJourney('INTJ', (round, opts, none) => {
      const spk = opts.filter(o => /^S\d+$/.test(o.dataset.option!))
      if (round === 'trip_check') { expect(none).toBeUndefined(); return opts.find(o => o.dataset.option === 'chk_bottle')! }
      expect(none).toBeTruthy()
      if (round === 'home_speaker') {
        expect(spk).toHaveLength(SCENE_SPEAKERS.home_speaker)
        expect(opts).toHaveLength(spk.length)
      } else if (round in SCENE_SPEAKERS) {
        expect(spk).toHaveLength(SCENE_SPEAKERS[round as SceneRound])
        expect(opts.length - spk.length).toBeGreaterThanOrEqual(4)
      } else expect(spk).toHaveLength(0)
      expect(opts.length).toBeGreaterThanOrEqual(4)
      if (round === 'party_bring') return none!
      if (round === 'workout_type') return opts.find(o => o.dataset.option === 'wo_run')!
      if (round === 'workout_gear') return opts.find(o => o.dataset.option === 'wg_earbuds')!
      return spk[0] ?? opts[0]
    })
    expect(seenRounds).toEqual(ROUND_IDS)
    expect(new Set(speakers).size).toBe(speakers.length)
    expect(speakers).toHaveLength(TOTAL_SPEAKERS)
    fireEvent.click(screen.getByText('23–29'))
    fireEvent.click(screen.getByRole('button', { name: 'ดูผลบุคลิกภาพของฉัน' }))
    await waitFor(() => screen.getByText('INTJ'))
    screen.getByText('นักวางแผนเชิงกลยุทธ์')

    const ins = calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/mbti_dataset_responses'))
    expect(ins).toHaveLength(1)
    const row = ins[0].body
    expect(row.mbti_type).toBe('INTJ')
    expect(row.quiz_answers).toHaveLength(48)
    expect(new Set(row.quiz_answers.map((a: any) => a.activity)).size).toBe(8)
    expect(row.axis_scores).toEqual({ E: 0, I: 100, S: 0, N: 100, T: 100, F: 0, J: 100, P: 0 })
    expect(row.product_picks).toHaveLength(24)
    expect(row.product_picks.some((p: any) => /music|audio/.test(p.round))).toBe(false)
    expect(row.mixed_rounds).toBe(6)
    expect(row.speaker_in_mixed).toBe(5)
    expect(row.age_range).toBe('23–29')
    expect(row.speaker_labels).toHaveLength(TOTAL_SPEAKERS)
    expect(row.speaker_labels.filter((l: any) => l.label === 'Yes')).toHaveLength(6)
    expect(row.speaker_labels.filter((l: any) => l.basis === 'none_of_these')).toHaveLength(SCENE_SPEAKERS.party_bring)
    expect(row.speaker_labels.filter((l: any) => l.basis === 'other_item')).toHaveLength(0)
    // linked steps: the workout gear followed "running"; a speaker picked early on swaps the music item in later
    expect(row.product_picks.find((p: any) => p.round === 'workout_gear').built_on).toBe('wo_run')
    // since 2.7.0 no card shows a brand, so no pick or label carries one
    expect(row.product_picks.every((p: any) => p.brand === undefined)).toBe(true)
    expect(row.speaker_labels.every((l: any) => l.brand === undefined)).toBe(true)
    expect(document.querySelectorAll('[data-brand]').length).toBe(0)
    // the speaker picked in the speaker-only home step is no music sign; the desk and kitchen speakers are the two signs
    expect(row.product_picks.find((p: any) => p.round === 'desk_finish').music).toBe(false)
    for (const id of ['trip_gear', 'beach_pack', 'game_setup', 'party_bring']) expect(row.product_picks.find((p: any) => p.round === id).music).toBe(true)
    expect(row.product_picks.find((p: any) => p.round === 'party_bring').shown).toContain('pb_mic')
    expect(row.speaker_labels.filter((l: any) => l.round === 'party_bring').every((l: any) => l.music === true)).toBe(true)
    expect(new Set(row.speaker_labels.map((l: any) => l.item)).size).toBe(TOTAL_SPEAKERS)
    expect(row.catalog_version).toBe('spk-v4')
    expect(row.attention_passed).toBe(true)
    expect(row.none_rounds).toBe(1)
    expect(row.quality_flags).toEqual([])
    expect(row.quality_ok).toBe(true)
    expect(row.median_pick_ms).toBeGreaterThanOrEqual(1500)
    // speaker_* columns describe the speaker chosen for the living room; the pick itself records that speaker's type
    const tv = row.product_picks.find((p: any) => p.round === 'home_speaker')
    expect(tv.kind).toBe('speaker')
    expect(tv.picked_is_speaker).toBe(true)
    expect(row.speaker_type).toBe(tv.picked_value)
    for (const f of ['speaker_type','speaker_style','speaker_sound','speaker_price','speaker_feature','speaker_use']) expect(row[f]).toBeTruthy()
    expect(row.app_version).toBe('2.7.0')
    expect(row).not.toHaveProperty('name'); expect(row).not.toHaveProperty('email')
    console.log('ROW', JSON.stringify(row).slice(0, 600))
    cleanup()
  })
})
