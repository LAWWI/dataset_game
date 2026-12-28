import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import { STAT_GAUGE_TARGET, homeStats, itemStats, previewStatDelta } from '../src/game/homeStats'

describe('homeStats engine', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const products = Object.values(index)

  it('rates every product in integer range [1, 10]', () => {
    expect(products.length).toBeGreaterThan(0)
    for (const p of products) {
      const s = itemStats(p)
      for (const v of [s.comfort, s.harmony, s.luxury]) {
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(1)
        expect(v).toBeLessThanOrEqual(10)
      }
    }
  })

  it('reflects category, speaker kind, keyword, and price profiles', () => {
    const rug = products.find(p => p.cat === 'rug')!
    const plant = products.find(p => p.cat === 'plant')!
    const theater = products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0]
    const cheapPortable = products.filter(p => p.isSpeaker && p.kind === 'portable').sort((a, b) => a.thb - b.thb)[0]
    expect(itemStats(rug).comfort).toBeGreaterThanOrEqual(7)
    expect(itemStats(plant).harmony).toBeGreaterThanOrEqual(7)
    expect(itemStats(theater).luxury).toBeGreaterThan(itemStats(cheapPortable).luxury)
  })

  it('returns zero totals and empty vibe for an empty home or stale product IDs', () => {
    const empty = homeStats({}, index)
    expect(empty.totals).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(empty.gauges).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(empty.vibe).toEqual({ id: 'empty', icon: '🏠', label: 'ห้องโล่ง ๆ' })

    const stale = homeStats({ l_tv: 'does-not-exist' }, index)
    expect(stale.totals).toEqual({ comfort: 0, harmony: 0, luxury: 0 })
    expect(stale.vibe.id).toBe('empty')
  })

  it('computes category, room, and non-empty color Harmony synergy bonuses', () => {
    const spk = products.find(p => p.isSpeaker)!
    const lamp = products.find(p => p.cat === 'lamp')!
    const plant = products.find(p => p.cat === 'plant')!
    const placed = { l_tv: spk.id, b_window: plant.id, o_garden: lamp.id }
    // 3 unique categories (+4), 3 unique zones (+6), empty colors ignored (+0)
    const withEmpty = homeStats(placed, index, { l_tv: '', b_window: '', o_garden: '' }, 'house')
    expect(withEmpty.synergyBonus).toBe(10)
    // 2 matching pink colors (+2) -> total synergy 12
    const withPink = homeStats(placed, index, { l_tv: '#f08aa8', b_window: '#f08aa8', o_garden: '' }, 'house')
    expect(withPink.synergyBonus).toBe(12)
    expect(withPink.gauges.harmony).toBe(Math.min(100, Math.round((withPink.totals.harmony * 100) / STAT_GAUGE_TARGET)))
  })

  it('reports negative deltas when replacing a high-luxury unique item with a cheaper duplicate', () => {
    const dearTheater = products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0]
    const cheapPortable = products.filter(p => p.isSpeaker && p.kind === 'portable').sort((a, b) => a.thb - b.thb)[0]
    const d = previewStatDelta({ l_tv: dearTheater.id }, index, 'l_tv', cheapPortable)
    expect(d.delta.luxury).toBeLessThan(0)
    expect(d.after.totals.luxury - d.before.totals.luxury).toBe(d.delta.luxury)
  })

  it('classifies dream, comfort, harmony, and luxury vibes', () => {
    const byCat = (cat: string) => products.find(p => p.cat === cat)!
    const dearTheater = products.filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0]
    const dearDesktop = products.filter(p => p.isSpeaker && p.kind === 'desktop').sort((a, b) => b.thb - a.thb)[0]
    const many = {
      l_tv: dearTheater.id,
      l_sofa: byCat('lamp').id,
      l_wall: byCat('plant').id,
      l_floor: byCat('vase').id,
      l_scent: byCat('scent').id,
      l_clock: byCat('clock').id,
      l_shelf: byCat('lights').id,
      b_bedside: dearDesktop.id,
      custom_18: byCat('lamp').id,
      b_window: byCat('plant').id,
      b_desk: byCat('scent').id,
      b_rug: byCat('rug').id,
      b_art: byCat('art').id,
      custom_15: byCat('chair').id,
      o_party: dearTheater.id,
      custom_14: byCat('lights').id,
      o_rug: byCat('rug').id,
    }
    expect(homeStats(many, index, {}, 'house').vibe.id).toBe('dream')
    expect(homeStats({ b_rug: byCat('rug').id }, index).vibe.id).toBe('comfort')
    expect(homeStats({ l_wall: byCat('plant').id }, index).vibe.id).toBe('harmony')
    expect(homeStats({ l_tv: dearTheater.id }, index).vibe.id).toBe('luxury')
    // 2 items with balanced Comfort/Harmony/Luxury totals (max - min <= 10)
    const rug = byCat('rug')
    const balancedItems = { l_tv: dearTheater.id, b_rug: rug.id }
    const b = homeStats(balancedItems, index, {}, 'house')
    expect(Math.max(b.totals.comfort, b.totals.harmony, b.totals.luxury) - Math.min(b.totals.comfort, b.totals.harmony, b.totals.luxury)).toBeLessThanOrEqual(10)
    expect(b.vibe.id).toBe('balanced')
  })
})
