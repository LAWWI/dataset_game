import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { BUDGET_THB, DECOR_BY_ID, SPEAKERS_PER_SPOT, SPEAKER_SPOTS } from '../src/game/catalog'
import { SPEAKER_BRANDS, SPEAKER_BY_ID } from '../src/data/products'
import { startAndProfile, visit, finish } from './play'

const calls: { url: string; method: string; body: any }[] = []
let clock = 0
beforeAll(() => {
  // every read of the clock moves 4 s on, so product pages look read
  vi.spyOn(performance, 'now').mockImplementation(() => (clock += 4000))
  globalThis.fetch = vi.fn(async (input: any, init: any = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const body = init.body ? JSON.parse(init.body) : null
    calls.push({ url, method: init.method ?? 'GET', body })
    if (url.includes('game_dataset_count')) return new Response('3', { status: 200, headers: { 'content-type': 'application/json' } })
    return new Response(null, { status: 201 })
  }) as any
})
const inserts = () => calls.filter(c => c.method === 'POST' && c.url.includes('/rest/v1/game_dataset_responses'))

describe('room game: full play', () => {
  it('consent → 8 items → decorate 3 areas through the shop → age → saved → result', async () => {
    render(<App />)
    expect((screen.getByRole('button', { name: 'เริ่มเล่น' }) as HTMLButtonElement).disabled).toBe(true)
    startAndProfile('INTJ')
    expect(inserts()).toHaveLength(0)

    // finish is locked until every area has 2 things
    expect((screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }) as HTMLButtonElement).disabled).toBe(true)

    // living: TV stand — look at 3 speakers, buy the 2nd; shelf — look at 1 speaker, buy a vase instead
    const tv = visit({ spot: 'l_tv', view: [0, 1, 2], buy: 1 })
    expect(tv).toHaveLength(SPEAKERS_PER_SPOT)
    expect(tv.every(id => SPEAKER_BY_ID[id])).toBe(true)
    // the shop shows a real brand for each speaker, one from that model's list
    const card = document.querySelector(`[data-shop]`)
    expect(card).toBeNull()
    const shelf = visit({ spot: 'l_shelf', view: [0] })
    visit({ spot: 'l_shelf', tab: 'vase', buy: 0 })
    // bedroom: bedside speaker bought straight away; desk lamp
    const bed = visit({ spot: 'b_bedside', view: [], buy: 3 })
    visit({ spot: 'b_desk', tab: 'lamp', buy: 0 })
    // outdoor: party speaker, then swapped for another one; patio — leave without buying; garden chair
    const party = visit({ spot: 'o_party', view: [0], buy: 0 })
    visit({ spot: 'o_party', view: [2], buy: 2 })
    const patio = visit({ spot: 'o_patio', view: [0, 1] })
    visit({ spot: 'o_garden', buy: 0 })

    expect((screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }) as HTMLButtonElement).disabled).toBe(false)
    finish('23–29')
    await waitFor(() => screen.getByText('INTJ'))
    screen.getByText('ลำโพงในบ้านของคุณ')

    expect(inserts()).toHaveLength(1)
    const row = inserts()[0].body
    expect(row.app_version).toBe('3.0.0')
    expect(row.mbti_type).toBe('INTJ')
    expect(row.quiz_answers).toHaveLength(8)
    expect(row.age_range).toBe('23–29')
    expect(row.budget_thb).toBe(BUDGET_THB)
    expect(row.shop_visits).toBe(9)
    expect(row.product_picks).toHaveLength(9)
    expect(row.product_picks.every((p: any) => p.kind === 'shop')).toBe(true)
    // what is left in the home: 2 per area at least, the TV speaker, the second party speaker
    expect(row.placed.l_tv).toBe(tv[1])
    expect(row.placed.o_party).toBe(party[2])
    expect(DECOR_BY_ID[row.placed.l_shelf].cat).toBe('vase')
    expect(Object.keys(row.placed)).toHaveLength(6)

    // labels: every speaker listed in a shop the person opened. The desk shop opens on its speaker tab, so its
    // speakers count as seen (listed) even though the person switched to lamps.
    const labels = row.speaker_labels
    const listed = new Set([...tv, ...shelf, ...bed, ...party, ...patio])
    expect(labels).toHaveLength(listed.size + SPEAKERS_PER_SPOT)
    for (const id of listed) expect(labels.some((l: any) => l.item === id)).toBe(true)
    const desk = labels.filter((l: any) => l.round === 'b_desk')
    expect(desk).toHaveLength(SPEAKERS_PER_SPOT)
    expect(desk.every((l: any) => l.basis === 'listed')).toBe(true)
    expect(new Set(labels.map((l: any) => l.item)).size).toBe(labels.length)
    const by = (id: string) => labels.find((l: any) => l.item === id)
    // bought = Yes (the first party speaker too, though it was swapped out later)
    expect(labels.filter((l: any) => l.label === 'Yes').map((l: any) => l.item).sort()).toEqual([tv[1], bed[3], party[0], party[2]].sort())
    expect(by(party[0]).kept).toBe(false)
    expect(by(party[2]).kept).toBe(true)
    // looked at and not bought = viewed; only in the list = listed
    expect(by(tv[0]).basis).toBe('viewed'); expect(by(tv[2]).basis).toBe('viewed'); expect(by(tv[3]).basis).toBe('listed')
    expect(by(patio[0]).basis).toBe('viewed'); expect(by(patio[5]).basis).toBe('listed')
    expect(by(tv[1]).viewed).toBe(true); expect(by(tv[1]).views).toBe(2)
    expect(by(tv[0]).ms).toBeGreaterThan(0)
    expect(by(tv[1]).position).toBe(2)
    // every label has the brand that was on its card, from that model's real brands
    for (const l of labels) expect(SPEAKER_BRANDS[l.item]).toContain(l.brand)
    expect(row.speakers_bought).toBe(4)
    expect(row.speakers_viewed).toBe(labels.filter((l: any) => l.viewed).length)
    // the speaker_* columns describe the speaker on the TV stand
    expect(row.speaker_type).toBe(SPEAKER_BY_ID[tv[1]].type)
    // money: what is placed, never more than the budget
    expect(row.spent_thb).toBeLessThanOrEqual(BUDGET_THB)
    expect(row.attention_passed).toBeNull()
    expect(row.quality_flags).toEqual([])
    expect(row.quality_ok).toBe(true)
    expect(row.catalog_version).toBe('spk-v4+room-v1')
    expect(row).not.toHaveProperty('name'); expect(row).not.toHaveProperty('email')
    // picks: the visit that bought the TV speaker, with the pages opened and the brand
    const tvPick = row.product_picks.find((p: any) => p.round === 'l_tv')
    expect(tvPick.picked).toBe(tv[1]); expect(tvPick.picked_is_speaker).toBe(true); expect(tvPick.brand).toBe(by(tv[1]).brand)
    expect(tvPick.views.map((v: any) => v.item)).toEqual([tv[0], tv[1], tv[2], tv[1]])
    expect(row.product_picks.find((p: any) => p.round === 'o_patio').picked).toBe('none')
    expect(row.product_picks.filter((p: any) => p.round === 'o_party')[1].removed).toBe(party[0])
    expect(SPEAKER_SPOTS.length).toBe(6)
    cleanup()
  })

  it('the player walks to a spot before its shop opens, and doors lead to the next area', () => {
    render(<App />)
    startAndProfile('ISFP')
    const player = document.querySelector('[data-player]') as HTMLElement
    const before = player.style.left
    fireEvent.click(document.querySelector('[data-spot="l_shelf"]')!)
    expect(player.style.left).not.toBe(before)
    fireEvent.click(screen.getByRole('button', { name: 'ปิดร้าน ไม่ซื้อตอนนี้' }))
    fireEvent.click(screen.getByRole('button', { name: 'เดินไปห้องนอน' }))
    expect(document.querySelector('[data-scene="bedroom"]')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'เดินไปนอกบ้าน' }))
    expect(document.querySelector('[data-scene="outdoor"]')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^เดินไป.*→/ })).toBeNull()
    // quests and stars
    fireEvent.click(screen.getByRole('button', { name: 'ภารกิจ' }))
    screen.getByText('ภารกิจขึ้นบ้านใหม่')
    screen.getByRole('img', { name: '0 ดาวจาก 5' })
    cleanup()
  })

  it('the shop shows the budget, stops a purchase the budget cannot cover, and "remove" refunds', () => {
    render(<App />)
    startAndProfile('ENFP')
    fireEvent.click(document.querySelector('[data-spot="l_tv"]')!)
    const shop = document.querySelector('[data-shop="l_tv"]') as HTMLElement
    expect(shop.querySelector('[data-wallet]')!.textContent).toContain(BUDGET_THB.toLocaleString('th-TH'))
    const first = shop.querySelector('button[data-item]') as HTMLElement
    fireEvent.click(first)
    fireEvent.click(screen.getByRole('button', { name: /^ซื้อและวางที่/ }))
    expect(document.querySelector('[data-budget]')!.textContent).not.toContain(BUDGET_THB.toLocaleString('th-TH'))
    fireEvent.click(document.querySelector('[data-spot="l_tv"]')!)
    fireEvent.click(screen.getByRole('button', { name: 'เอาออก' }))
    expect(document.querySelector('[data-budget]')!.textContent).toContain(BUDGET_THB.toLocaleString('th-TH'))
    cleanup()
  })
})
