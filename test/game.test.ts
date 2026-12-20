import { describe, it, expect } from 'vitest'
import { buildShops, productIndex, DECOR, SPOTS, SPEAKER_SPOTS, SPEAKERS_PER_SPOT, BUDGET_THB, CAT_TH } from '../src/game/catalog'
import { buildGameLabels, toPicks, fitPicks, assessGame, PICKS_LIMIT, type GameState, type Visit } from '../src/game/record'
import { SPEAKER_BRANDS, SPEAKER_SCENES } from '../src/data/products'
import { labelRows, toJsonl, cleanRows, LABEL_COLUMNS } from '../src/lib/labels'
import { flatten, extraColumns } from '../src/lib/flatten'
import { computeStats } from '../src/lib/stats'

describe('shops', () => {
  it('every person gets 6 speakers at each speaker spot, all fitting the spot, no model twice, at least 2 types, real brands', () => {
    for (let n = 0; n < 1500; n++) {
      const shops = buildShops()
      const seen = new Set<string>()
      for (const spot of SPEAKER_SPOTS) {
        const list = shops[spot.id].speaker!
        expect(list).toHaveLength(SPEAKERS_PER_SPOT)
        for (const p of list) {
          expect(spot.scenes!.some(sc => SPEAKER_SCENES[p.id].includes(sc)), `${p.id} at ${spot.id}`).toBe(true)
          expect(SPEAKER_BRANDS[p.id]).toContain(p.brand)
          expect(seen.has(p.id)).toBe(false)
          seen.add(p.id)
        }
        expect(new Set(list.map(p => p.specs[0])).size).toBeGreaterThanOrEqual(2)
      }
    }
  })
  it('every tab has things to buy, and every spot has a tab', () => {
    const shops = buildShops()
    for (const spot of SPOTS) for (const c of spot.cats) expect(shops[spot.id][c]!.length, `${spot.id} ${c}`).toBeGreaterThanOrEqual(4)
    for (const d of DECOR) expect(CAT_TH[d.cat]).toBeTruthy()
    // the budget covers one mid-priced thing per spot, not a premium thing everywhere
    expect(BUDGET_THB).toBeGreaterThan(SPOTS.length * 1500)
    expect(BUDGET_THB).toBeLessThan(SPOTS.length * 8000)
  })
})

const visitOf = (v: Partial<Visit> & { spot: string }): Visit => ({ room: SPOTS.find(s => s.id === v.spot)!.room, t: 0, ms: 9000, tabs: ['speaker'], shown: [], views: [], bought: null, removed: null, ...v })

describe('records', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const tv = shops.l_tv.speaker!.map(p => p.id)
  const party = shops.o_party.speaker!.map(p => p.id)
  const state: GameState = {
    placed: { l_tv: tv[0], o_party: party[1] },
    visits: [
      visitOf({ spot: 'l_tv', shown: tv, views: [{ item: tv[0], ms: 5000, t: 3 }, { item: tv[2], ms: 2000, t: 9 }], bought: tv[0] }),
      visitOf({ spot: 'o_party', shown: party, views: [{ item: party[1], ms: 4000, t: 30 }], bought: party[1] }),
    ],
  }
  it('labels, CSV, JSONL and the wide CSV read the game rows', () => {
    const labels = buildGameLabels(state, index)
    expect(labels).toHaveLength(12)
    const row = { id: 'r1', created_at: 'now', mbti_type: 'INTJ', quality_ok: true, quality_flags: [], speaker_labels: labels, product_picks: toPicks(state.visits, index), placed: state.placed, spent_thb: 1 }
    const csv = labelRows([row])
    expect(csv).toHaveLength(12)
    expect(LABEL_COLUMNS).toEqual(expect.arrayContaining(['room', 'position', 'viewed', 'views', 'kept', 'brand']))
    expect(csv.find(c => c.item_id === tv[0])).toMatchObject({ label: 'Yes', like: 1, basis: 'bought', viewed: 1, kept: 1, room: 'living' })
    expect(csv.find(c => c.item_id === tv[2])).toMatchObject({ label: 'No', basis: 'viewed', viewed: 1 })
    expect(csv.find(c => c.item_id === tv[3])).toMatchObject({ label: 'No', basis: 'listed', viewed: 0 })
    for (const c of csv) expect(c.brand).toBeTruthy()
    // clean set leaves out "listed" (never opened); the history for a TV speaker comes from the party spot only
    const clean = cleanRows([row])[0].speaker_labels
    expect(clean).toHaveLength(3)
    const lines = toJsonl(cleanRows([row])).trim().split('\n').map(x => JSON.parse(x))
    expect(lines).toHaveLength(3)
    const t0 = lines.find(j => j.meta.item_id === tv[0])
    expect(t0.output).toBe('Yes.')
    expect(t0.input).toContain(index[party[1]].brand)
    expect(t0.input).not.toContain(`"${index[tv[2]].brand} `.slice(0, 0) + tv[2])
    const flat = flatten(row, extraColumns([row]))
    expect(flat.placed_l_tv).toBe(tv[0])
    expect(Object.keys(flat).some(k => k === 'pick_l_tv')).toBe(false)
    const s = computeStats([row])
    expect(s.basis.find(b => b.key === 'bought')!.n).toBe(2)
    expect(s.basis.find(b => b.key === 'listed')!.n).toBe(9)
    expect(s.brands.length).toBeGreaterThan(0)
  })
  it('picks stay under the database size limit and keep purchases', () => {
    const many = Array.from({ length: 80 }, (_, i) => visitOf({ spot: 'l_tv', shown: tv, views: tv.map(id => ({ item: id, ms: 1234, t: i })), bought: i % 7 ? null : tv[0] }))
    const fit = fitPicks(toPicks(many, index))
    expect(new TextEncoder().encode(JSON.stringify(fit)).length).toBeLessThanOrEqual(PICKS_LIMIT)
    expect(fit.filter(p => p.picked !== 'none')).toHaveLength(many.filter(v => v.bought).length)
  })
  it('quality flags: too fast, bought nothing, same point on every item', () => {
    const answers = Array.from({ length: 8 }, (_, i) => ({ q: `h${i + 1}`, axis: 'EI' as const, activity: 'home', value: 3, left: 'E' as const, lean: '-' as const, ms: 2000 }))
    expect(assessGame(state, 300, answers.map((a, i) => ({ ...a, value: 1 + (i % 5) }))).quality_ok).toBe(true)
    expect(assessGame(state, 60, []).quality_flags).toContain('too_fast')
    expect(assessGame({ placed: {}, visits: [visitOf({ spot: 'l_tv', shown: tv })] }, 300, []).quality_flags).toContain('all_none')
    expect(assessGame(state, 300, answers).quality_flags).toContain('straight_line')
    expect(assessGame(state, 300, []).attention_passed).toBeNull()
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
