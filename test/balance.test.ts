// Product balance tests (app 3.18.0). เล็ก asked that every sector and category feels balanced, not speaker-heavy,
// and that no category is left with only 4-6 products. Each test below says what it checks and why.
import { describe, expect, test } from 'vitest'
import { SHOP_SPEAKERS, SHOP_DECOR, SPOTS, DECOR, NO_BRAND } from '../src/game/catalog'
import { creditOf } from '../src/game/photos'

const count = <T,>(xs: T[], key: (x: T) => string) => xs.reduce<Record<string, number>>((m, x) => ((m[key(x)] = (m[key(x)] ?? 0) + 1), m), {})
const decorCats = [...new Set(SPOTS.flatMap(s => s.cats))].filter(c => c !== 'speaker')
const OPEN_LICENCES = /^(CC0|Public domain|CC BY(-SA)? [234]\.0)$/

describe('product balance', () => {
  // 1. No thin category: every decor category that a spot sells has at least 30 products, about the size of the
  //    smallest speaker kind (35), so vases or lights never look thin next to speakers (scent, lights and vase were
  //    at 5, 5 and 6 before 3.18.0).
  test('every decor category on sale has at least 30 products', () => {
    const byCat = count(SHOP_DECOR, d => d.cat)
    for (const cat of decorCats) expect(byCat[cat] ?? 0, cat).toBeGreaterThanOrEqual(30)
  })

  // 2. Speaker kinds stay in proportion: the smallest kind (theater) has at least 45% as many models as the largest
  //    (desktop), so a player who looks for floor-standing speakers still sees a real range. It was 42% before 3.18.0.
  test('the smallest speaker kind has at least 45% of the largest', () => {
    const sizes = Object.values(count(SHOP_SPEAKERS, s => s.kind))
    expect(sizes).toHaveLength(3)
    expect(Math.min(...sizes) / Math.max(...sizes)).toBeGreaterThanOrEqual(0.45)
  })

  // 3. The 3 rooms (living, bedroom, outdoor) stay close in size: each room offers at least 70% as many distinct
  //    products as the biggest room, counting every spot in it. Outdoor is smallest because it has 5 spots against 7
  //    and 8. 70% is a floor so the gap never grows (3.18.0: living 440, bedroom 469, outdoor 346); raise it as rooms fill.
  test('each room offers at least 70% of the biggest room', () => {
    const rooms: Record<string, Set<string>> = {}
    for (const spot of SPOTS) for (const cat of spot.cats)
      for (const p of cat === 'speaker' ? SHOP_SPEAKERS : SHOP_DECOR.filter(d => d.cat === cat)) (rooms[spot.room] ??= new Set()).add(p.id)
    const sizes = Object.values(rooms).map(s => s.size)
    expect(sizes).toHaveLength(3)
    expect(Math.min(...sizes) / Math.max(...sizes)).toBeGreaterThanOrEqual(0.7)
  })

  // 4. Speakers don't swamp the shop: decor products are at least as many as speaker models
  //    (3.18.0: 388 decor, 170 speakers), so adding speakers first never turns the game into a speaker-only shop.
  test('decor products are at least as many as speakers', () => {
    expect(SHOP_DECOR.length).toBeGreaterThanOrEqual(SHOP_SPEAKERS.length)
  })

  // 5. Every spot gives a real choice: whatever spot a player taps, the shop shows at least 30 products,
  //    so no spot in any room feels empty.
  test('every spot offers at least 30 products', () => {
    for (const spot of SPOTS) {
      const n = spot.cats.reduce((sum, cat) => sum + (cat === 'speaker' ? SHOP_SPEAKERS.length : SHOP_DECOR.filter(d => d.cat === cat).length), 0)
      expect(n, spot.id).toBeGreaterThanOrEqual(30)
    }
  })

  // 6. Every real photo in the shop has a credit with an author and an open licence, so we may show it.
  test('every shop photo has an author and an open licence', () => {
    for (const p of [...SHOP_SPEAKERS, ...SHOP_DECOR.filter(d => d.img)]) {
      const c = creditOf(p.id)
      expect(c?.author, p.id).toBeTruthy()
      expect(c?.license ?? '', p.id).toMatch(OPEN_LICENCES)
    }
  })

  // 7. A product without a free real photo is still a real, named product: it has a brand (not "no brand") and specs,
  //    so filling categories never adds made-up items. Unbranded items are sold only with their photo.
  test('every shop item without a photo is a named real product', () => {
    for (const d of SHOP_DECOR.filter(d => !d.img)) {
      expect(d.brand, d.id).not.toBe(NO_BRAND)
      expect(d.specs.length, d.id).toBeGreaterThan(0)
    }
  })

  // 8. No product appears twice, so counts above aren't inflated by copies.
  test('product ids are unique', () => {
    const ids = [...SHOP_SPEAKERS.map(s => s.id), ...DECOR.map(d => d.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })
})
