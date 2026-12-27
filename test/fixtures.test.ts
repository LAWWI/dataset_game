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
    expect(byId.h_cntr2.facing).toBe('px')
    expect(byId.h_sink.facing).toBe('px')
    expect(byId.h_drsr?.def).toBe('dresser')
    expect(byId.h_desk.facing).toBe('nx')
    expect(byId.h_bed.facing).toBe('py')
    expect(byId.h_rack?.def).toBe('clothesRack')
    expect(byId.h_boxes?.def).toBe('storageBoxes')
  })

  it('draws all 16 House fixtures with strictly 6-digit hex pixels across moods and palettes', () => {
    const house = defaultFixtures('house')
    expect(house).toHaveLength(16)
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
