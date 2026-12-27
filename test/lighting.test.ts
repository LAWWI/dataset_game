import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import {
  DEFAULT_LIGHTING_TUNING,
  LIGHT_DOT_DENSITY,
  applyLightingTuning,
  collectLightSources,
  defaultLayerForSource,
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

  it('applies LightingTuning overrides (disable, shift, shape, layer, colors, custom lights)', () => {
    const plan = HOUSE_PLANS.house
    const base = collectLightSources({
      plan,
      homeType: 'house',
      fixtures: defaultFixtures('house'),
      placed: {},
      index,
      resolveSpot: sid => SPOT_COORDS.house[sid] ?? null,
      mood: 'night',
    })
    const tuned = applyLightingTuning(
      base,
      {
        ...DEFAULT_LIGHTING_TUNING,
        sources: {
          ceil_bath: { enabled: false },
          fx_h_tv: {
            dx: 12,
            dy: -8,
            shape: 'square',
            layer: 'top',
            outerHex: '#ff88cc',
            useClip: false,
            cutScale: 1.4,
            cutSoftness: 0.1,
            cutShape: 'round',
          },
        },
        custom: {
          house: [
            {
              id: 'custom_1',
              label: 'Custom 1',
              shape: 'round',
              layer: 'top',
              cx: 480,
              cy: 280,
              rx: 32,
              ry: 24,
              innerHex: '#fff9c4',
              outerHex: '#ffaa33',
              cutAlpha: 0.9,
              tintAlpha: 0.2,
              dotScale: 1,
            },
          ],
          apartment: [],
        },
      },
      'house',
    )
    expect(tuned.some(s => s.id === 'ceil_bath')).toBe(false)
    const tv = tuned.find(s => s.id === 'fx_h_tv')!
    const baseTv = base.find(s => s.id === 'fx_h_tv')!
    expect(tv.cx).toBe(baseTv.cx + 12)
    expect(tv.cy).toBe(baseTv.cy - 8)
    expect(tv.shape).toBe('square')
    expect(defaultLayerForSource(tv)).toBe('top')
    expect(tv.clipPoly).toBeUndefined()
    expect(tv.outerHex).toBe('#ff88cc')
    expect(tv.cutScale).toBe(1.4)
    expect(tv.cutSoftness).toBe(0.1)
    expect(tv.cutShape).toBe('round')
    expect(tuned.some(s => s.id === 'custom_1')).toBe(true)

    // Global cutout toggle disables destination-out carving
    const topNoCut = makeMockCtx()
    const darkNoCut = makeMockCtx()
    renderTopLightLayer(
      topNoCut.ctx,
      { getContext: () => darkNoCut.ctx } as unknown as HTMLCanvasElement,
      {} as HTMLCanvasElement,
      base,
      { mood: 'night', lightsOn: true, timeSec: 0, animate: false, tuning: { ...DEFAULT_LIGHTING_TUNING, cutoutEnabled: false } },
    )
    expect(darkNoCut.ops.clips).toBe(0)
  })
})
