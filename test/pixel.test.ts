import { describe, it, expect } from 'vitest'
import { SPOTS } from '../src/game/catalog'
import { createPxCore, topoSortBoxes, type Mood, type PaletteName, type SortBox } from '../src/game/pixel/core'
import { getPalette, roomPal } from '../src/game/pixel/palettes'
import { HOUSE_PLANS, SPOT_COORDS, canPlaceItem, defaultFixtures, tileToScreen } from '../src/game/pixel/plans'
import { buildPlayerSprite, buildSprite, type SpriteKey } from '../src/game/pixel/sprites'

const HEX6 = /^#[0-9a-f]{6}$/i

function collectHexes(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.startsWith('#')) out.push(value)
  } else if (Array.isArray(value)) {
    for (const item of value) collectHexes(item, out)
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectHexes(v, out)
  }
  return out
}

describe('pixel core & palettes', () => {
  it('uses only 6-digit hex colors across all 5 palettes, 3 themes, and 3 moods', () => {
    const palettes: PaletteName[] = ['teal', 'matcha', 'plum', 'pink', 'black']
    const moods: Mood[] = ['day', 'golden', 'night']
    const themes = ['japandi', 'retro', 'lofi'] as const
    for (const p of palettes) {
      for (const m of moods) {
        for (const h of collectHexes(getPalette(p, m))) {
          expect(h, `${p}/${m} -> ${h}`).toMatch(HEX6)
        }
      }
    }
    for (const t of themes) {
      for (const m of moods) {
        const hexes = collectHexes(roomPal(m, t))
        expect(hexes.length).toBeGreaterThan(15)
        for (const h of hexes) {
          expect(h, `${t}/${m} -> ${h}`).toMatch(HEX6)
        }
      }
    }
  })

  it('sorts overlapping isometric boxes strictly back-to-front', () => {
    const toScreen = (gx: number, gy: number, z = 0): [number, number] => [400 + (gx - gy) * 24, 100 + (gx + gy) * 12 - z]
    const boxes: SortBox[] = [
      { id: 'frontWall', kind: 'wall', gx: 10, gy: 8.875, w: 3, d: 0.25 },
      { id: 'bed', kind: 'item', gx: 10, gy: 1, w: 3, d: 3 },
      { id: 'wall', kind: 'wall', gx: 8.875, gy: 0, w: 0.25, d: 3 },
      { id: 'shelf', kind: 'item', gx: 6, gy: 0, w: 2, d: 2 },
    ]
    const order = topoSortBoxes(boxes, toScreen).map(b => b.id)
    expect(order.indexOf('shelf')).toBeLessThan(order.indexOf('wall'))
    expect(order.indexOf('wall')).toBeLessThan(order.indexOf('bed'))
    expect(order.indexOf('bed')).toBeLessThan(order.indexOf('frontWall'))
  })

  it('stamps sprites 1:1 at exact integer coordinates without resampling', () => {
    const src = createPxCore(4, 4)
    src.set(1, 2, '#ef6351')
    src.set(3, 0, '#299ead')
    const spr = src.capture()

    const dst = createPxCore(12, 12)
    dst.stamp1to1(spr, 5, 4)
    expect(dst.get(6, 6)).toBe('#ef6351')
    expect(dst.get(8, 4)).toBe('#299ead')
    expect(dst.get(5, 4)).toBeNull()
  })
})

describe('floorplans & Style B sprites', () => {
  it('maps 21 House spots (7+8+2+4) and 19 Apartment spots (7+7+5, b_window & custom_20 removed)', () => {
    const allIds = SPOTS.map(s => s.id).sort()
    expect(allIds).toHaveLength(21)
    expect(Object.keys(SPOT_COORDS.house).sort()).toEqual(allIds)
    const aptIds = Object.keys(SPOT_COORDS.apartment).sort()
    expect(aptIds).toHaveLength(19)
    expect(aptIds).not.toContain('b_window')
    expect(aptIds).not.toContain('custom_20')
    const balconyIds = Object.entries(SPOT_COORDS.apartment)
      .filter(([, c]) => (c.zone ?? c.room) === 'outdoor')
      .map(([id]) => id)
    expect(balconyIds).toHaveLength(5)
  })

  it('has zero collisions across all default fixtures in House and Apartment', () => {
    for (const homeType of ['house', 'apartment'] as const) {
      const plan = HOUSE_PLANS[homeType]
      const fixtures = defaultFixtures(homeType)
      expect(fixtures.length).toBeGreaterThanOrEqual(10)
      for (const it of fixtures) {
        expect(canPlaceItem(plan, fixtures, it.id, it.gx, it.gy), `${homeType}:${it.id}`).toBe(true)
      }
    }
  })

  it('builds every Style B 1:1 sprite with painted pixels inside its canvas bounds', () => {
    const keys: SpriteKey[] = ['sofa', 'shelf', 'tv', 'speakers', 'avatar']
    for (const k of keys) {
      const spr = buildSprite(k, 'teal', 'day')
      let minX = spr.w
      let maxX = -1
      let minY = spr.h
      let maxY = -1
      for (let y = 0; y < spr.h; y++) {
        for (let x = 0; x < spr.w; x++) {
          if (spr.buf[y * spr.w + x]) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
          }
        }
      }
      expect(maxX, k).toBeGreaterThan(minX)
      expect(minX, k).toBeGreaterThan(0)
      expect(minY, k).toBeGreaterThan(0)
      expect(maxX, k).toBeLessThan(spr.w)
      expect(maxY, k).toBeLessThan(spr.h)
    }
  })

  it('orders flush furniture and interior half-walls without Z-order inversion', () => {
    const house = HOUSE_PLANS.house
    const toH = (gx: number, gy: number, z = 0) => tileToScreen(house, gx, gy, z)
    const tub = { id: 'h_tub', kind: 'item' as const, gx: 13, gy: 4, w: 2, d: 1 }
    const wallBehindTub = { id: 'w_tub', kind: 'wall' as const, gx: 14, gy: 4 - 0.125, w: 1, d: 0.25 }
    expect(topoSortBoxes([wallBehindTub, tub], toH).map(x => x.id)).toEqual(['w_tub', 'h_tub'])

    const spk = { id: 'h_spk', kind: 'item' as const, gx: 1, gy: 11, w: 3, d: 2 }
    const doorBehindSpk = { id: 'w_door', kind: 'wall' as const, gx: 3, gy: 11 - 0.125, w: 1, d: 0.25 }
    expect(topoSortBoxes([doorBehindSpk, spk], toH).map(x => x.id)).toEqual(['w_door', 'h_spk'])

    const apt = HOUSE_PLANS.apartment
    const toA = (gx: number, gy: number, z = 0) => tileToScreen(apt, gx, gy, z)
    const cntr = { id: 'a_cntr', kind: 'item' as const, gx: 2, gy: 11, w: 3, d: 1 }
    const bathWall = { id: 'w_bath', kind: 'wall' as const, gx: 2, gy: 12 - 0.125, w: 1, d: 0.25 }
    expect(topoSortBoxes([bathWall, cntr], toA).map(x => x.id)).toEqual(['a_cntr', 'w_bath'])
  })

  it('does not bake a static duplicate avatar into defaultFixtures', () => {
    expect(defaultFixtures('house').some(f => f.def === 'avatar')).toBe(false)
    expect(defaultFixtures('apartment').some(f => f.def === 'avatar')).toBe(false)
  })

  it('recolors Style B sofa & shelf sprites across color-base palettes and builds crisp pixel player avatar', () => {
    const sofaPink = buildSprite('sofa', 'pink', 'day').buf.join(',')
    const sofaBlack = buildSprite('sofa', 'black', 'day').buf.join(',')
    expect(sofaPink).not.toBe(sofaBlack)

    const shelfPink = buildSprite('shelf', 'pink', 'day').buf.join(',')
    const shelfBlack = buildSprite('shelf', 'black', 'day').buf.join(',')
    expect(shelfPink).not.toBe(shelfBlack)

    const avatar = buildPlayerSprite('#ff6b4a', '#3d2224', 'day')
    const painted = avatar.buf.filter((c): c is string => c !== null)
    expect(painted.length).toBeGreaterThan(80)
    for (const c of painted) expect(c).toMatch(HEX6)
  })

  it('tints the whole house/apartment roomPal (walls, trim, floors, slab, bg) for each color-base theme', () => {
    const teal = roomPal('day', 'japandi', 'teal')
    const pink = roomPal('day', 'japandi', 'pink')
    const black = roomPal('day', 'japandi', 'black')
    const matcha = roomPal('day', 'japandi', 'matcha')
    const plum = roomPal('day', 'japandi', 'plum')

    for (const rp of [pink, black, matcha, plum]) {
      expect(rp.wallL[0]).not.toBe(teal.wallL[0])
      expect(rp.trim).not.toBe(teal.trim)
      expect(rp.floorL[0]).not.toBe(teal.floorL[0])
      expect(rp.slab).not.toBe(teal.slab)
      expect(rp.bg).not.toBe(teal.bg)
      for (const h of collectHexes(rp)) expect(h).toMatch(HEX6)
    }
    expect(pink.wallL[0]).not.toBe(black.wallL[0])
  })

  it('includes balcony railing on apartment ระเบียงห้อง and renames house patio to สนามหลังบ้าน', () => {
    expect(HOUSE_PLANS.apartment.rail).toEqual({ y: 0, x0: 5, x1: 8, x: 8, y0: 0, y1: 4 })
    expect(HOUSE_PLANS.house.rooms.patio.label).toContain('สนามหลังบ้าน')
  })

  it('shifts furniture palette colors across day, golden, and night moods', () => {
    const day = getPalette('teal', 'day')
    const golden = getPalette('teal', 'golden')
    const night = getPalette('teal', 'night')
    expect(golden.priT[0]).not.toBe(day.priT[0])
    expect(night.priT[0]).not.toBe(day.priT[0])
    expect(golden.woodL[0]).not.toBe(night.woodL[0])
  })

  it('keeps avatar eyes and white sparkle unobstructed below the hair cap', () => {
    const av = buildPlayerSprite('#ff6b4a', '#3d2224', 'day')
    const at = (x: number, y: number) => av.buf[y * av.w + x]
    // fy = 49, eyes at x = 16..17 and 22..23, y = 13..15
    expect(at(16, 13)).toBe('#ffffff')
    expect(at(22, 13)).toBe('#ffffff')
    expect(at(16, 14)).toBe('#1f121d')
    expect(at(22, 14)).toBe('#1f121d')
  })
})
