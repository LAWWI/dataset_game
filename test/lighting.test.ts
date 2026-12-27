import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import {
  LIGHT_DOT_DENSITY,
  collectLightSources,
  renderFloorLightLayer,
  renderTopLightLayer,
} from '../src/game/pixel/lighting'
import { HOUSE_PLANS, SPOT_COORDS, defaultFixtures } from '../src/game/pixel/plans'

const HEX6 = /^#[0-9a-f]{6}$/i

function makeMockCtx() {
  const grad = { addColorStop: () => {} }
  const ops: { globalCompositeOperation: string; history: string[]; rects: number; clips: number } = {
    globalCompositeOperation: 'source-over',
    history: [],
    rects: 0,
    clips: 0,
  }
  const ctx = {
    imageSmoothingEnabled: false,
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    globalAlpha: 1,
    get globalCompositeOperation() {
      return ops.globalCompositeOperation
    },
    set globalCompositeOperation(v: string) {
      ops.globalCompositeOperation = v
      ops.history.push(v)
    },
    clearRect: () => {},
    fillRect: () => {
      ops.rects++
    },
    save: () => {},
    restore: () => {},
    translate: () => {},
    scale: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    clip: () => {
      ops.clips++
    },
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    drawImage: () => {},
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
  } as unknown as CanvasRenderingContext2D
  return { ctx, ops }
}

describe('cozy carved cutout & room-layered stipple lighting', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const lampId = Object.keys(index).find(id => index[id].cat === 'lamp')!
  const lightsId = Object.keys(index).find(id => index[id].cat === 'lights')!
  const speakerId = Object.keys(index).find(id => index[id].isSpeaker)!

  it('locks dot density at 45%, omits door lights, and clips sources to rooms', () => {
    expect(LIGHT_DOT_DENSITY).toBe(0.45)

    for (const homeType of ['house', 'apartment'] as const) {
      const plan = HOUSE_PLANS[homeType]
      const sources = collectLightSources({
        plan,
        homeType,
        fixtures: defaultFixtures(homeType),
        placed: { l_sofa: lampId, custom_14: lightsId, l_tv: speakerId },
        index,
        resolveSpot: sid => SPOT_COORDS[homeType][sid] ?? null,
        mood: 'night',
      })

      // Door light effect removed as requested
      expect(sources.some(s => (s.kind as string) === 'door')).toBe(false)
      expect(sources.some(s => s.kind === 'window' && s.shape === 'quad' && s.alwaysOn && s.wallClip)).toBe(true)
      expect(sources.some(s => s.kind === 'tv' && s.shape === 'quad')).toBe(true)
      expect(sources.some(s => s.kind === 'monitor' && s.shape === 'square')).toBe(true)
      expect(sources.some(s => s.kind === 'stove' && s.shape === 'round')).toBe(true)
      expect(sources.some(s => s.kind === 'ceiling' && s.shape === 'round')).toBe(true)
      expect(sources.find(s => s.id === 'item_l_sofa')?.shape).toBe('square')
      expect(sources.find(s => s.id === 'item_custom_14')?.shape).toBe('round')
      expect(sources.find(s => s.id === 'item_l_tv')?.shape).toBe('round')

      if (homeType === 'house') {
        expect(sources.some(s => s.kind === 'aquarium' && s.shape === 'quad')).toBe(true)
      }

      for (const s of sources) {
        expect(s.innerHex, s.id).toMatch(HEX6)
        expect(s.outerHex, s.id).toMatch(HEX6)
        expect(s.clipPoly?.length ?? 0, `${homeType}:${s.id}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('applies silhouette destination-in mask and destination-out cutouts cleanly', () => {
    const plan = HOUSE_PLANS.house
    const sources = collectLightSources({
      plan,
      homeType: 'house',
      fixtures: defaultFixtures('house'),
      placed: { l_sofa: lampId },
      index,
      resolveSpot: sid => SPOT_COORDS.house[sid] ?? null,
      mood: 'night',
    })

    const floorOn = makeMockCtx()
    renderFloorLightLayer(floorOn.ctx, sources, { mood: 'night', lightsOn: true, timeSec: 1.2, animate: true })
    expect(floorOn.ops.clips).toBeGreaterThan(5)
    expect(floorOn.ops.rects).toBeGreaterThan(100)

    const topOn = makeMockCtx()
    const darkOn = makeMockCtx()
    const fakeSil = {} as HTMLCanvasElement
    renderTopLightLayer(
      topOn.ctx,
      { getContext: () => darkOn.ctx } as unknown as HTMLCanvasElement,
      fakeSil,
      sources,
      { mood: 'night', lightsOn: true, timeSec: 1.2, animate: true },
    )
    expect(darkOn.ops.history).toContain('destination-in')
    expect(darkOn.ops.history).toContain('destination-out')
    expect(darkOn.ops.clips).toBeGreaterThan(5)

    const topOff = makeMockCtx()
    const darkOff = makeMockCtx()
    renderTopLightLayer(
      topOff.ctx,
      { getContext: () => darkOff.ctx } as unknown as HTMLCanvasElement,
      fakeSil,
      sources,
      { mood: 'night', lightsOn: false, timeSec: 1.2, animate: false },
    )
    expect(topOff.ops.rects).toBeLessThan(topOn.ops.rects)
  })
})
