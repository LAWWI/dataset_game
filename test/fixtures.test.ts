import { describe, expect, it } from 'vitest'
import { createPxCore, type Mood, type PaletteName } from '../src/game/pixel/core'
import { drawFixtureToPx } from '../src/game/pixel/fixtures'
import { getPalette, roomPal } from '../src/game/pixel/palettes'
import { HOUSE_PLANS, WORLD_H, WORLD_W, defaultFixtures, tileToScreen, type GridItem } from '../src/game/pixel/plans'
import { buildSprite } from '../src/game/pixel/sprites'

const HEX6 = /^#[0-9a-f]{6}$/i
const plan = HOUSE_PLANS.house
const I = (gx: number, gy: number, z = 0): [number, number] => tileToScreen(plan, gx, gy, z)
const spriteCaches = new Map<string, ReturnType<typeof buildSprites>>()

function buildSprites(palName: PaletteName, mood: Mood) {
  return {
    sofa: buildSprite('sofa', palName, mood),
    shelf: buildSprite('shelf', palName, mood),
    tv: buildSprite('tv', palName, mood),
    speakers: buildSprite('speakers', palName, mood),
    avatar: buildSprite('avatar', palName, mood),
  }
}

function getCache(palName: PaletteName, mood: Mood) {
  const k = `${palName}:${mood}`
  let c = spriteCaches.get(k)
  if (!c) {
    c = buildSprites(palName, mood)
    spriteCaches.set(k, c)
  }
  return c
}

function renderOne(it: GridItem, mood: Mood = 'day', palName: PaletteName = 'teal') {
  const px = createPxCore(WORLD_W, WORLD_H)
  const pal = getPalette(palName, mood)
  const rp = roomPal(mood, 'japandi', palName)
  drawFixtureToPx(px, I, it, pal, rp, mood, getCache(palName, mood))
  return px.buf
}

describe('remastered House fixtures', () => {
  it('assigns exact facing directions to all corrected House fixtures', () => {
    const byId = Object.fromEntries(defaultFixtures('house').map(it => [it.id, it]))
    expect(byId.h_frdg.facing).toBe('px')
    expect(byId.h_aqua?.def).toBe('aquarium')
    expect(byId.h_din).toMatchObject({ gx: 5, gy: 2, w: 2, d: 3 })
    expect(byId.h_tv.facing).toBe('px')
    expect(byId.h_sofa.facing).toBe('nx')
    expect(byId.h_shelf.facing).toBe('px')
    expect(byId.h_cntr1.facing).toBe('nx')
    expect(byId.h_cntr1.variant).toBe('island')
    expect(byId.h_trsh?.def).toBe('trashCan')
    expect(byId.h_cntr2.facing).toBe('px')
    expect(byId.h_sink.facing).toBe('px')
    expect(byId.h_drsr?.def).toBe('dresser')
    expect(byId.h_desk.facing).toBe('nx')
    expect(byId.h_bed.facing).toBe('py')
    expect(byId.h_rack?.def).toBe('clothesRack')
    expect(byId.h_boxes?.def).toBe('storageBoxes')
  })

  it('draws all 17 House fixtures with strictly 6-digit hex pixels across moods and palettes', () => {
    const house = defaultFixtures('house')
    expect(house).toHaveLength(17)
    for (const mood of ['day', 'golden', 'night'] as const) {
      for (const palName of ['teal', 'pink', 'black'] as const) {
        for (const it of house) {
          const buf = renderOne(it, mood, palName)
          const painted = buf.filter((c): c is string => c !== null)
          expect(painted.length, `${it.id}/${mood}/${palName}`).toBeGreaterThan(80)
          for (const c of painted) expect(c, `${it.id}/${mood}/${palName} -> ${c}`).toMatch(HEX6)
        }
      }
    }
  })

  it('produces distinct pixel geometry for facing fixes and kitchen island variant', () => {
    const byId = Object.fromEntries(defaultFixtures('house').map(it => [it.id, it]))
    expect(renderOne(byId.h_sofa).join(',')).not.toBe(renderOne({ ...byId.h_sofa, facing: 'px' }).join(','))
    expect(renderOne(byId.h_shelf).join(',')).not.toBe(renderOne({ ...byId.h_shelf, facing: 'py' }).join(','))
    expect(renderOne(byId.h_sink).join(',')).not.toBe(renderOne({ ...byId.h_sink, facing: 'py' }).join(','))
    expect(renderOne(byId.h_cntr1).join(',')).not.toBe(renderOne({ ...byId.h_cntr2, gx: byId.h_cntr1.gx, gy: byId.h_cntr1.gy }).join(','))
    expect(renderOne(byId.h_desk).join(',')).not.toBe(renderOne({ ...byId.h_desk, facing: 'py' }).join(','))
    expect(renderOne(byId.h_frdg).join(',')).not.toBe(renderOne({ ...byId.h_frdg, facing: 'py' }).join(','))
    expect(renderOne(byId.h_din).join(',')).not.toBe(renderOne({ ...byId.h_din, d: 2 }).join(','))
  })
})

describe('remastered Apartment fixtures', () => {
  it('assigns exact facing directions to all Apartment fixtures including balcony planter', () => {
    const byId = Object.fromEntries(defaultFixtures('apartment').map(it => [it.id, it]))
    expect(byId.a_tv.facing).toBe('nx')
    expect(byId.a_sofa.facing).toBe('px')
    expect(byId.a_drsr?.def).toBe('twoDoorDresser')
    expect(byId.a_shelf2.facing).toBe('px')
    expect(byId.a_desk.facing).toBe('py')
    expect(byId.a_frdg.facing).toBe('ny')
    expect(byId.a_cntr1.facing).toBe('py')
    expect(byId.a_cntr1.variant).toBe('main')
    expect(byId.a_trsh?.def).toBe('trashCan')
    expect(byId.a_cntr2.facing).toBe('ny')
    expect(byId.a_cntr2.variant).toBe('island')
    expect(byId.a_tbl.variant).toBe('twoSeat')
    expect(byId.a_sink.facing).toBe('py')
    expect(byId.a_plnt?.def).toBe('planterBox')
    expect(byId.a_box?.def).toBe('storageBoxes')
  })

  it('draws all 16 Apartment fixtures with strictly 6-digit hex pixels and distinct facing fixes', () => {
    const apt = defaultFixtures('apartment')
    expect(apt).toHaveLength(16)
    const byId = Object.fromEntries(apt.map(it => [it.id, it]))
    const aptPlan = HOUSE_PLANS.apartment
    const Ia = (gx: number, gy: number, z = 0): [number, number] => tileToScreen(aptPlan, gx, gy, z)
    for (const it of apt) {
      const px = createPxCore(WORLD_W, WORLD_H)
      drawFixtureToPx(px, Ia, it, getPalette('teal', 'day'), roomPal('day', 'japandi', 'teal'), 'day', getCache('teal', 'day'))
      const painted = px.buf.filter((c): c is string => c !== null)
      expect(painted.length, it.id).toBeGreaterThan(60)
      for (const c of painted) expect(c, `${it.id} -> ${c}`).toMatch(HEX6)
    }
    const drawApt = (it: GridItem) => {
      const px = createPxCore(WORLD_W, WORLD_H)
      drawFixtureToPx(px, Ia, it, getPalette('teal', 'day'), roomPal('day', 'japandi', 'teal'), 'day', getCache('teal', 'day'))
      return px.buf.join(',')
    }
    expect(drawApt(byId.a_tv)).not.toBe(drawApt({ ...byId.a_tv, facing: 'px' }))
    expect(drawApt(byId.a_frdg)).not.toBe(drawApt({ ...byId.a_frdg, facing: 'py' }))
    expect(drawApt(byId.a_cntr2)).not.toBe(drawApt({ ...byId.a_cntr1, gx: byId.a_cntr2.gx, gy: byId.a_cntr2.gy }))
    expect(drawApt(byId.a_tbl)).not.toBe(drawApt({ ...byId.a_tbl, variant: undefined }))
  })
})
