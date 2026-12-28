import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import {
  DEFAULT_LIGHTING_TUNING,
  LIGHT_DOT_DENSITY,
  applyLightingTuning,
  collectLightSources,
  renderLightingFrame,
  rotatePt,
  sourceToPoly,
} from '../src/game/pixel/lighting'
import { HOUSE_PLANS, SPOT_COORDS, defaultFixtures } from '../src/game/pixel/plans'

const HEX6 = /^#[0-9a-f]{6}$/i

function makeMockCtx() {
  const grad = { addColorStop: () => {} }
  const ops: { globalCompositeOperation: string; history: string[]; rects: number; gradients: number } = {
    globalCompositeOperation: 'source-over',
    history: [],
    rects: 0,
    gradients: 0,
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
    rotate: () => {},
    scale: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    drawImage: () => {},
    createLinearGradient: () => {
      ops.gradients++
      return grad
    },
    createRadialGradient: () => {
      ops.gradients++
      return grad
    },
  } as unknown as CanvasRenderingContext2D
  return { ctx, ops }
}

describe('single-layer cutout & shaped 1px stipple lighting (no doors)', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const lampId = Object.keys(index).find(id => index[id].cat === 'lamp')!
  const lightsId = Object.keys(index).find(id => index[id].cat === 'lights')!
  const speakerId = Object.keys(index).find(id => index[id].isSpeaker)!

  it('locks baked dot density at 0, omits door lights, and preserves shaped emitters', () => {
    expect(LIGHT_DOT_DENSITY).toBe(0)

    for (const homeType of ['house', 'apartment'] as const) {
      const plan = HOUSE_PLANS[homeType]
      const lightsSpot = homeType === 'house' ? 'custom_14' : 'l_shelf'
      const sources = collectLightSources({
        plan,
        homeType,
        fixtures: defaultFixtures(homeType),
        placed: { l_sofa: lampId, [lightsSpot]: lightsId, l_tv: speakerId },
        index,
        resolveSpot: sid => SPOT_COORDS[homeType][sid] ?? null,
        mood: 'night',
      })

      expect(sources.some(s => (s.kind as string) === 'door')).toBe(false)
      expect(sources.some(s => s.kind === 'window' && s.shape === 'quad' && s.alwaysOn)).toBe(true)
      expect(sources.some(s => s.kind === 'tv' && s.shape === 'quad')).toBe(true)
      expect(sources.some(s => s.kind === 'monitor' && s.shape === 'square')).toBe(true)
      expect(sources.some(s => s.kind === 'stove' && s.shape === 'round')).toBe(true)
      expect(sources.some(s => s.kind === 'ceiling' && s.shape === 'round')).toBe(true)
      expect(sources.find(s => s.id === 'item_l_sofa')?.shape).toBe('square')
      expect(sources.find(s => s.id === `item_${lightsSpot}`)?.shape).toBe('round')
      expect(sources.some(s => s.id.startsWith(`lights_zone_${lightsSpot}_`) && s.shape === 'poly')).toBe(true)
      expect(sources.find(s => s.id === 'item_l_tv')?.shape).toBe('round')

      if (homeType === 'house') {
        expect(sources.some(s => s.kind === 'aquarium' && s.shape === 'quad')).toBe(true)
        expect(sources.some(s => s.id === 'moon_patio' && s.kind === 'moonlight' && s.alwaysOn)).toBe(true)
      } else {
        expect(sources.some(s => s.id === 'moon_balcony' && s.kind === 'moonlight' && s.alwaysOn)).toBe(true)
      }

      // Moonlight should only appear at night
      const daySources = collectLightSources({
        plan,
        homeType,
        fixtures: defaultFixtures(homeType),
        placed: {},
        index,
        resolveSpot: sid => SPOT_COORDS[homeType][sid] ?? null,
        mood: 'day',
      })
      expect(daySources.some(s => s.kind === 'moonlight')).toBe(false)

      for (const s of sources) {
        expect(s.innerHex, s.id).toMatch(HEX6)
        expect(s.outerHex, s.id).toMatch(HEX6)
      }
    }
  })

  it('renders carved destination-out darkness & stipple dots cleanly with lights ON and OFF', () => {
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

    const onMain = makeMockCtx()
    const onDark = makeMockCtx()
    renderLightingFrame(
      onMain.ctx,
      { getContext: () => onDark.ctx } as unknown as HTMLCanvasElement,
      sources,
      { mood: 'night', lightsOn: true, timeSec: 1.5, animate: true, tuning: { ...DEFAULT_LIGHTING_TUNING, dotDensity: 0.45 } },
    )
    expect(onDark.ops.history).toContain('destination-out')
    expect(onMain.ops.rects).toBeGreaterThan(200)

    const offMain = makeMockCtx()
    const offDark = makeMockCtx()
    renderLightingFrame(
      offMain.ctx,
      { getContext: () => offDark.ctx } as unknown as HTMLCanvasElement,
      sources,
      { mood: 'night', lightsOn: false, timeSec: 1.5, animate: false },
    )
    // With dotDensity at 0, stipple is skipped; verify ON carves strictly more gradients than OFF
    expect(onDark.ops.gradients).toBeGreaterThan(offDark.ops.gradients)
  })

  it('applies LightingTuning overrides and global cutout toggle', () => {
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
          fx_h_tv: { dx: 12, dy: -8, shape: 'square', outerHex: '#ff88cc', cutScale: 1.4, cutSoftness: 0.1, cutShape: 'round' },
        },
        custom: {
          house: [
            {
              id: 'custom_1',
              label: 'Custom 1',
              shape: 'round',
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
    expect(tv.outerHex).toBe('#ff88cc')
    expect(tv.cutScale).toBe(1.4)
    expect(tv.cutSoftness).toBe(0.1)
    expect(tv.cutShape).toBe('round')
    expect(tuned.some(s => s.id === 'custom_1')).toBe(true)

    const mainNoCut = makeMockCtx()
    const darkNoCut = makeMockCtx()
    renderLightingFrame(
      mainNoCut.ctx,
      { getContext: () => darkNoCut.ctx } as unknown as HTMLCanvasElement,
      base,
      { mood: 'night', lightsOn: true, timeSec: 0, animate: false, tuning: { ...DEFAULT_LIGHTING_TUNING, cutoutEnabled: false } },
    )
    expect(darkNoCut.ops.gradients).toBe(0)
  })

  it('supports rotation and freeform polygon lighting with directional falloff', () => {
    const r = rotatePt([10, 0], 0, 0, 90)
    expect(Math.round(r[0])).toBe(0)
    expect(Math.round(r[1])).toBe(10)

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
    const win = base.find(s => s.kind === 'window')!
    const polyPts = sourceToPoly(win)
    expect(polyPts.length).toBe(4)

    const tuned = applyLightingTuning(
      base,
      {
        ...DEFAULT_LIGHTING_TUNING,
        darkColorNight: '#1c1030',
        custom: {
          house: [
            {
              id: 'free_1',
              label: 'Freeform Beam',
              shape: 'poly',
              cx: 480,
              cy: 280,
              rx: 40,
              ry: 40,
              angle: 30,
              points: [
                [440, 220],
                [520, 220],
                [560, 340],
                [400, 340],
              ],
              falloff: 'top',
              falloffPow: 1.5,
              showRays: true,
              innerHex: '#fff9c4',
              outerHex: '#ffaa33',
              cutAlpha: 0.9,
              tintAlpha: 0.25,
              dotScale: 1,
            },
          ],
          apartment: [],
        },
      },
      'house',
    )
    const free = tuned.find(s => s.id === 'free_1')!
    expect(free.shape).toBe('poly')
    expect(free.points).toHaveLength(4)
    expect(free.angle).toBe(30)
    expect(free.falloff).toBe('top')

    const mainCtx = makeMockCtx()
    const darkCtx = makeMockCtx()
    renderLightingFrame(
      mainCtx.ctx,
      { getContext: () => darkCtx.ctx } as unknown as HTMLCanvasElement,
      [free],
      { mood: 'night', lightsOn: true, timeSec: 1.0, animate: true, tuning: { ...DEFAULT_LIGHTING_TUNING, dotDensity: 0.45 } },
    )
    expect(mainCtx.ops.rects).toBeGreaterThan(200)
    expect(darkCtx.ops.history).toContain('destination-out')
  })
})
