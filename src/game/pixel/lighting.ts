import type { Product } from '../catalog'
import { bayer, hexRgb, rgbHex, type Mood, type Pt } from './core'
import { itemFootprint, tileToScreen, WORLD_H, WORLD_W, type GridItem, type HomeType, type HousePlan } from './plans'

export type LightShape = 'quad' | 'square' | 'round'

export interface LightSource {
  id: string
  kind: 'window' | 'aquarium' | 'tv' | 'monitor' | 'stove' | 'ceiling' | 'item'
  shape: LightShape
  /** Whether stipple/glow renders behind furniture/half-walls ('floor') or above ('top'). */
  layer?: 'floor' | 'top'
  /** Center point in screen space (used by round/square cutouts & stipple). */
  cx: number
  cy: number
  /** Cutout & stipple radii (horizontal / vertical for square & round). */
  rx: number
  ry: number
  /** Exact 4-corner polygon in screen space (used when shape === 'quad'). */
  quad?: [Pt, Pt, Pt, Pt]
  /** Optional beam corners (for subtle ray-of-light side lines & dust motes). */
  edgeA?: Pt
  edgeB?: Pt
  edgeC?: Pt
  edgeD?: Pt
  /** Optional room floor clip polygon so light never bleeds across interior walls. */
  clipPoly?: Pt[]
  /** Optional back-wall clip polygon (for windows starting on a full back wall). */
  wallClip?: Pt[]
  /** Bright inner stipple hex (#rrggbb) and outer falloff hex (#rrggbb). */
  innerHex: string
  outerHex: string
  /** Underlying soft floor bounce RGB + alpha. */
  tintRgb: [number, number, number]
  tintAlpha: number
  /** Darkness cutout alpha (0–1). */
  cutAlpha: number
  /** Optional independent cutout scale multiplier (default 1). */
  cutScale?: number
  /** Optional cutout edge softness (0 = crisp edge, 1 = very soft fade; default 0.58). */
  cutSoftness?: number
  /** Optional independent cutout shape override (defaults to source shape). */
  cutShape?: LightShape
  /** Multiplier applied to base Bayer dot density. */
  dotScale: number
  /** Natural lights (windows) remain active even when room lights are toggled OFF. */
  alwaysOn?: boolean
}

export interface LightSourceOverride {
  enabled?: boolean
  shape?: LightShape
  layer?: 'floor' | 'top'
  dx?: number
  dy?: number
  rx?: number
  ry?: number
  cutAlpha?: number
  cutScale?: number
  cutSoftness?: number
  cutShape?: LightShape
  tintAlpha?: number
  dotScale?: number
  innerHex?: string
  outerHex?: string
  useClip?: boolean
}

export interface CustomLightSpec {
  id: string
  label: string
  shape: LightShape
  layer: 'floor' | 'top'
  cx: number
  cy: number
  rx: number
  ry: number
  innerHex: string
  outerHex: string
  cutAlpha: number
  cutScale?: number
  cutSoftness?: number
  cutShape?: LightShape
  tintAlpha: number
  dotScale: number
}

export interface LightingTuning {
  darkAlphaNight: number
  darkAlphaGolden: number
  /** Global toggle to turn destination-out cutout carving ON/OFF for comparison. */
  cutoutEnabled?: boolean
  dotDensity: number
  animSpeed: number
  /** 0 = no white sparkle glints, 1 = frequent glints (default 0.28 matches sparse calm sparkle). */
  glitterAmt: number
  sources: Record<string, LightSourceOverride>
  custom: Record<HomeType, CustomLightSpec[]>
}

export const LIGHT_DOT_DENSITY = 0.45

export const DEFAULT_LIGHTING_TUNING: LightingTuning = {
  darkAlphaNight: 0.58,
  darkAlphaGolden: 0.28,
  cutoutEnabled: true,
  dotDensity: LIGHT_DOT_DENSITY,
  animSpeed: 1.0,
  glitterAmt: 0.28,
  sources: {},
  custom: { house: [], apartment: [] },
}

export function applyLightingTuning(base: LightSource[], tuning: LightingTuning | undefined, homeType: HomeType): LightSource[] {
  if (!tuning) return base
  const out: LightSource[] = []
  for (const s of base) {
    const ov = tuning.sources[s.id]
    if (ov?.enabled === false) continue
    if (!ov) {
      out.push(s)
      continue
    }
    const dx = ov.dx ?? 0
    const dy = ov.dy ?? 0
    const nextOuter = normHex(ov.outerHex, s.outerHex)
    const nextInner = normHex(ov.innerHex, s.innerHex)
    const shiftPt = (p?: Pt): Pt | undefined => (p ? [p[0] + dx, p[1] + dy] : undefined)
    const quad = s.quad ? (s.quad.map(p => [p[0] + dx, p[1] + dy] as Pt) as [Pt, Pt, Pt, Pt]) : undefined
    out.push({
      ...s,
      shape: ov.shape ?? s.shape,
      layer: ov.layer ?? s.layer,
      cx: s.cx + dx,
      cy: s.cy + dy,
      rx: ov.rx ?? s.rx,
      ry: ov.ry ?? s.ry,
      quad,
      edgeA: shiftPt(s.edgeA),
      edgeB: shiftPt(s.edgeB),
      edgeC: shiftPt(s.edgeC),
      edgeD: shiftPt(s.edgeD),
      innerHex: nextInner,
      outerHex: nextOuter,
      tintRgb: ov.outerHex ? hexRgb(nextOuter) : s.tintRgb,
      tintAlpha: ov.tintAlpha ?? s.tintAlpha,
      cutAlpha: ov.cutAlpha ?? s.cutAlpha,
      cutScale: ov.cutScale ?? s.cutScale,
      cutSoftness: ov.cutSoftness ?? s.cutSoftness,
      cutShape: ov.cutShape ?? s.cutShape,
      dotScale: ov.dotScale ?? s.dotScale,
      clipPoly: ov.useClip === false ? undefined : s.clipPoly,
      wallClip: ov.useClip === false ? undefined : s.wallClip,
    })
  }
  for (const c of tuning.custom[homeType] ?? []) {
    const outer = normHex(c.outerHex, '#ffaa33')
    const inner = normHex(c.innerHex, '#fff9c4')
    const hw = Math.max(8, c.rx)
    const hh = Math.max(8, c.ry)
    const quad: [Pt, Pt, Pt, Pt] | undefined =
      c.shape === 'quad'
        ? [
            [c.cx - hw, c.cy - hh],
            [c.cx + hw, c.cy - hh],
            [c.cx + hw, c.cy + hh],
            [c.cx - hw, c.cy + hh],
          ]
        : undefined
    out.push({
      id: c.id,
      kind: 'item',
      shape: c.shape,
      layer: c.layer,
      cx: c.cx,
      cy: c.cy,
      rx: hw,
      ry: hh,
      quad,
      innerHex: inner,
      outerHex: outer,
      tintRgb: hexRgb(outer),
      tintAlpha: c.tintAlpha,
      cutAlpha: c.cutAlpha,
      cutScale: c.cutScale,
      cutSoftness: c.cutSoftness,
      cutShape: c.cutShape,
      dotScale: c.dotScale,
    })
  }
  return out
}

export function defaultLayerForSource(s: LightSource): 'floor' | 'top' {
  if (s.layer) return s.layer
  return s.kind === 'item' || s.kind === 'aquarium' || s.kind === 'stove' ? 'top' : 'floor'
}

function normHex(h: string | undefined, fallback: string): string {
  if (!h) return fallback
  const s = h.trim()
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase()
  return fallback
}

function brighten(hex: string, amt = 0.55): string {
  const [r, g, b] = hexRgb(normHex(hex, '#ffe082'))
  return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
}

function cellHash(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bd1e995
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}

function pointInPoly(px: number, py: number, poly: Pt[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Finds the room polygon containing tile (gx, gy), projected to screen space with optional headroom. */
function roomClipForTile(plan: HousePlan, gx: number, gy: number): Pt[] | undefined {
  for (const zone of Object.values(plan.rooms)) {
    if (pointInPoly(gx, gy, zone.poly)) {
      return zone.poly.map(([x, y]) => tileToScreen(plan, x, y, 0))
    }
  }
  return undefined
}

/** Collects natural & electric light emitters (doors intentionally excluded) for House or Apartment. */
export function collectLightSources(opts: {
  plan: HousePlan
  homeType: HomeType
  fixtures: GridItem[]
  placed: Record<string, string>
  index: Record<string, Product>
  itemColors?: Record<string, string>
  resolveSpot: (spotId: string) => { gx: number; gy: number; z: number } | null
  mood: Mood
}): LightSource[] {
  const { plan, homeType, fixtures, placed, index, itemColors, resolveSpot, mood } = opts
  const out: LightSource[] = []

  // 1. Natural window beams (always on regardless of room light switch; clipped to their own room!)
  const winIn = mood === 'day' ? '#fffef0' : mood === 'golden' ? '#ffefb0' : '#dbe8ff'
  const winOut = mood === 'day' ? '#ffe680' : mood === 'golden' ? '#ffae54' : '#7ba4f7'
  const winRgb: [number, number, number] =
    mood === 'day' ? [255, 248, 210] : mood === 'golden' ? [255, 172, 92] : [132, 172, 255]
  const winTint = mood === 'day' ? 0.2 : mood === 'golden' ? 0.24 : 0.16
  const winDot = mood === 'day' ? 0.42 : mood === 'golden' ? 0.72 : 0.72

  plan.windows.forEach((w, idx) => {
    if (w.wall === 'left' && w.gy0 !== undefined && w.gy1 !== undefined) {
      const a = tileToScreen(plan, 0, w.gy0, w.z1)
      const b = tileToScreen(plan, 0, w.gy1, w.z1)
      const c = tileToScreen(plan, 2.3, w.gy1 + 0.65, 0)
      const d = tileToScreen(plan, 2.1, w.gy0 + 0.4, 0)
      const wallClip: Pt[] = [
        tileToScreen(plan, 0, Math.max(0, w.gy0 - 0.1), 0),
        tileToScreen(plan, 0, Math.min(plan.backLeftEnd, w.gy1 + 0.75), 0),
        tileToScreen(plan, 0, Math.min(plan.backLeftEnd, w.gy1 + 0.75), plan.wallH),
        tileToScreen(plan, 0, Math.max(0, w.gy0 - 0.1), plan.wallH),
      ]
      out.push({
        id: `win_l_${idx}`,
        kind: 'window',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 90,
        ry: 55,
        quad: [a, b, c, d],
        edgeA: a,
        edgeB: b,
        edgeC: c,
        edgeD: d,
        clipPoly: roomClipForTile(plan, 0.5, (w.gy0 + w.gy1) * 0.5),
        wallClip,
        innerHex: winIn,
        outerHex: winOut,
        tintRgb: winRgb,
        tintAlpha: winTint,
        cutAlpha: mood === 'night' ? 0.92 : 0.8,
        dotScale: winDot,
        alwaysOn: true,
      })
    } else if (w.wall === 'back' && w.gx0 !== undefined && w.gx1 !== undefined) {
      const a = tileToScreen(plan, w.gx0, 0, w.z1)
      const b = tileToScreen(plan, w.gx1, 0, w.z1)
      const c = tileToScreen(plan, w.gx1 + 0.35, 2.1, 0)
      const d = tileToScreen(plan, w.gx0 + 0.15, 2.0, 0)
      const wallClip: Pt[] = [
        tileToScreen(plan, Math.max(0, w.gx0 - 0.1), 0, 0),
        tileToScreen(plan, Math.min(plan.backRightEnd, w.gx1 + 0.45), 0, 0),
        tileToScreen(plan, Math.min(plan.backRightEnd, w.gx1 + 0.45), 0, plan.wallH),
        tileToScreen(plan, Math.max(0, w.gx0 - 0.1), 0, plan.wallH),
      ]
      out.push({
        id: `win_b_${idx}`,
        kind: 'window',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 84,
        ry: 52,
        quad: [a, b, c, d],
        edgeA: a,
        edgeB: b,
        edgeC: c,
        edgeD: d,
        clipPoly: roomClipForTile(plan, (w.gx0 + w.gx1) * 0.5, 0.5),
        wallClip,
        innerHex: winIn,
        outerHex: winOut,
        tintRgb: winRgb,
        tintAlpha: winTint,
        cutAlpha: mood === 'night' ? 0.92 : 0.8,
        dotScale: winDot,
        alwaysOn: true,
      })
    }
  })

  // 2. Fixture light sources (Aquarium, TV, Desk monitor, Stove ember)
  for (const it of fixtures) {
    const fp = itemFootprint(it)
    const facing = it.facing ?? 'py'
    const clipPoly = roomClipForTile(plan, it.gx + fp.w * 0.5, it.gy + fp.d * 0.5)

    if (it.def === 'aquarium') {
      const a = tileToScreen(plan, it.gx + 0.25, it.gy + fp.d - 0.52, 26)
      const b = tileToScreen(plan, it.gx + fp.w - 0.25, it.gy + fp.d - 0.52, 26)
      const c = tileToScreen(plan, it.gx + fp.w + 0.15, it.gy + fp.d + 1.0, 0)
      const d = tileToScreen(plan, it.gx - 0.15, it.gy + fp.d + 1.0, 0)
      out.push({
        id: `fx_${it.id}`,
        kind: 'aquarium',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 64,
        ry: 36,
        quad: [a, b, c, d],
        clipPoly,
        innerHex: '#e0fff9',
        outerHex: '#24d9ba',
        tintRgb: [56, 242, 200],
        tintAlpha: 0.24,
        cutAlpha: 0.96,
        dotScale: 0.86,
      })
    } else if (it.def === 'tv') {
      const negX = facing === 'nx'
      const a = tileToScreen(plan, it.gx + (negX ? 0.72 : 0.68), it.gy + 0.5, 22)
      const b = tileToScreen(plan, it.gx + (negX ? 0.72 : 0.68), it.gy + fp.d - 0.5, 22)
      const outX = negX ? it.gx - 1.35 : it.gx + fp.w + 1.2
      const c = tileToScreen(plan, outX, it.gy + fp.d - 0.2, 0)
      const d = tileToScreen(plan, outX, it.gy + 0.2, 0)
      out.push({
        id: `fx_${it.id}`,
        kind: 'tv',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 60,
        ry: 34,
        quad: [a, b, c, d],
        clipPoly,
        innerHex: '#e0f7ff',
        outerHex: '#4dc8ff',
        tintRgb: [108, 224, 255],
        tintAlpha: 0.22,
        cutAlpha: 0.94,
        dotScale: 0.82,
      })
    } else if (it.def === 'desk') {
      const [mx, my] =
        facing === 'nx'
          ? tileToScreen(plan, it.gx + 1.38, it.gy + 0.74, 26)
          : tileToScreen(plan, it.gx + 0.78, it.gy + 0.54, 26)
      out.push({
        id: `fx_${it.id}`,
        kind: 'monitor',
        shape: 'square',
        cx: mx,
        cy: my,
        rx: 26,
        ry: 18,
        clipPoly,
        innerHex: '#e0f7ff',
        outerHex: '#4dc8ff',
        tintRgb: [108, 224, 255],
        tintAlpha: 0.2,
        cutAlpha: 0.92,
        dotScale: 0.8,
      })
    } else if (it.def === 'kitchenCounter' && it.variant !== 'island' && facing !== 'nx' && facing !== 'ny') {
      const alongY = fp.d > fp.w
      const [sx, sy] = alongY
        ? tileToScreen(plan, it.gx + 0.46, it.gy + 2.25, 22)
        : tileToScreen(plan, it.gx + 2.2, it.gy + 0.46, 22)
      out.push({
        id: `fx_${it.id}`,
        kind: 'stove',
        shape: 'round',
        cx: sx,
        cy: sy,
        rx: 20,
        ry: 14,
        clipPoly,
        innerHex: '#ffe599',
        outerHex: '#ff7733',
        tintRgb: [255, 139, 77],
        tintAlpha: 0.22,
        cutAlpha: 0.88,
        dotScale: 0.82,
      })
    }
  }

  // 3. Compact warm ceiling pools (tightened so unlit corners keep clear dark contrast!)
  const ceilings: [string, number, number, number, number][] =
    homeType === 'house'
      ? [
          ['ceil_living', 4.5, 6.8, 76, 44],
          ['ceil_dining', 5.8, 2.8, 60, 36],
          ['ceil_kitchen', 1.8, 2.4, 52, 30],
          ['ceil_bed', 12.2, 9.6, 68, 40],
          ['ceil_bath', 13.0, 5.4, 48, 28],
        ]
      : [
          ['ceil_living', 4.2, 6.6, 72, 42],
          ['ceil_kitchen', 2.4, 10.6, 56, 32],
          ['ceil_bed', 2.6, 2.0, 62, 36],
          ['ceil_bath', 1.8, 13.8, 46, 26],
        ]

  for (const [id, gx, gy, rx, ry] of ceilings) {
    const [cx, cy] = tileToScreen(plan, gx, gy, 4)
    out.push({
      id,
      kind: 'ceiling',
      shape: 'round',
      cx,
      cy,
      rx,
      ry,
      clipPoly: roomClipForTile(plan, gx, gy),
      innerHex: '#fff2c2',
      outerHex: '#ffbe66',
      tintRgb: [255, 222, 150],
      tintAlpha: 0.16,
      cutAlpha: 0.56,
      dotScale: 0,
    })
  }

  // 4. Player-placed buyable lights, lamps, candles/diffusers & speaker LEDs!
  for (const [spotId, prodId] of Object.entries(placed)) {
    const prod = index[prodId]
    if (!prod) continue
    const coord = resolveSpot(spotId)
    if (!coord) continue
    const [cx, cy] = tileToScreen(plan, coord.gx, coord.gy, coord.z + 8)
    const clipPoly = roomClipForTile(plan, coord.gx, coord.gy)
    const userHex = itemColors?.[spotId]
    const baseHex = normHex(userHex || prod.tone, '#ffc845')

    if (prod.cat === 'lamp') {
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'square',
        cx,
        cy,
        rx: 42,
        ry: 32,
        clipPoly,
        innerHex: '#fff9c4',
        outerHex: userHex ? brighten(baseHex, 0.15) : '#ffaa33',
        tintRgb: [255, 211, 122],
        tintAlpha: 0.28,
        cutAlpha: 1.0,
        dotScale: 1.05,
      })
    } else if (prod.cat === 'lights') {
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'round',
        cx,
        cy,
        rx: 38,
        ry: 28,
        clipPoly,
        innerHex: brighten(baseHex, 0.62),
        outerHex: baseHex,
        tintRgb: hexRgb(baseHex),
        tintAlpha: 0.24,
        cutAlpha: 0.94,
        dotScale: 0.95,
      })
    } else if (prod.cat === 'scent') {
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'round',
        cx,
        cy,
        rx: 22,
        ry: 16,
        clipPoly,
        innerHex: '#fff3c4',
        outerHex: '#ff9e55',
        tintRgb: [255, 190, 120],
        tintAlpha: 0.18,
        cutAlpha: 0.78,
        dotScale: 0.75,
      })
    } else if (prod.isSpeaker) {
      const led = userHex ? baseHex : '#ff52a8'
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'round',
        cx,
        cy: cy + 4,
        rx: 18,
        ry: 14,
        clipPoly,
        innerHex: brighten(led, 0.65),
        outerHex: led,
        tintRgb: hexRgb(led),
        tintAlpha: 0.18,
        cutAlpha: 0.72,
        dotScale: 0.82,
      })
    }
  }

  return out
}

function fillPoly(ctx: CanvasRenderingContext2D, pts: Pt[], fill: string | CanvasGradient) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function withClipPoly(ctx: CanvasRenderingContext2D, poly: Pt[] | undefined, fn: () => void, wallPoly?: Pt[]) {
  if ((!poly || poly.length < 3) && (!wallPoly || wallPoly.length < 3)) {
    fn()
    return
  }
  ctx.save()
  ctx.beginPath()
  if (poly && poly.length >= 3) {
    poly.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
  }
  if (wallPoly && wallPoly.length >= 3) {
    wallPoly.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
  }
  ctx.clip()
  fn()
  ctx.restore()
}

function carveRound(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number,
  softness = 0.58,
) {
  const s = Math.max(0.02, Math.min(1, softness))
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / Math.max(1, rx))
  const innerStop = Math.max(0.02, (1 - s) * 0.92)
  const g = ctx.createRadialGradient(0, 0, rx * innerStop * 0.5, 0, 0, rx)
  g.addColorStop(0, `rgba(0,0,0,${alpha.toFixed(3)})`)
  g.addColorStop(innerStop, `rgba(0,0,0,${(alpha * (0.45 + (1 - s) * 0.5)).toFixed(3)})`)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Rectangular/square destination-out cutout with adjustable edge softness (0 = crisp, 1 = soft). */
function carveSquare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number,
  softness = 0.58,
) {
  const s = Math.max(0, Math.min(1, softness))
  if (s <= 0.08) {
    ctx.fillStyle = `rgba(0,0,0,${alpha.toFixed(3)})`
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2)
    return
  }
  const layers = Math.max(2, Math.round(2 + s * 6))
  for (let i = 0; i < layers; i++) {
    const t = 1 - (i / layers) * s
    const a = (alpha / layers) * (0.65 + (i / layers) * 0.7)
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, a).toFixed(3)})`
    ctx.fillRect(cx - rx * t, cy - ry * t, rx * 2 * t, ry * 2 * t)
  }
}

function softGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rgb: [number, number, number],
  alpha: number,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / Math.max(1, rx))
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx)
  g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`)
  g.addColorStop(0.5, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.35).toFixed(3)})`)
  g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** 1px fine stipple pixel with calm, slow, sparse glitter twinkle. */
function drawStippleDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  innerHex: string,
  outerHex: string,
  isInner: boolean,
  baseAlpha: number,
  timeSec: number,
  animate: boolean,
  glitterAmt = 0.28,
) {
  const h = cellHash(x, y)
  if (!animate) {
    ctx.fillStyle = isInner ? innerHex : outerHex
    ctx.globalAlpha = baseAlpha * 0.85
    ctx.fillRect(x, y, 1, 1)
    return
  }
  const tw = 0.5 + 0.5 * Math.sin(timeSec * (0.65 + h * 0.72) + h * 29)
  const sparkHash = 1 - Math.max(0, Math.min(1, glitterAmt)) * 0.14
  const spark = glitterAmt > 0.01 && h > sparkHash && tw > 0.91
  ctx.fillStyle = spark ? '#ffffff' : isInner ? innerHex : outerHex
  ctx.globalAlpha = spark ? 0.95 : baseAlpha * (0.76 + tw * 0.24)
  ctx.fillRect(x, y, 1, 1)
}

function drawRoundStipple(
  ctx: CanvasRenderingContext2D,
  s: LightSource,
  airDensity: number,
  timeSec: number,
  animate: boolean,
  glitterAmt = 0.28,
) {
  const gx0 = Math.round(s.cx)
  const gy0 = Math.round(s.cy)
  const rx = Math.round(s.rx)
  const ry = Math.round(s.ry)
  for (let dy = -ry; dy <= ry; dy++) {
    const ny = dy / Math.max(1, ry)
    const py = gy0 + dy
    if (py < 0 || py >= WORLD_H) continue
    for (let dx = -rx; dx <= rx; dx++) {
      const nx = dx / Math.max(1, rx)
      const dist = Math.hypot(nx, ny)
      if (dist > 1) continue
      const px = gx0 + dx
      if (px < 0 || px >= WORLD_W) continue
      const f = 1 - dist
      if (f * airDensity <= bayer(px, py)) continue
      const isInner = f > 0.55
      drawStippleDot(ctx, px, py, s.innerHex, s.outerHex, isInner, isInner ? 0.78 : 0.34 + f * 0.58, timeSec, animate, glitterAmt)
    }
  }
  ctx.globalAlpha = 1
}

function drawSquareStipple(
  ctx: CanvasRenderingContext2D,
  s: LightSource,
  airDensity: number,
  timeSec: number,
  animate: boolean,
  glitterAmt = 0.28,
) {
  const gx0 = Math.round(s.cx)
  const gy0 = Math.round(s.cy)
  const rx = Math.round(s.rx)
  const ry = Math.round(s.ry)
  for (let dy = -ry; dy <= ry; dy++) {
    const ny = Math.abs(dy) / Math.max(1, ry)
    const py = gy0 + dy
    if (py < 0 || py >= WORLD_H) continue
    for (let dx = -rx; dx <= rx; dx++) {
      const nx = Math.abs(dx) / Math.max(1, rx)
      const dBox = Math.max(nx, ny)
      if (dBox > 1) continue
      const px = gx0 + dx
      if (px < 0 || px >= WORLD_W) continue
      const f = 1 - dBox
      if (f * airDensity <= bayer(px, py)) continue
      const isInner = f > 0.52
      drawStippleDot(ctx, px, py, s.innerHex, s.outerHex, isInner, isInner ? 0.8 : 0.34 + f * 0.6, timeSec, animate, glitterAmt)
    }
  }
  ctx.globalAlpha = 1
}

function drawQuadStipple(
  ctx: CanvasRenderingContext2D,
  s: LightSource,
  airDensity: number,
  timeSec: number,
  animate: boolean,
  glitterAmt = 0.28,
) {
  if (!s.quad) return
  const [a, b, c, d] = s.quad
  const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0], d[0])))
  const maxX = Math.min(WORLD_W - 1, Math.ceil(Math.max(a[0], b[0], c[0], d[0])))
  const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1], d[1])))
  const maxY = Math.min(WORLD_H - 1, Math.ceil(Math.max(a[1], b[1], c[1], d[1])))
  const cross = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
    (qx - px) * (ry - py) - (qy - py) * (rx - px)
  const mx0 = (a[0] + b[0]) * 0.5
  const my0 = (a[1] + b[1]) * 0.5
  const mx1 = (c[0] + d[0]) * 0.5
  const my1 = (c[1] + d[1]) * 0.5
  const vx = mx1 - mx0
  const vy = my1 - my0
  const denom = vx * vx + vy * vy || 1

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const c1 = cross(a[0], a[1], b[0], b[1], x, y)
      const c2 = cross(b[0], b[1], c[0], c[1], x, y)
      const c3 = cross(c[0], c[1], d[0], d[1], x, y)
      const c4 = cross(d[0], d[1], a[0], a[1], x, y)
      const inside = (c1 >= 0 && c2 >= 0 && c3 >= 0 && c4 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0 && c4 <= 0)
      if (!inside) continue
      const prog = Math.max(0, Math.min(1, ((x - mx0) * vx + (y - my0) * vy) / denom))
      const f = (1 - prog * 0.86) * airDensity
      if (f <= bayer(x, y)) continue
      drawStippleDot(ctx, x, y, s.innerHex, s.outerHex, prog < 0.35, 0.62 * (1 - prog * 0.52), timeSec, animate, glitterAmt)
    }
  }
  ctx.globalAlpha = 1
}

function drawPlusGlint(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, alpha: number) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.fillRect(x, y, 1, 1)
  if (alpha > 0.72) {
    ctx.fillRect(x - 1, y, 1, 1)
    ctx.fillRect(x + 1, y, 1, 1)
    ctx.fillRect(x, y - 1, 1, 1)
    ctx.fillRect(x, y + 1, 1, 1)
  }
}

/**
 * Renders the **floor/wall bounce + room-clipped stipple** strictly UNDER furniture & interior half-walls
 * so chairs, tables, sofas, fridges & half-walls properly occlude light behind them!
 */
export function renderFloorLightLayer(
  ctx: CanvasRenderingContext2D,
  sources: LightSource[],
  opts: { mood: Mood; lightsOn: boolean; timeSec: number; animate: boolean; tuning?: LightingTuning },
) {
  const { mood, lightsOn, timeSec, animate, tuning } = opts
  const active = sources.filter(s => lightsOn || s.alwaysOn)
  const tEff = timeSec * (tuning?.animSpeed ?? 1.0)
  const baseDensity = tuning?.dotDensity ?? LIGHT_DOT_DENSITY
  const glitterAmt = tuning?.glitterAmt ?? 0.28

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, WORLD_W, WORLD_H)

  const k = mood === 'night' ? 1.0 : mood === 'golden' ? 0.72 : 0.36
  const moodDensity = baseDensity * (mood === 'day' ? 0.42 : mood === 'golden' ? 0.85 : 1.0)

  // Soft floor/wall bounce tint (room-clipped so nothing spills across walls!)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (const s of active) {
    if (defaultLayerForSource(s) !== 'floor') continue
    withClipPoly(
      ctx,
      s.clipPoly,
      () => {
        if (s.shape === 'quad' && s.quad) {
          const [a, b, c, d] = s.quad
          const g = ctx.createLinearGradient((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (c[0] + d[0]) * 0.5, (c[1] + d[1]) * 0.5)
          g.addColorStop(0, `rgba(${s.tintRgb[0]},${s.tintRgb[1]},${s.tintRgb[2]},${(s.tintAlpha * k).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          fillPoly(ctx, s.quad, g)
        } else {
          softGlow(ctx, s.cx, s.cy, s.rx * 1.15, s.ry * 1.15, s.tintRgb, s.tintAlpha * k)
        }
      },
      s.wallClip,
    )
  }
  ctx.restore()

  // Room-clipped 1px shaped stipple behind furniture/half-walls
  for (const s of active) {
    if (s.kind === 'ceiling' && s.dotScale <= 0) continue
    if (defaultLayerForSource(s) !== 'floor') continue
    const d = moodDensity * s.dotScale
    if (d <= 0.005) continue
    withClipPoly(
      ctx,
      s.clipPoly,
      () => {
        if (s.shape === 'quad') drawQuadStipple(ctx, s, d, tEff, animate, glitterAmt)
        else if (s.shape === 'square') drawSquareStipple(ctx, s, d, tEff, animate, glitterAmt)
        else drawRoundStipple(ctx, s, d, tEff, animate, glitterAmt)
      },
      s.wallClip,
    )
  }
  ctx.globalAlpha = 1
}

/**
 * Renders the **silhouette-clipped `destination-out` darkness cutout mask** OVER back walls + floors + furniture,
 * followed strictly by in-air sparkles/glints/bubbles from upright emissive surfaces (lamps, aquarium, stove, window rays).
 */
export function renderTopLightLayer(
  ctx: CanvasRenderingContext2D,
  darkCv: HTMLCanvasElement,
  silhouetteCv: HTMLCanvasElement | null,
  sources: LightSource[],
  opts: {
    mood: Mood
    lightsOn: boolean
    timeSec: number
    animate: boolean
    excludeDarkPoly?: Pt[]
    tuning?: LightingTuning
  },
) {
  const { mood, lightsOn, timeSec, animate, excludeDarkPoly, tuning } = opts
  const active = sources.filter(s => lightsOn || s.alwaysOn)
  const tEff = timeSec * (tuning?.animSpeed ?? 1.0)
  const baseDensity = tuning?.dotDensity ?? LIGHT_DOT_DENSITY
  const glitterAmt = tuning?.glitterAmt ?? 0.28

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, WORLD_W, WORLD_H)

  // 1) Carved darkness mask (destination-out!) clipped strictly to the diorama silhouette (sky/yard/city untouched!)
  const nightA = tuning?.darkAlphaNight ?? 0.58
  const goldenA = tuning?.darkAlphaGolden ?? 0.28
  const maskTint =
    mood === 'night' && nightA > 0.005
      ? `rgba(14, 9, 34, ${nightA.toFixed(3)})`
      : mood === 'golden' && goldenA > 0.005
        ? `rgba(76, 26, 28, ${goldenA.toFixed(3)})`
        : null

  if (maskTint) {
    const dctx = darkCv.getContext('2d')
    if (dctx) {
      dctx.globalCompositeOperation = 'source-over'
      dctx.clearRect(0, 0, WORLD_W, WORLD_H)
      dctx.fillStyle = maskTint
      dctx.fillRect(0, 0, WORLD_W, WORLD_H)

      // Clip darkness strictly to the house/apartment diorama silhouette (backWall ∪ floor ∪ furn)!
      if (silhouetteCv) {
        dctx.globalCompositeOperation = 'destination-in'
        dctx.drawImage(silhouetteCv, 0, 0)
      }

      // Carve light cutouts OUT of the darkness mask (shape-matched + room-clipped!)
      dctx.globalCompositeOperation = 'destination-out'
      if (excludeDarkPoly && excludeDarkPoly.length >= 3) {
        fillPoly(dctx, excludeDarkPoly, 'rgba(0,0,0,1)')
      }
      if (tuning?.cutoutEnabled !== false) {
        for (const s of active) {
          if (s.cutAlpha <= 0.005) continue
          const cScale = s.cutScale ?? 1
          const cSoft = s.cutSoftness ?? 0.58
          const cShape = s.cutShape ?? s.shape
          withClipPoly(
            dctx,
            s.clipPoly,
            () => {
              if (cShape === 'quad' && s.quad) {
                const scaledQuad =
                  cScale === 1
                    ? s.quad
                    : s.quad.map(([px, py]) => [s.cx + (px - s.cx) * cScale, s.cy + (py - s.cy) * cScale] as Pt)
                const [a, b, c, d] = scaledQuad
                if (cSoft <= 0.08) {
                  fillPoly(dctx, scaledQuad, `rgba(0,0,0,${s.cutAlpha.toFixed(3)})`)
                } else {
                  const g = dctx.createLinearGradient(
                    (a[0] + b[0]) * 0.5,
                    (a[1] + b[1]) * 0.5,
                    (c[0] + d[0]) * 0.5,
                    (c[1] + d[1]) * 0.5,
                  )
                  g.addColorStop(0, `rgba(0,0,0,${s.cutAlpha.toFixed(3)})`)
                  g.addColorStop(Math.max(0.15, 0.92 - cSoft * 0.48), `rgba(0,0,0,${(s.cutAlpha * (0.45 + (1 - cSoft) * 0.5)).toFixed(3)})`)
                  g.addColorStop(1, 'rgba(0,0,0,0)')
                  fillPoly(dctx, scaledQuad, g)
                }
              } else if (cShape === 'square') {
                carveSquare(dctx, s.cx, s.cy, s.rx * 1.15 * cScale, s.ry * 1.15 * cScale, s.cutAlpha, cSoft)
              } else {
                carveRound(dctx, s.cx, s.cy, s.rx * 1.08 * cScale, s.ry * 1.08 * cScale, s.cutAlpha, cSoft)
              }
            },
            s.wallClip,
          )
        }
      }
      ctx.drawImage(darkCv, 0, 0)
    }
  }

  // 2) Foreground soft tint & stipple for any light whose layer === 'top'
  const k = mood === 'night' ? 1.0 : mood === 'golden' ? 0.72 : 0.36
  const moodDensity = baseDensity * (mood === 'day' ? 0.42 : mood === 'golden' ? 0.85 : 1.0)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (const s of active) {
    if (defaultLayerForSource(s) !== 'top' || s.tintAlpha <= 0.005) continue
    withClipPoly(
      ctx,
      s.clipPoly,
      () => {
        if (s.shape === 'quad' && s.quad) {
          const [a, b, c, d] = s.quad
          const g = ctx.createLinearGradient((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (c[0] + d[0]) * 0.5, (c[1] + d[1]) * 0.5)
          g.addColorStop(0, `rgba(${s.tintRgb[0]},${s.tintRgb[1]},${s.tintRgb[2]},${(s.tintAlpha * k * 0.7).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          fillPoly(ctx, s.quad, g)
        } else {
          softGlow(ctx, s.cx, s.cy, s.rx * 1.05, s.ry * 1.05, s.tintRgb, s.tintAlpha * k * 0.7)
        }
      },
      s.wallClip,
    )
  }
  ctx.restore()

  for (const s of active) {
    if (defaultLayerForSource(s) !== 'top') continue
    const d = moodDensity * s.dotScale
    if (d <= 0.005) continue
    withClipPoly(
      ctx,
      s.clipPoly,
      () => {
        if (s.shape === 'quad') drawQuadStipple(ctx, s, d * 0.72, tEff, animate, glitterAmt)
        else if (s.shape === 'square') drawSquareStipple(ctx, s, d, tEff, animate, glitterAmt)
        else drawRoundStipple(ctx, s, d, tEff, animate, glitterAmt)
      },
      s.wallClip,
    )
  }

  // 3) Subtle ray-of-light beam edges + slow calm dust motes + aquarium bubbles + rare '+' glints
  const edgeCol =
    mood === 'day' ? 'rgba(255,250,210,0.42)' : mood === 'golden' ? 'rgba(255,210,130,0.52)' : 'rgba(165,198,255,0.4)'

  for (const s of active) {
    if (s.kind === 'window' && s.edgeA && s.edgeB && s.edgeC && s.edgeD) {
      const a = s.edgeA
      const b = s.edgeB
      const c = s.edgeC
      const d = s.edgeD
      withClipPoly(
        ctx,
        s.clipPoly,
        () => {
          ctx.save()
          ctx.strokeStyle = edgeCol
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a[0], a[1])
          ctx.lineTo(d[0], d[1])
          ctx.moveTo(b[0], b[1])
          ctx.lineTo(c[0], c[1])
          ctx.stroke()
          ctx.restore()

          for (let i = 0; i < 4; i++) {
            const u = ((i * 0.27 + 0.14) % 0.8) + 0.1
            const prog = animate ? (i * 0.25 + tEff * (0.022 + (i % 2) * 0.008)) % 1 : 0.25 + i * 0.18
            const ax = a[0] + (b[0] - a[0]) * u
            const ay = a[1] + (b[1] - a[1]) * u
            const bx = d[0] + (c[0] - d[0]) * u
            const by = d[1] + (c[1] - d[1]) * u
            const sway = animate ? Math.sin(tEff * 0.45 + i * 2.1) * 2.4 : 0
            drawPlusGlint(
              ctx,
              Math.round(ax + (bx - ax) * prog + sway),
              Math.round(ay + (by - ay) * prog),
              s.innerHex,
              Math.sin(prog * Math.PI) * (mood === 'day' ? 0.58 : 0.82),
            )
          }
        },
        s.wallClip,
      )
    } else if (s.kind === 'aquarium') {
      for (let i = 0; i < 3; i++) {
        const prog = animate ? (i * 0.33 + tEff * 0.09) % 1 : 0.3 + i * 0.2
        const bx = Math.round(s.cx - 12 + i * 12 + (animate ? Math.sin(tEff * 0.8 + i) * 1.4 : 0))
        const by = Math.round(s.cy - 6 - prog * 16)
        ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.82
        ctx.fillStyle = '#c8fff5'
        ctx.fillRect(bx, by, 1, 1)
      }
      ctx.globalAlpha = 1
    } else if (s.kind === 'item' && animate && glitterAmt > 0.05) {
      const pulse = Math.sin(tEff * 0.9 + s.cx * 0.07)
      if (pulse > 0.78) {
        drawPlusGlint(ctx, Math.round(s.cx + 8), Math.round(s.cy - 12), '#ffffff', (pulse - 0.78) / 0.22)
      }
    }
  }
  ctx.globalAlpha = 1
}
