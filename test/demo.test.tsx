import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { walkJourney } from './walk'
import { TOTAL_SPEAKERS, ROUND_IDS } from '../src/data/products'

const calls: { url: string; method: string; body: any }[] = []
beforeAll(() => {
  globalThis.fetch = vi.fn(async (input: any, init: any = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const body = init.body ? JSON.parse(init.body) : null
    calls.push({ url, method: init.method ?? 'GET', body })
    if (url.includes('mbti_dataset_count')) return new Response('3', { status: 200, headers: { 'content-type': 'application/json' } })
    return new Response(null, { status: 201 })
  }) as any
})

// Runs only in demo mode: npm run test:demo
describe.runIf(import.meta.env.VITE_DEMO === '1')('demo mode: full participant flow', () => {
  it('consent → 8 activities → age → saved in this browser → result', async () => {
    render(<App />)
    const start = screen.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }) as HTMLButtonElement
    expect(start.disabled).toBe(true)
    // nothing saved before consent
    expect(calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/mbti_dataset_responses'))).toHaveLength(0)
    const boxes = screen.getAllByRole('checkbox')
    fireEvent.click(boxes[0]); fireEvent.click(boxes[1])
    expect(start.disabled).toBe(false)
    fireEvent.click(start)

    walkJourney('INTJ', (round, opts) => round === 'trip_check'
      ? opts.find(o => o.dataset.option === 'chk_bottle')!
      : opts.find(o => /^S\d+$/.test(o.dataset.option!)) ?? opts[0])
    fireEvent.click(screen.getByText('23–29'))
    fireEvent.click(screen.getByRole('button', { name: 'ดูผลบุคลิกภาพของฉัน' }))
    await waitFor(() => screen.getByText('INTJ'))
    screen.getByText('นักวางแผนเชิงกลยุทธ์')

    const ins = calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/mbti_dataset_responses'))
    expect(ins).toHaveLength(0); expect(calls).toHaveLength(0); const { demoRows } = await import('../src/lib/demo'); expect(demoRows()).toHaveLength(1)
    const row: any = (await import('../src/lib/demo')).demoRows()[0]
    expect(row.mbti_type).toBe('INTJ')
    expect(row.quiz_answers).toHaveLength(48)
    expect(row.product_picks).toHaveLength(ROUND_IDS.length)
    expect(row.mixed_rounds).toBe(6)
    expect(row.speaker_in_mixed).toBe(6)
    expect(row.age_range).toBe('23–29')
    expect(row.speaker_labels).toHaveLength(TOTAL_SPEAKERS)
    expect(row.speaker_labels.filter((l: any) => l.label === 'Yes')).toHaveLength(7)
    expect(row.catalog_version).toBe('spk-v4'); expect(row.attention_passed).toBe(true); expect(Array.isArray(row.quality_flags)).toBe(true)
    for (const f of ['speaker_type','speaker_style','speaker_sound','speaker_price','speaker_feature','speaker_use']) expect(row[f]).toBeTruthy()
    expect(row).not.toHaveProperty('name'); expect(row).not.toHaveProperty('email')
    
    console.log('ROW', JSON.stringify(row).slice(0, 600))
    cleanup()
  })
})
