import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { start, visit, finish } from './play'

const calls: { url: string; method: string; body: any }[] = []
let clock = 0
beforeAll(() => {
  vi.spyOn(performance, 'now').mockImplementation(() => (clock += 4000))
  globalThis.fetch = vi.fn(async (input: any, init: any = {}) => {
    calls.push({ url: typeof input === 'string' ? input : input.url, method: init.method ?? 'GET', body: init.body ?? null })
    return new Response(null, { status: 201 })
  }) as any
})

// Runs only in demo mode: npm run test:demo
describe.runIf(import.meta.env.VITE_DEMO === '1')('demo mode: full play', () => {
  it('plays the room game and keeps the result in this browser only', async () => {
    render(<App />)
    start()
    // cheapest first, so the three speakers are different ones
    visit({ spot: 'l_tv', view: [0], buy: 0, sort: 'asc' })
    visit({ spot: 'b_bedside', view: [0], buy: 1, sort: 'asc' })
    visit({ spot: 'o_garden', tab: 'speaker', view: [0], buy: 2, sort: 'asc' })
    for (const spot of ['l_sofa', 'b_window', 'o_patio']) visit({ spot, view: [0], buy: 0, sort: 'asc' })
    finish()
    await waitFor(() => screen.getByText('บ้านของคุณ'))
    expect(calls).toHaveLength(0)
    const { demoRows } = await import('../src/lib/demo')
    expect(demoRows()).toHaveLength(1)
    const row: any = demoRows()[0]
    expect(row.app_version).toBe('3.10.0')
    expect(row.mbti_type).toMatch(/^[EI][SN][TF][JP]$/)
    expect(row).not.toHaveProperty('budget_thb')
    expect(Object.keys(row.placed)).toHaveLength(6)
    expect(row.speakers_bought).toBe(3)
    expect(row.speaker_labels.filter((l: any) => l.label === 'Yes')).toHaveLength(3)
    expect(row.quality_ok).toBe(true)
    for (const f of ['speaker_type', 'speaker_style', 'speaker_sound', 'speaker_price', 'speaker_feature', 'speaker_use']) expect(row[f]).toBeTruthy()
    cleanup()
  })
})
