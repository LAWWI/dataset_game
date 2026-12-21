import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { REAL_SPEAKERS } from '../src/game/products'
import { gameRow, index, tvList } from './rows'

it('admin page loads game rows with the key and builds every export with like / history', async () => {
  const row = gameRow('r1')
  expect(row.quality_ok).toBe(true)
  globalThis.fetch = vi.fn(async (u: any, init: any) => {
    const body = JSON.parse(init.body)
    if (body.p_key !== 'correct-key-1') return new Response(JSON.stringify({ message: 'invalid admin key', code: '28000' }), { status: 400, headers: { 'content-type': 'application/json' } })
    return new Response(JSON.stringify([row, gameRow('r2', true)]), { status: 200, headers: { 'content-type': 'application/json' } })
  }) as any
  const blobs: Blob[] = []
  URL.createObjectURL = vi.fn((b: Blob) => { blobs.push(b); return 'blob:x' }) as any
  URL.revokeObjectURL = vi.fn()
  location.hash = '#admin'
  render(<App />)
  const input = await screen.findByLabelText('รหัสผู้ดูแล')
  fireEvent.change(input, { target: { value: 'wrong-key-1' } })
  fireEvent.click(screen.getByRole('button', { name: 'ดูข้อมูล' }))
  await waitFor(() => screen.getByText('รหัสผู้ดูแลไม่ถูกต้อง'))
  fireEvent.change(input, { target: { value: 'correct-key-1' } })
  fireEvent.click(screen.getByRole('button', { name: 'ดูข้อมูล' }))
  await waitFor(() => screen.getByText(/ข้อมูลที่เก็บได้ 2 คำตอบ/))
  expect(document.body.textContent).not.toMatch(/MBTI|บุคลิก/)
  fireEvent.click(screen.getByRole('button', { name: 'ดาวน์โหลด CSV (1 แถวต่อคน)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV การเปิดร้าน (1 แถวต่อครั้ง)' }))
  fireEvent.click(screen.getByRole('button', { name: 'JSON แบบ TALLRec ทั้งหมด (มีธงคุณภาพ)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV Like/History (1 แถวต่อลำโพง)' }))
  fireEvent.click(screen.getByRole('button', { name: 'JSON ชุดคุณภาพดี (กรองแล้ว)' }))
  const csv = async (i: number) => (await blobs[i].text()).replace('\uFEFF', '').split('\r\n')
  const jsonArr = async (i: number) => JSON.parse(await blobs[i].text()) as any[]
  const wide = await csv(0), visits = await csv(1), tall = await jsonArr(2), lab = await csv(3), clean = await jsonArr(4)

  expect(wide).toHaveLength(3)
  expect(wide[0]).toContain('placed_l_tv'); expect(wide[0]).toContain('speakers_history'); expect(wide[0]).toContain('spent_thb'); expect(wide[0]).toContain('uses_compact'); expect(wide[0]).toContain('own_theater'); expect(wide[0]).toContain('own_pa')
  expect(wide[0]).not.toMatch(/budget|attention|pct_E|item_h1/); expect(wide[0]).toContain('mbti_type'); expect(wide[0]).toContain('rec_random_no')
  expect(visits[0].split(',')).toEqual(['response_id', 'created_at', 'spot', 'room', 'bought', 'bought_is_speaker', 'bought_brand', 'bought_position', 'shown', 'ms', 'tabs', 'views', 'checkouts', 'removed', 't_sec', 'quality_flags', 'quality_ok'])
  expect(visits).toHaveLength(2 + 1 + 1)
  // CSV: one line per speaker seen; History for the 2 opened and not bought (one of them by the careless player)
  expect(lab).toHaveLength(24 + 12 + 1)
  const col = lab[0].split(',').indexOf('label')
  const vals = lab.slice(1).map(l => l.split(',')[col])
  expect(vals.filter(v => v === 'Yes')).toHaveLength(2)
  expect(vals.filter(v => v === 'History')).toHaveLength(3)
  // JSON: bought = Yes, opened and not bought (History) = No, only listed = left out
  expect(tall).toHaveLength(2 + 3)
  expect(tall.every(j => (j.output === 'Yes') === (j.meta.basis === 'bought'))).toBe(true)
  expect(tall.filter(j => j.output === 'No').every(j => j.meta.basis === 'viewed' || j.meta.basis === 'checkout')).toBe(true)
  expect(tall.filter(j => j.output === 'Yes')).toHaveLength(2)
  expect(clean).toHaveLength(4)
  expect(clean.every(j => j.meta.quality_ok === true)).toBe(true)
  // no answer leak: every row of one spot has the same context block, and never the target itself
  const groups = new Map<string, Set<string>>()
  for (const j of tall) {
    const key = `${j.meta.response_id}|${j.meta.round}`
    const [ctx, target] = j.input.split('\n\nTarget Product: ')
    if (!groups.has(key)) groups.set(key, new Set())
    groups.get(key)!.add(ctx)
    expect(ctx).not.toContain(`- ${target} (`)
  }
  for (const h of groups.values()) expect(h.size).toBe(1)
  const party = clean.find(j => j.meta.round === 'o_party')
  expect(party.output).toBe('Yes')
  const cleanName = (id: string) => index[id].name.replace(/\s*\([^)]*[\u0E00-\u0E7F][^)]*\)\s*/g, '').trim()
  expect(party.input).toContain(`- ${cleanName(tvList[1])} (Score: `)
  expect(party.input).toContain(`- ${cleanName(tvList[0])} (Score: `)
  expect(party.input).toContain('Type: ')
  expect(party.input).toContain(`\n\nTarget Product: ${cleanName(party.meta.item_id)}`)
  expect(REAL_SPEAKERS.length).toBeGreaterThanOrEqual(150)
  cleanup()
  location.hash = ''
})
