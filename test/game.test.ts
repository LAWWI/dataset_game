import { describe, it, expect } from 'vitest'
import { buildShops, productIndex, DECOR, SPOTS, SPEAKER_SPOTS, CAT_TH, SHOP_SPEAKERS } from '../src/game/catalog'
import { photoOf } from '../src/game/photos'
import { REAL_SPEAKERS, REAL_SPEAKER_BY_ID } from '../src/game/products'
import { buildGameLabels, toPicks, fitPicks, assessGame, PICKS_LIMIT, type GameState, type Visit } from '../src/game/record'
import { labelRows, toTallRecJson, cleanRows, LABEL_COLUMNS } from '../src/lib/labels'
import { flatten } from '../src/lib/flatten'
import { computeStats } from '../src/lib/stats'

describe('shops', () => {
  it('every speaker spot lists every speaker with a real photo (and only those), 3 kinds, with real brand and model names, in a per-person order', () => {
    expect(REAL_SPEAKERS.length).toBeGreaterThanOrEqual(150)
    for (const k of ['portable', 'desktop', 'theater']) expect(REAL_SPEAKERS.filter(s => s.kind === k).length).toBeGreaterThanOrEqual(50)
    expect(new Set(REAL_SPEAKERS.map(s => s.id)).size).toBe(REAL_SPEAKERS.length)
    expect(REAL_SPEAKERS.every(s => s.color && s.brand && s.model && s.thb > 0)).toBe(true)
    // the shop sells only models with a real photo (catalog real-v3), still all 3 kinds
    expect(SHOP_SPEAKERS.length).toBeGreaterThanOrEqual(131)
    expect(SHOP_SPEAKERS.every(s => photoOf(s.id))).toBe(true)
    for (const k of ['portable', 'desktop', 'theater']) expect(SHOP_SPEAKERS.filter(s => s.kind === k).length, k).toBeGreaterThanOrEqual(8)
    // every decor category has at least 10 real products
    for (const c of Object.keys(CAT_TH)) if (c !== 'speaker') expect(DECOR.filter(d => d.cat === c).length, c).toBeGreaterThanOrEqual(25)
    expect(new Set(DECOR.map(d => d.id)).size).toBe(DECOR.length)
    expect(DECOR.every(d => d.tone && d.brand && d.thb > 0)).toBe(true)
    const orders = new Set<string>()
    for (let n = 0; n < 50; n++) {
      const shops = buildShops()
      for (const spot of SPEAKER_SPOTS) {
        const list = shops[spot.id].speaker!
        expect(new Set(list.map(p => p.id))).toEqual(new Set(SHOP_SPEAKERS.map(s => s.id)))
        expect(list.every(p => p.img)).toBe(true)
        for (const p of list) {
          const r = REAL_SPEAKER_BY_ID[p.id]
          expect(p.brand).toBe(r.brand)
          expect(p.name).toBe(`${r.brand} ${r.model}`)
          expect(p.kind).toBe(r.kind)
          expect(p.table.length).toBeGreaterThanOrEqual(6)
        }
        orders.add(list.map(p => p.id).join())
      }
    }
    expect(orders.size).toBeGreaterThan(100)
  })
  it('every tab has things to buy, and every spot has a tab', () => {
    const shops = buildShops()
    for (const spot of SPOTS) for (const c of spot.cats) expect(shops[spot.id][c]!.length, `${spot.id} ${c}`).toBeGreaterThanOrEqual(4)
    for (const d of DECOR) expect(CAT_TH[d.cat]).toBeTruthy()
  })
})

const visitOf = (v: Partial<Visit> & { spot: string }): Visit => ({ room: SPOTS.find(s => s.id === v.spot)!.room, t: 0, ms: 9000, tabs: ['speaker'], shown: [], views: [], bought: null, removed: null, ...v })

describe('records', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const tv = shops.l_tv.speaker!.map(p => p.id)
  // the same 24 speakers in another order, so the party purchase is a different model
  const party = [...tv].reverse()
  const state: GameState = {
    placed: { l_tv: tv[0], o_party: party[1] },
    visits: [
      visitOf({ spot: 'l_tv', shown: tv, views: [{ item: tv[0], ms: 5000, t: 3 }, { item: tv[2], ms: 2000, t: 9 }], bought: tv[0] }),
      visitOf({ spot: 'o_party', shown: party, views: [{ item: party[1], ms: 4000, t: 30 }], bought: party[1] }),
    ],
  }
  it('labels, CSV, JSONL and the wide CSV read the game rows', () => {
    const labels = buildGameLabels(state, index)
    // one label per speaker per person, in the round (spot) where its decision happened
    expect(labels).toHaveLength(SHOP_SPEAKERS.length)
    expect(labels.filter(l => l.round === 'o_party').map(l => l.item)).toEqual([party[1]])
    const row = { id: 'r1', created_at: 'now', quality_ok: true, quality_flags: [], speaker_labels: labels, product_picks: toPicks(state.visits, index), placed: state.placed, spent_thb: 1 }
    const csv = labelRows([row])
    expect(csv).toHaveLength(SHOP_SPEAKERS.length)
    expect(LABEL_COLUMNS).toEqual(expect.arrayContaining(['room', 'position', 'viewed', 'views', 'kept', 'brand', 'checkout', 'history']))
    expect(LABEL_COLUMNS).not.toContain('mbti_type')
    expect(csv.find(c => c.item_id === tv[0])).toMatchObject({ label: 'Yes', like: 1, basis: 'bought', viewed: 1, kept: 1, room: 'living' })
    expect(csv.find(c => c.item_id === tv[2])).toMatchObject({ label: 'History', like: 0, history: 1, basis: 'viewed', viewed: 1 })
    expect(csv.find(c => c.item_id === tv[3])).toMatchObject({ label: 'No', like: 0, history: 0, basis: 'listed', viewed: 0 })
    for (const c of csv) expect(c.brand).toBe(REAL_SPEAKER_BY_ID[c.item_id as string].brand)
    expect(csv.find(c => c.item_id === party[1])).toMatchObject({ label: 'Yes', basis: 'bought', room: 'outdoor', position: 2 })
    // fine-tuning file: bought = Yes, opened and not bought (History) = No, speakers only listed are left out
    const items = JSON.parse(toTallRecJson(cleanRows([row]))) as any[]
    expect(items).toHaveLength(3)
    expect(items.filter(j => j.output === 'Yes').map(j => j.meta.item_id).sort()).toEqual([tv[0], party[1]].sort())
    expect(items.find(j => j.meta.item_id === tv[2])).toMatchObject({ output: 'No', meta: { basis: 'viewed' } })
    expect(items.some(j => j.meta.basis === 'listed')).toBe(false)
    const cleanName = (id: string) => index[id].name.replace(/\s*\([^)]*[\u0E00-\u0E7F][^)]*\)\s*/g, '').trim()
    const t0 = items.find(j => j.meta.item_id === tv[0])
    // the TV speaker's own spot (where tv[2] was opened) stays out of its input; the party purchase is in it
    expect(t0.input).toContain(`Context items:\n- ${cleanName(party[1])} (Score: 0.90, Type: `)
    expect(t0.input).toContain(`\n\nTarget Product: ${cleanName(tv[0])}`)
    expect(t0.input).not.toContain(cleanName(tv[2]))
    expect(t0.input).not.toMatch(/MBTI|personality|History/)
    // the party purchase gets the TV purchase (0.90) above the speaker opened at the TV (2000ms -> 0.30)
    const tp = items.find(j => j.meta.item_id === party[1])
    expect(tp.input).toContain(`- ${cleanName(tv[0])} (Score: 0.90, Type: `)
    expect(tp.input).toContain(`- ${cleanName(tv[2])} (Score: 0.30, Type: `)
    expect(tp.input.indexOf(cleanName(tv[0]))).toBeLessThan(tp.input.indexOf(cleanName(tv[2])))
    const flat = flatten(row)
    expect(flat.placed_l_tv).toBe(tv[0])
    expect(flat.speakers_history).toBe(tv[2])
    expect(Object.keys(flat).some(k => /budget|attention|pct_|item_/.test(k))).toBe(false)
    expect(flat).toHaveProperty('mbti_type'); expect(flat).toHaveProperty('rec_similar_yes')
    const s = computeStats([row])
    expect(s.basis.find(b => b.key === 'bought')!.n).toBe(2)
    expect(s.basis.find(b => b.key === 'listed')!.n).toBe(SHOP_SPEAKERS.length - 3)
    expect(s.coverage.catalog).toBe(SHOP_SPEAKERS.length)
    expect(s.brands.length).toBeGreaterThan(0)
  })
  it('going to checkout and backing out is its own signal, and search and filters are kept', () => {
    const st: GameState = { placed: {}, visits: [visitOf({ spot: 'l_tv', shown: tv, views: [{ item: tv[4], ms: 6000, t: 2 }], checkouts: [tv[4]], search: ['jbl'], filters: ['kind:portable', 'sort:price_asc'] })] }
    const labels = buildGameLabels(st, index)
    expect(labels.find(l => l.item === tv[4])).toMatchObject({ label: 'History', basis: 'checkout', checkout: true, viewed: true })
    const pick = toPicks(st.visits, index)[0]
    expect(pick.search).toEqual(['jbl']); expect(pick.filters).toEqual(['kind:portable', 'sort:price_asc']); expect(pick.checkouts).toEqual([tv[4]])
    // a checkout is history too (not a purchase), and still kept in the clean set
    const row = { id: 'r2', created_at: 'now', quality_ok: true, quality_flags: [], speaker_labels: labels, product_picks: [pick], placed: {} }
    expect(cleanRows([row])[0].speaker_labels.map((l: any) => l.item)).toContain(tv[4])
    expect(labelRows([row]).find(c => c.item_id === tv[4])!.checkout).toBe(1)
    expect(computeStats([row]).basis.find(b => b.key === 'checkout')!.n).toBe(1)
  })
  it('labels stay under the database size limit and never drop a purchase, checkout or opened product', async () => {
    const { fitLabels, LABELS_LIMIT } = await import('../src/game/record')
    const st: GameState = { placed: {}, visits: [visitOf({ spot: 'l_tv', shown: tv, views: [{ item: tv[3], ms: 5000, t: 1 }], checkouts: [tv[5]], bought: tv[9] })] }
    const one = buildGameLabels(st, index)
    // a visit that pages through four pages of the shop (48 cards) fits whole; with 131 speakers (3.9.0) a visit that
    // pages through every card can pass the limit, and then only listed-only (No) labels are dropped
    const fourPages = buildGameLabels({ placed: {}, visits: [visitOf({ spot: 'l_tv', shown: tv.slice(0, 48), views: [{ item: tv[3], ms: 5000, t: 1 }], checkouts: [tv[5]], bought: tv[9] })] }, index)
    expect(fitLabels(fourPages)).toEqual(fourPages)
    // make an oversized list from copies of the listed-only labels
    const all = [...one, ...Array.from({ length: 6 }, (_, n) => one.filter(l => l.basis === 'listed').map(l => ({ ...l, item: `${l.item}-${n}` }))).flat()]
    const fit = fitLabels(all)
    expect(new TextEncoder().encode(JSON.stringify(fit)).length).toBeLessThanOrEqual(LABELS_LIMIT)
    for (const id of [tv[3], tv[5], tv[9]]) expect(fit.some(l => l.item === id)).toBe(true)
    expect(fit.length).toBeLessThan(all.length)
  })
  it('picks stay under the database size limit and keep purchases', () => {
    const many = Array.from({ length: 80 }, (_, i) => visitOf({ spot: 'l_tv', shown: tv, views: tv.map(id => ({ item: id, ms: 1234, t: i })), bought: i % 7 ? null : tv[0] }))
    const fit = fitPicks(toPicks(many, index))
    expect(new TextEncoder().encode(JSON.stringify(fit)).length).toBeLessThanOrEqual(PICKS_LIMIT)
    expect(fit.filter(p => p.picked !== 'none')).toHaveLength(many.filter(v => v.bought).length)
  })
  it('quality flags: too fast, bought nothing', () => {
    expect(assessGame(state, 300).quality_ok).toBe(true)
    expect(assessGame(state, 60).quality_flags).toContain('too_fast')
    expect(assessGame({ placed: {}, visits: [visitOf({ spot: 'l_tv', shown: tv })] }, 300).quality_flags).toContain('all_none')
    expect(assessGame(state, 300)).not.toHaveProperty('attention_passed')
  })
})

describe('game layout and feel', () => {
  it('every spot has a place in its room drawing, a place to stand, and sits inside the picture', async () => {
    const { LAYOUT, iso } = await import('../src/game/layout')
    for (const s of SPOTS) {
      const a = LAYOUT[s.room].anchors[s.id]
      expect(a, s.id).toBeTruthy()
      expect(LAYOUT[s.room].stands[s.id], s.id).toBeTruthy()
      const p = iso(a.u, a.v, a.z)
      expect(p.x).toBeGreaterThan(2); expect(p.x).toBeLessThan(98)
      expect(p.y).toBeGreaterThan(2); expect(p.y).toBeLessThan(75)
    }
  })
  it('the home score grows with things placed and variety, and never touches the budget or the shop', async () => {
    const { homeScore, quests } = await import('../src/game/score')
    const shops = buildShops(), index = productIndex(shops)
    expect(homeScore({}, index).stars).toBe(0)
    const placed: Record<string, string> = {}
    for (const s of SPOTS) placed[s.id] = shops[s.id][s.cats[0]]![0].id
    const full = homeScore(placed, index)
    expect(full.stars).toBe(5)
    expect(full.level).toBe('บ้านในฝัน')
    const q = quests(placed, index)
    expect(q.every(x => x.done)).toBe(true)
    expect(q.filter(x => x.need)).toHaveLength(3)
    // no quest names a kind of product
    for (const x of q) expect(x.text).not.toMatch(/ลำโพง|เพลง|เสียง/)
  })
})

describe('personality profile and recommendations', () => {
  it('12 items, 3 per dichotomy, half with the first pole on side A; scoring', async () => {
    const { MBTI_ITEMS, scoreQuiz, leanOf } = await import('../src/game/mbti')
    expect(MBTI_ITEMS).toHaveLength(12)
    for (const ax of ['EI', 'SN', 'TF', 'JP']) expect(MBTI_ITEMS.filter(i => i.axis === ax)).toHaveLength(3)
    const firstLeft = MBTI_ITEMS.filter(i => 'ESTJ'.includes(i.left.pole)).length
    expect(firstLeft).toBeGreaterThanOrEqual(5); expect(firstLeft).toBeLessThanOrEqual(7)
    const all = (v: number) => MBTI_ITEMS.map(i => ({ q: i.id, axis: i.axis, value: v, left: i.left.pole, lean: leanOf(i.left.pole, i.right.pole, v), ms: 1000 }))
    // always side A follows each item's own side-A pole, so the type comes from the items, not from the side
    const towardFirst = MBTI_ITEMS.map(i => ({ q: i.id, axis: i.axis, value: 'ESTJ'.includes(i.left.pole) ? 1 : 5, left: i.left.pole, lean: '-' as const, ms: 1 }))
    expect(scoreQuiz(towardFirst).type).toBe('ESTJ')
    expect(scoreQuiz(towardFirst).scores.E).toBe(100)
    expect(scoreQuiz(all(3)).type).toBe('INFP')
  })
  it('a card needs speaker history, never shows a speaker already seen, and "similar" picks the closest kind', async () => {
    const { nextRec, similarity } = await import('../src/game/recommend')
    const shops = buildShops()
    const speakers = shops.l_tv.speaker!
    expect(nextRec(speakers, [], [])).toBeNull()
    const portable = SHOP_SPEAKERS.filter(s => s.kind === 'portable').map(s => s.id)
    const v: Visit = { spot: 'l_tv', room: 'living', t: 1, ms: 1000, tabs: ['speaker'], shown: portable.slice(0, 3), views: [{ item: portable[0], ms: 5000, t: 1 }], bought: portable[1], removed: null }
    const sim = nextRec(speakers, [v], [], () => 0.1)!
    expect(sim.basis).toBe('similar')
    expect(REAL_SPEAKER_BY_ID[sim.item].kind).toBe('portable')
    expect(v.shown).not.toContain(sim.item)
    expect(sim.from).toContain(portable[1])
    const rnd = nextRec(speakers, [v], [sim.item], () => 0.9)!
    expect(rnd.basis).toBe('random'); expect(rnd.from).toEqual([])
    expect([...v.shown, sim.item]).not.toContain(rnd.item)
    expect(similarity(portable[0], portable[0])).toBeGreaterThan(similarity(portable[0], SHOP_SPEAKERS.find(s => s.kind === 'theater')!.id))
  })
})

describe('product details', () => {
  it('every speaker the shop sells has more detail rows and what it suits, with no "spec summary" placeholder', async () => {
    const { SPEAKER_DETAILS } = await import('../src/game/speaker-details')
    const { speakerProduct } = await import('../src/game/catalog')
    for (const s of SHOP_SPEAKERS) {
      expect(SPEAKER_DETAILS[s.id], s.id).toBeTruthy()
      const t = speakerProduct(s).table
      expect(t.length, s.id).toBeGreaterThanOrEqual(9)
      expect(t.some(([k]) => k === 'เหมาะกับ')).toBe(true)
      expect(t.some(([, v]) => v.startsWith('สเปกย่อ'))).toBe(false)
      expect(new Set(t.map(([k]) => k)).size, s.id).toBe(t.length)
    }
  })
})

describe('home MBTI result', () => {
  it('blends 60% quiz, 20% items/uses, and 20% home layout with all 16 personas defined and bounded scores', async () => {
    const { computeHomeMbti, HOME_PERSONAS } = await import('../src/game/home-mbti')
    const { MBTI_ITEMS, leanOf } = await import('../src/game/mbti')
    expect(Object.keys(HOME_PERSONAS)).toHaveLength(16)
    const shops = buildShops(), index = productIndex(shops)
    // Neutral quiz (all 3s -> 50% each axis) lets gameplay decide the type cleanly
    const neutral = MBTI_ITEMS.map(i => ({ q: i.id, axis: i.axis, value: 3, left: i.left.pole, lean: leanOf(i.left.pole, i.right.pole, 3), ms: 1000 }))
    const partyState: GameState = {
      placed: { o_party: 'P-JBL-PARTYBOX710', o_patio: 'P-BOSE-S1PROPLUS', o_garden: DECOR.find(d => d.cat === 'chair')!.id },
      visits: [visitOf({ spot: 'o_party', bought: 'P-JBL-PARTYBOX710', removed: 'P-JBL-FLIP4' })],
    }
    const r = computeHomeMbti(neutral, { pa: { uses: ['party', 'karaoke', 'outdoor'], own: 'have', ms: 1000 } }, partyState, index)
    expect(r.type).toMatch(/^[EI][SN][TF][JP]$/)
    expect(r.type[0]).toBe('E')
    expect(r.type[3]).toBe('P')
    expect(r.scores.E + r.scores.I).toBe(100)
    expect(r.scores.S + r.scores.N).toBe(100)
    expect(r.scores.T + r.scores.F).toBe(100)
    expect(r.scores.J + r.scores.P).toBe(100)
    for (const v of Object.values(r.scores)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100) }
    expect(r.reasons.length).toBeGreaterThan(0)
    // Strong quiz (all 1s toward E/S/T/J) stays anchored by the 60% weight
    const estjQuiz = MBTI_ITEMS.map(i => ({ q: i.id, axis: i.axis, value: 'ESTJ'.includes(i.left.pole) ? 1 : 5, left: i.left.pole, lean: '-' as const, ms: 1000 }))
    const anchored = computeHomeMbti(estjQuiz, {}, { placed: {}, visits: [] }, index)
    expect(anchored.quizType).toBe('ESTJ')
    expect(anchored.type).toBe('ESTJ')
    expect(anchored.shifted).toBe(false)
    expect(anchored.scores.E).toBe(80) // 0.6 * 100 + 0.2 * 50 + 0.2 * 50
  })
})
