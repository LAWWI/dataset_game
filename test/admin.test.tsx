import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { makeRow } from './walk'
import App from '../src/App'
import { TOTAL_SPEAKERS, SCENE_SPEAKERS, ROUND_IDS } from '../src/data/products'

it('admin page loads rows with key and builds CSVs', async () => {
  const row = makeRow('r1')
  expect(row.quality_ok).toBe(true)
  globalThis.fetch = vi.fn(async (u: any, init: any) => {
    const body = JSON.parse(init.body)
    if (body.p_key !== 'correct-key-1') return new Response(JSON.stringify({ message: 'invalid admin key', code: '28000' }), { status: 400, headers: { 'content-type': 'application/json' } })
    return new Response(JSON.stringify([row, { ...row, id: 'r2', quality_ok: false, quality_flags: ['too_fast'] }]), { status: 200, headers: { 'content-type': 'application/json' } })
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
  fireEvent.click(screen.getByRole('button', { name: 'ดาวน์โหลด CSV (1 แถวต่อคน)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV การเปิดร้าน (1 แถวต่อครั้ง)' }))
  fireEvent.click(screen.getByRole('button', { name: 'JSONL แบบ TALLRec ทั้งหมด (มีธงคุณภาพ)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV Like/Not Like (1 แถวต่อลำโพง)' }))
  fireEvent.click(screen.getByRole('button', { name: 'JSONL ชุดคุณภาพดี (กรองแล้ว)' }))
  const jl = (await blobs[2].text()).trim().split('\n').map(l => JSON.parse(l))
  const lab = (await blobs[3].text()).replace('\uFEFF', '').split('\r\n')
  const clean = (await blobs[4].text()).trim().split('\n').map(l => JSON.parse(l))
  expect(jl).toHaveLength(2 * TOTAL_SPEAKERS)
  expect(jl.filter(j => j.output === 'Yes.')).toHaveLength(2 * (Object.keys(SCENE_SPEAKERS).length - 1))
  expect(jl.filter(j => j.meta.quality_ok === false)).toHaveLength(TOTAL_SPEAKERS)
  expect(jl.filter(j => j.meta.basis === 'none_of_these')).toHaveLength(2 * SCENE_SPEAKERS.party_bring)
  expect(clean).toHaveLength(TOTAL_SPEAKERS)
  // no answer leak: within one response and one step, every line has the same input apart from the target speaker
  const groups = new Map<string, Set<string>>()
  for (const j of jl) {
    const key = `${j.meta.response_id}|${j.meta.round}`
    const history = j.input.split('\n').slice(0, 3).join('\n')
    if (!groups.has(key)) groups.set(key, new Set())
    groups.get(key)!.add(history)
    expect(history).not.toContain(j.input.split('target speaker ')[1].replace('?', ''))
  }
  for (const h of groups.values()) expect(h.size).toBe(1)
  expect(clean.every(j => j.meta.quality_ok === true && j.meta.basis !== 'other_item')).toBe(true)
  expect(lab).toHaveLength(2 * TOTAL_SPEAKERS + 1)
  expect(lab[0]).toContain('size')
  expect(lab[0]).toContain('color')
  expect(lab[0]).toContain('quality_ok')
  expect(lab[0]).toContain('basis')
  console.log(JSON.stringify(jl[0], null, 1)); console.log(lab[0]); console.log(lab[1])
  const wide = await blobs[0].text(), long = await blobs[1].text()
  const wl = wide.replace('﻿', '').split('\r\n'), ll = long.replace('﻿', '').split('\r\n')
  console.log(wl[0]); console.log(wl[1]); console.log(ll[0]); console.log(ll[1])
  expect(wl).toHaveLength(3)
  expect(ll).toHaveLength(2 * ROUND_IDS.length + 1)
  expect(wl[0]).toContain('quality_flags')
  expect(wl[0]).toContain('pick_trip_check')
  expect(wl[0]).toContain('item_h1')
  expect(wl[0]).toContain('speaker_type')
})

it('admin page reads game rows and quiz rows side by side', async () => {
  cleanup()
  const { buildShops, productIndex } = await import('../src/game/catalog')
  const { buildGameLabels, toPicks } = await import('../src/game/record')
  const shops = buildShops(), index = productIndex(shops)
  const tv = shops.l_tv.speaker!.map(p => p.id)
  const state = { placed: { l_tv: tv[0] }, visits: [{ spot: 'l_tv', room: 'living' as const, t: 1, ms: 9000, tabs: ['speaker' as const], shown: tv, views: [{ item: tv[0], ms: 3000, t: 2 }], bought: tv[0], removed: null }] }
  const game = { id: 'g1', created_at: '2026-12-20T10:00:00Z', mbti_type: 'ENFP', app_version: '3.0.0', quality_ok: true, quality_flags: [], speaker_labels: buildGameLabels(state, index), product_picks: toPicks(state.visits, index), placed: state.placed, spent_thb: index[tv[0]].thb, budget_thb: 40000 }
  const old = makeRow('r1')
  globalThis.fetch = vi.fn(async () => new Response(JSON.stringify([game, old]), { status: 200, headers: { 'content-type': 'application/json' } })) as any
  const blobs: Blob[] = []
  URL.createObjectURL = vi.fn((b: Blob) => { blobs.push(b); return 'blob:x' }) as any
  URL.revokeObjectURL = vi.fn()
  location.hash = '#admin'
  render(<App />)
  fireEvent.change(await screen.findByLabelText('รหัสผู้ดูแล'), { target: { value: 'correct-key-1' } })
  fireEvent.click(screen.getByRole('button', { name: 'ดูข้อมูล' }))
  await waitFor(() => screen.getByText(/ข้อมูลที่เก็บได้ 2 คำตอบ/))
  fireEvent.click(screen.getByRole('button', { name: 'ดาวน์โหลด CSV (1 แถวต่อคน)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV การเปิดร้าน (1 แถวต่อครั้ง)' }))
  fireEvent.click(screen.getByRole('button', { name: 'CSV Like/Not Like (1 แถวต่อลำโพง)' }))
  const wide = (await blobs[0].text()).replace('\uFEFF', '').split('\r\n')
  const visits = (await blobs[1].text()).replace('\uFEFF', '').split('\r\n')
  const lab = (await blobs[2].text()).replace('\uFEFF', '').split('\r\n')
  expect(wide[0]).toContain('placed_l_tv')
  expect(wide.some(l => l.startsWith('g1,') && l.includes(tv[0]))).toBe(true)
  expect(visits[0]).toContain('views')
  expect(visits.some(l => l.startsWith('g1,') && l.includes(`${tv[0]}:3000`))).toBe(true)
  expect(lab.filter(l => l.startsWith('g1,'))).toHaveLength(tv.length)
  expect(lab.some(l => l.startsWith('r1,'))).toBe(true)
  location.hash = ''
})
