import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from '../src/App'
import { DECOR_BY_ID, SPEAKER_SPOTS, SHOP_SPEAKERS } from '../src/game/catalog'
import { REAL_SPEAKER_BY_ID } from '../src/game/products'
import { PAGE_SIZE } from '../src/components/Shop'
import { start, visit, finish } from './play'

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
  it('consent → decorate 3 areas through the shop → age → saved → result', async () => {
    // the same random draw everywhere, so every speaker spot lists the speakers in one order (L, first page)
    const rnd = vi.spyOn(Math, 'random').mockReturnValue(0.37)
    render(<App />)
    rnd.mockRestore()
    expect((screen.getByRole('button', { name: 'เริ่มเล่น' }) as HTMLButtonElement).disabled).toBe(true)
    // the purpose and privacy statement is on the first page, word for word
    screen.getByText('คำชี้แจงวัตถุประสงค์'); screen.getByText('ขอบเขตข้อมูล และความเป็นส่วนตัว')
    screen.getByText(/ผู้สำรวจยืนยันว่าจะเก็บผลการสำรวจนี้เป็นความลับ และไม่นำไปเผยแพร่ทางสื่อใด ๆ/)
    start()
    expect(inserts()).toHaveLength(0)

    // finish is locked until every area has 2 things
    expect((screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }) as HTMLButtonElement).disabled).toBe(true)

    // living: TV stand — look at 3 speakers, buy the 2nd; shelf — look at 1 speaker, buy a vase instead
    const L = visit({ spot: 'l_tv', view: [0, 1, 2], buy: 1 })
    expect(L).toHaveLength(PAGE_SIZE)
    expect(L.every(id => REAL_SPEAKER_BY_ID[id])).toBe(true)
    expect(visit({ spot: 'l_shelf', view: [0] })).toEqual(L)
    visit({ spot: 'l_shelf', tab: 'vase', buy: 0 })
    // bedroom: bedside speaker bought straight away; desk lamp
    visit({ spot: 'b_bedside', view: [], buy: 3 })
    visit({ spot: 'b_desk', tab: 'lamp', buy: 0 })
    // outdoor: party speaker, then swapped for another one; patio — leave without buying; garden chair
    visit({ spot: 'o_party', view: [0], buy: 0 })
    visit({ spot: 'o_party', view: [2], buy: 2 })
    visit({ spot: 'o_patio', view: [4, 1] })
    visit({ spot: 'o_garden', buy: 0 })

    expect((screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }) as HTMLButtonElement).disabled).toBe(false)
    finish('23–29')
    await waitFor(() => screen.getByText('บ้านของคุณ'))
    screen.getByText('ลำโพงในบ้านของคุณ')
    expect(document.querySelector('[data-home-mbti]')).toBeTruthy()
    expect(document.querySelector('[data-mbti-type]')?.textContent).toMatch(/^[EI][SN][TF][JP]$/)

    expect(inserts()).toHaveLength(1)
    const row = inserts()[0].body
    expect(row.app_version).toBe('3.11.0')
    // the 3 questions before the game: one answer per TALLRec speaker type A (compact), B (theater), C (pa)
    expect(row.type_uses.compact).toMatchObject({ uses: ['music', 'party'], own: 'have' })
    expect(row.type_uses.theater).toMatchObject({ uses: ['work'], own: 'want' })
    expect(row.type_uses.pa).toMatchObject({ uses: ['movie'], own: 'no' })
    expect(row.catalog_version).toBe('real-v8')
    // personality profile: 12 answers, 3 per dichotomy, and a 4-letter type
    expect(row.quiz_answers).toHaveLength(12)
    expect(row.mbti_type).toMatch(/^[EI][SN][TF][JP]$/)
    expect(row.axis_scores.E + row.axis_scores.I).toBe(100)
    // recommendation cards: shown after the home reached 3 and 6 things, each answered, never a speaker already seen
    expect(row.rec_feedback.length).toBeGreaterThanOrEqual(1)
    for (const r of row.rec_feedback) {
      expect(['similar', 'random']).toContain(r.basis)
      expect(['yes', 'no']).toContain(r.answer)
      expect(r.placed).toBeGreaterThanOrEqual(3)
      expect(row.product_picks.some((p: any) => p.shown.includes(r.item))).toBe(false)
    }
    // no spending limit: those fields are not recorded (the personality profile is back in 3.6.0)
    for (const f of ['budget_thb', 'attention_passed']) expect(row).not.toHaveProperty(f)
    expect(row.age_range).toBe('23–29')
    expect(row.shop_visits).toBe(9)
    expect(row.product_picks).toHaveLength(9)
    expect(row.product_picks.every((p: any) => p.kind === 'shop')).toBe(true)
    // what is left in the home: 2 per area at least, the TV speaker, the second party speaker
    expect(row.placed.l_tv).toBe(L[1])
    expect(row.placed.b_bedside).toBe(L[3])
    expect(row.placed.o_party).toBe(L[2])
    expect(DECOR_BY_ID[row.placed.l_shelf].cat).toBe('vase')
    expect(Object.keys(row.placed)).toHaveLength(6)

    // labels: one per speaker the person saw on screen (list pages and "similar" rows), in the spot where its
    // decision happened (bought, else opened, else listed)
    const labels = row.speaker_labels
    const seen = new Set(row.product_picks.flatMap((p: any) => p.shown).filter((id: string) => REAL_SPEAKER_BY_ID[id]))
    expect(labels).toHaveLength(seen.size)
    for (const id of L) expect(seen.has(id)).toBe(true)
    expect(new Set(labels.map((l: any) => l.item)).size).toBe(labels.length)
    const by = (id: string) => labels.find((l: any) => l.item === id)
    expect([by(L[1]).round, by(L[3]).round, by(L[0]).round, by(L[2]).round, by(L[4]).round, by(L[5]).round])
      .toEqual(['l_tv', 'b_bedside', 'o_party', 'o_party', 'o_patio', 'l_tv'])
    expect(by(L[4]).room).toBe('outdoor')
    // bought = Yes (the first party speaker too, though it was swapped out later)
    expect(labels.filter((l: any) => l.label === 'Yes').map((l: any) => l.item).sort()).toEqual([L[1], L[3], L[0], L[2]].sort())
    expect(by(L[0]).kept).toBe(false)
    expect(by(L[2]).kept).toBe(true)
    // looked at and not bought = viewed (History); only in the list = listed (No)
    expect(by(L[4]).basis).toBe('viewed'); expect(by(L[5]).basis).toBe('listed')
    // opened and not bought = History (not a No); only listed = No
    expect(by(L[4]).label).toBe('History'); expect(by(L[5]).label).toBe('No')
    expect(by(L[1]).viewed).toBe(true); expect(by(L[1]).views).toBe(3)
    expect(by(L[4]).ms).toBeGreaterThan(0)
    expect(by(L[1]).position).toBe(2)
    // every label carries the speaker's real brand and its kind
    for (const l of labels) { expect(l.brand).toBe(REAL_SPEAKER_BY_ID[l.item].brand); expect(l.speaker_kind).toBe(REAL_SPEAKER_BY_ID[l.item].kind) }
    // the purchase went through the checkout page
    expect(by(L[1]).checkout).toBe(true)
    expect(row.speakers_bought).toBe(4)
    expect(row.speakers_viewed).toBe(labels.filter((l: any) => l.viewed).length)
    // the speaker_* columns describe the speaker on the TV stand
    expect(row.speaker_type).toBe(REAL_SPEAKER_BY_ID[L[1]].kind)
    // money: the total of what is left in the home
    expect(row.spent_thb).toBe(Object.values(row.placed as Record<string, string>).reduce((n, id) => n + (REAL_SPEAKER_BY_ID[id]?.thb ?? DECOR_BY_ID[id].thb), 0))
    expect(row.quality_flags).toEqual([])
    expect(row.quality_ok).toBe(true)
    expect(row.catalog_version).toBe('real-v8')
    expect(row).not.toHaveProperty('name'); expect(row).not.toHaveProperty('email')
    // picks: the visit that bought the TV speaker, with the pages opened, the checkout and the brand
    const tvPick = row.product_picks.find((p: any) => p.round === 'l_tv')
    expect(tvPick.picked).toBe(L[1]); expect(tvPick.picked_is_speaker).toBe(true); expect(tvPick.brand).toBe(by(L[1]).brand)
    expect(tvPick.views.map((v: any) => v.item)).toEqual([L[0], L[1], L[2], L[1]])
    expect(tvPick.checkouts).toEqual([L[1]])
    expect(row.product_picks.find((p: any) => p.round === 'o_patio').picked).toBe('none')
    expect(row.product_picks.filter((p: any) => p.round === 'o_party')[1].removed).toBe(L[0])
    expect(SPEAKER_SPOTS.length).toBe(6)
    cleanup()
  })

  it('the player walks to a spot before its shop opens, and doors lead to the next area', () => {
    render(<App />)
    start()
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

  it('there is no spending limit: the dearest speaker can be bought, the total adds up, and "remove" takes it off', () => {
    render(<App />)
    start()
    const total = () => document.querySelector('[data-spent]')!.textContent!
    expect(total()).toContain('฿0')
    fireEvent.click(document.querySelector('[data-spot="l_tv"]')!)
    let shop = document.querySelector('[data-shop="l_tv"]') as HTMLElement
    fireEvent.change(shop.querySelector('[data-sort]')!, { target: { value: 'desc' } })
    const dear = REAL_SPEAKER_BY_ID[(shop.querySelector('button[data-item]') as HTMLElement).dataset.item!]
    expect(dear.thb).toBeGreaterThan(40000)
    fireEvent.click(shop.querySelector('button[data-item]')!)
    expect(screen.queryByText(/ไม่พอ/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'ซื้อเลย' }))
    screen.getByText('ชำระเงิน')
    fireEvent.click(screen.getByRole('button', { name: 'ยืนยันการสั่งซื้อ' }))
    expect(total()).toContain(dear.thb.toLocaleString('th-TH'))
    fireEvent.click(document.querySelector('[data-spot="l_tv"]')!)
    shop = document.querySelector('[data-shop="l_tv"]') as HTMLElement
    expect(shop.querySelector('[data-total]')!.textContent).toContain(dear.thb.toLocaleString('th-TH'))
    fireEvent.click(screen.getByRole('button', { name: 'เอาออก' }))
    expect(total()).toContain('฿0')
    cleanup()
  })

  it('the store searches, filters by speaker kind and brand, sorts by price, and logs it; backing out of checkout is kept', async () => {
    render(<App />)
    start()
    fireEvent.click(document.querySelector('[data-spot="l_tv"]')!)
    const shop = document.querySelector('[data-shop="l_tv"]') as HTMLElement
    const ids = () => [...shop.querySelectorAll('button[data-item]')].map(b => (b as HTMLElement).dataset.item!)
    expect(ids()).toHaveLength(PAGE_SIZE)
    screen.getByText(new RegExp(`ลำโพง ${SHOP_SPEAKERS.length} รายการ`))
    // kind chips: portable only, 12 on the first page and the rest after "แสดงเพิ่ม"
    const portable = SHOP_SPEAKERS.filter(s => s.kind === 'portable').length
    fireEvent.click(shop.querySelector('[data-kind="portable"]')!)
    expect(ids()).toHaveLength(PAGE_SIZE)
    fireEvent.click(screen.getByRole('button', { name: /^แสดงเพิ่ม/ }))
    expect(ids()).toHaveLength(Math.min(portable, 2 * PAGE_SIZE))
    expect(ids().every(id => REAL_SPEAKER_BY_ID[id].kind === 'portable')).toBe(true)
    fireEvent.click(shop.querySelector('[data-kind="all"]')!)
    // brand filter and price sort
    fireEvent.change(shop.querySelector('[data-brand]')!, { target: { value: 'JBL' } })
    expect(ids().every(id => REAL_SPEAKER_BY_ID[id].brand === 'JBL')).toBe(true)
    fireEvent.change(shop.querySelector('[data-brand]')!, { target: { value: 'all' } })
    fireEvent.change(shop.querySelector('[data-sort]')!, { target: { value: 'asc' } })
    const prices = ids().map(id => REAL_SPEAKER_BY_ID[id].thb)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    // search by words
    fireEvent.change(shop.querySelector('[data-search]')!, { target: { value: 'Sonos' } })
    fireEvent.submit(shop.querySelector('form[role="search"]')!)
    expect(ids()).toContain('D-SONOS-ONE')
    expect(ids().every(id => REAL_SPEAKER_BY_ID[id].brand === 'Sonos')).toBe(true)
    // open it, go to checkout, back out, leave
    fireEvent.click(shop.querySelector('button[data-item="D-SONOS-ONE"]')!)
    expect(shop.querySelector('table')!.textContent).toContain('One')
    fireEvent.click(screen.getByRole('button', { name: 'ซื้อเลย' }))
    fireEvent.click(screen.getByRole('button', { name: 'กลับไปหน้าสินค้า' }))
    fireEvent.click(screen.getByRole('button', { name: 'กลับไปดูสินค้าอื่น' }))
    fireEvent.click(screen.getByRole('button', { name: 'ปิดร้าน ไม่ซื้อตอนนี้' }))
    expect(document.querySelector('[data-shop]')).toBeNull()
    // decorate the rest and send, then read what the store logged
    for (const [spot, tab] of [['l_sofa'], ['l_wall'], ['b_wall'], ['b_window'], ['o_garden'], ['o_patio', 'lights']]) visit({ spot, tab, buy: 0 })
    const before = inserts().length
    finish('23–29')
    await waitFor(() => expect(inserts().length).toBe(before + 1))
    const row = inserts()[inserts().length - 1].body
    const tvPick = row.product_picks.find((p: any) => p.round === 'l_tv')
    expect(tvPick.search).toEqual(['Sonos'])
    expect(tvPick.filters).toEqual(['kind:portable', 'more', 'kind:all', 'brand:JBL', 'brand:all', 'sort:asc'])
    expect(tvPick.checkouts).toEqual(['D-SONOS-ONE'])
    expect(tvPick.shown.length).toBeGreaterThanOrEqual(PAGE_SIZE)
    const sonos = row.speaker_labels.find((l: any) => l.item === 'D-SONOS-ONE')
    expect(sonos).toMatchObject({ label: 'History', basis: 'checkout', checkout: true, viewed: true, brand: 'Sonos', speaker_kind: 'desktop' })
    cleanup()
  })
})
