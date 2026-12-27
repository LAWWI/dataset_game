import { describe, expect, it } from 'vitest'
import { buildShops, productIndex } from '../src/game/catalog'
import { LIGHT_DOT_DENSITY, collectLightSources, renderLightingFrame } from '../src/game/pixel/lighting'
import { HOUSE_PLANS, SPOT_COORDS, defaultFixtures } from '../src/game/pixel/plans'

const HEX6 = /^#[0-9a-f]{6}$/i

function makeMockCtx() {
  const grad = { addColorStop: () => {} }
  const ops: { globalCompositeOperation: string; rects: number } = {
    globalCompositeOperation: 'source-over',
    rects: 0,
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
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    drawImage: () => {},
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
  } as unknown as CanvasRenderingContext2D
  return { ctx, ops }
}

describe('cozy carved cutout & shaped stipple lighting', () => {
  const shops = buildShops()
  const index = productIndex(shops)
  const lampId = Object.keys(index).find(id => index[id].cat === 'lamp')!
  const lightsId = Object.keys(index).find(id => index[id].cat === 'lights')!
  const speakerId = Object.keys(index).find(id => index[id].isSpeaker)!

  it('locks dot density at 45% and assigns shape-matched emitters across House & Apartment', () => {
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

      expect(sources.some(s => s.kind === 'window' && s.shape === 'quad' && s.alwaysOn)).toBe(true)
      expect(sources.some(s => s.kind === 'tv' && s.shape === 'quad')).toBe(true)
      expect(sources.some(s => s.kind === 'monitor' && s.shape === 'square')).toBe(true)
      expect(sources.some(s => s.kind === 'stove' && s.shape === 'round')).toBe(true)
      expect(sources.some(s => s.kind === 'door' && s.shape === 'quad')).toBe(true)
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
      { mood: 'night', lightsOn: true, timeSec: 1.5, animate: true },
    )
    expect(onMain.ops.rects).toBeGreaterThan(200)

    const offMain = makeMockCtx()
    const offDark = makeMockCtx()
    renderLightingFrame(
      offMain.ctx,
      { getContext: () => offDark.ctx } as unknown as HTMLCanvasElement,
      sources,
      { mood: 'night', lightsOn: false, timeSec: 1.5, animate: false },
    )
    // With room lights OFF, only natural windows draw stipple dots — strictly fewer pixels than lights ON!
    expect(offMain.ops.rects).toBeLessThan(onMain.ops.rects)
  })
})
