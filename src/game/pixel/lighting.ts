import type { Product } from '../catalog'
import { bayer, hexRgb, rgbHex, type Mood, type Pt } from './core'
import { itemArchetype } from './itemSprites'
import { itemFootprint, tileToScreen, WORLD_H, WORLD_W, type GridItem, type HomeType, type HousePlan } from './plans'

export type LightShape = 'quad' | 'square' | 'round' | 'poly'
export type LightFalloff = 'center' | 'top' | 'bottom' | 'left' | 'right'

export interface LightSource {
  id: string
  kind: 'window' | 'moonlight' | 'aquarium' | 'tv' | 'monitor' | 'stove' | 'ceiling' | 'item'
  shape: LightShape
  /** Center point in screen space (used by round/square cutouts, rotation pivot & stipple). */
  cx: number
  cy: number
  /** Cutout & stipple radii (horizontal / vertical for square & round). */
  rx: number
  ry: number
  /** Rotation angle in degrees (-180 to 180). */
  angle?: number
  /** Exact 4-corner polygon in screen space (used when shape === 'quad'). */
  quad?: [Pt, Pt, Pt, Pt]
  /** Freeform polygon vertices in screen space (used when shape === 'poly'). */
  points?: Pt[]
  /** Falloff direction (center = radial, edges = directional linear fade). */
  falloff?: LightFalloff
  /** Falloff exponent curve (default 1.0; higher = tighter bright core). */
  falloffPow?: number
  /** Show subtle ray-of-light beam edges & slow drifting dust motes. */
  showRays?: boolean
  /** Optional beam start/end edges (for subtle ray-of-light side lines & dust motes). */
  edgeA?: Pt
  edgeB?: Pt
  edgeC?: Pt
  edgeD?: Pt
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
  /** Optional cutout edge softness (0 = crisp edge, 1 = very soft fade; default 0.55). */
  cutSoftness?: number
  /** Optional independent cutout shape override (defaults to source shape). */
  cutShape?: LightShape
  /** Multiplier applied to base 45% Bayer dot density. */
  dotScale: number
  /** Natural lights (windows) remain active even when room lights are toggled OFF. */
  alwaysOn?: boolean
}

export interface LightSourceOverride {
  enabled?: boolean
  shape?: LightShape
  dx?: number
  dy?: number
  rx?: number
  ry?: number
  angle?: number
  points?: Pt[]
  falloff?: LightFalloff
  falloffPow?: number
  showRays?: boolean
  cutAlpha?: number
  cutScale?: number
  cutSoftness?: number
  cutShape?: LightShape
  tintAlpha?: number
  dotScale?: number
  innerHex?: string
  outerHex?: string
}

export interface CustomLightSpec {
  id: string
  label: string
  shape: LightShape
  cx: number
  cy: number
  rx: number
  ry: number
  angle?: number
  points?: Pt[]
  falloff?: LightFalloff
  falloffPow?: number
  showRays?: boolean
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
  darkColorNight?: string
  darkColorGolden?: string
  /** Global toggle to turn destination-out cutout carving ON/OFF for comparison. */
  cutoutEnabled?: boolean
  dotDensity: number
  animSpeed: number
  /** 0 = no white sparkle glints, 1 = frequent glints (default 0.28 matches sparse calm sparkle). */
  glitterAmt: number
  sources: Record<string, LightSourceOverride>
  custom: Record<HomeType, CustomLightSpec[]>
}

export const LIGHT_DOT_DENSITY = 0

export const DEFAULT_LIGHTING_TUNING: LightingTuning = {
  darkAlphaNight: 0.56,
  darkAlphaGolden: 0.26,
  darkColorNight: '#100b26',
  darkColorGolden: '#4e1e20',
  cutoutEnabled: true,
  dotDensity: LIGHT_DOT_DENSITY,
  animSpeed: 1.0,
  glitterAmt: 0.28,
  sources: {},
  custom: { house: [], apartment: [] },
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

export function rotatePt(p: Pt, cx: number, cy: number, deg: number): Pt {
  if (!deg) return [p[0], p[1]]
  const rad = (deg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const dx = p[0] - cx
  const dy = p[1] - cy
  return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos]
}

export function polyCentroid(pts: Pt[]): Pt {
  if (!pts.length) return [0, 0]
  let sx = 0
  let sy = 0
  for (const [x, y] of pts) {
    sx += x
    sy += y
  }
  return [sx / pts.length, sy / pts.length]
}

export function pointInPoly(px: number, py: number, pts: Pt[]): boolean {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]
    const [xj, yj] = pts[j]
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Converts any LightSource (quad, square, round, or poly) into editable world-space polygon vertices. */
export function sourceToPoly(s: LightSource): Pt[] {
  if (s.shape === 'poly' && s.points && s.points.length >= 3) {
    return s.points.map(([x, y]) => [Math.round(x), Math.round(y)])
  }
  if (s.shape === 'quad' && s.quad) {
    return s.quad.map(([x, y]) => [Math.round(x), Math.round(y)])
  }
  const ang = s.angle ?? 0
  if (s.shape === 'square') {
    const raw: Pt[] = [
      [s.cx - s.rx, s.cy - s.ry],
      [s.cx + s.rx, s.cy - s.ry],
      [s.cx + s.rx, s.cy + s.ry],
      [s.cx - s.rx, s.cy + s.ry],
    ]
    return raw.map(p => rotatePt(p, s.cx, s.cy, ang)).map(([x, y]) => [Math.round(x), Math.round(y)])
  }
  // Round → crisp 8-point octagon approximating the ellipse
  const pts: Pt[] = []
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2
    const p: Pt = [s.cx + Math.cos(t) * s.rx, s.cy + Math.sin(t) * s.ry]
    const r = rotatePt(p, s.cx, s.cy, ang)
    pts.push([Math.round(r[0]), Math.round(r[1])])
  }
  return pts
}

/** Applies LightingEditor overrides (position, rotation, freeform vertices, falloff, cutoff) & custom lights. */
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
    const angle = ov.angle ?? s.angle ?? 0
    const shape = ov.shape ?? s.shape
    const nextOuter = normHex(ov.outerHex, s.outerHex)
    const nextInner = normHex(ov.innerHex, s.innerHex)

    if (shape === 'poly' && ov.points && ov.points.length >= 3) {
      const shifted = ov.points.map(p => [p[0] + dx, p[1] + dy] as Pt)
      const [pcx, pcy] = polyCentroid(shifted)
      const rotated = angle ? shifted.map(p => rotatePt(p, pcx, pcy, angle)) : shifted
      out.push({
        ...s,
        shape: 'poly',
        cx: pcx,
        cy: pcy,
        rx: ov.rx ?? s.rx,
        ry: ov.ry ?? s.ry,
        angle,
        points: rotated,
        falloff: ov.falloff ?? s.falloff ?? 'center',
        falloffPow: ov.falloffPow ?? s.falloffPow ?? 1.0,
        showRays: ov.showRays ?? s.showRays,
        innerHex: nextInner,
        outerHex: nextOuter,
        tintRgb: ov.outerHex ? hexRgb(nextOuter) : s.tintRgb,
        tintAlpha: ov.tintAlpha ?? s.tintAlpha,
        cutAlpha: ov.cutAlpha ?? s.cutAlpha,
        cutScale: ov.cutScale ?? s.cutScale,
        cutSoftness: ov.cutSoftness ?? s.cutSoftness,
        cutShape: ov.cutShape ?? s.cutShape,
        dotScale: ov.dotScale ?? s.dotScale,
      })
      continue
    }

    const cx = s.cx + dx
    const cy = s.cy + dy
    const xformPt = (p?: Pt): Pt | undefined => {
      if (!p) return undefined
      const shifted: Pt = [p[0] + dx, p[1] + dy]
      return angle ? rotatePt(shifted, cx, cy, angle) : shifted
    }
    const quad = s.quad
      ? (s.quad.map(p => xformPt(p) as Pt) as [Pt, Pt, Pt, Pt])
      : undefined
    out.push({
      ...s,
      shape,
      cx,
      cy,
      rx: ov.rx ?? s.rx,
      ry: ov.ry ?? s.ry,
      angle,
      quad,
      falloff: ov.falloff ?? s.falloff,
      falloffPow: ov.falloffPow ?? s.falloffPow,
      showRays: ov.showRays ?? s.showRays,
      edgeA: xformPt(s.edgeA),
      edgeB: xformPt(s.edgeB),
      edgeC: xformPt(s.edgeC),
      edgeD: xformPt(s.edgeD),
      innerHex: nextInner,
      outerHex: nextOuter,
      tintRgb: ov.outerHex ? hexRgb(nextOuter) : s.tintRgb,
      tintAlpha: ov.tintAlpha ?? s.tintAlpha,
      cutAlpha: ov.cutAlpha ?? s.cutAlpha,
      cutScale: ov.cutScale ?? s.cutScale,
      cutSoftness: ov.cutSoftness ?? s.cutSoftness,
      cutShape: ov.cutShape ?? s.cutShape,
      dotScale: ov.dotScale ?? s.dotScale,
    })
  }
  for (const c of tuning.custom[homeType] ?? []) {
    const outer = normHex(c.outerHex, '#ffaa33')
    const inner = normHex(c.innerHex, '#fff9c4')
    const hw = Math.max(8, c.rx)
    const hh = Math.max(8, c.ry)
    const angle = c.angle ?? 0

    if (c.shape === 'poly' && c.points && c.points.length >= 3) {
      const [pcx, pcy] = polyCentroid(c.points)
      const rotated = angle ? c.points.map(p => rotatePt(p, pcx, pcy, angle)) : c.points
      out.push({
        id: c.id,
        kind: 'item',
        shape: 'poly',
        cx: pcx,
        cy: pcy,
        rx: hw,
        ry: hh,
        angle,
        points: rotated,
        falloff: c.falloff ?? 'center',
        falloffPow: c.falloffPow ?? 1.0,
        showRays: c.showRays,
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
      continue
    }

    const baseQuad: [Pt, Pt, Pt, Pt] | undefined =
      c.shape === 'quad'
        ? [
            [c.cx - hw, c.cy - hh],
            [c.cx + hw, c.cy - hh],
            [c.cx + hw, c.cy + hh],
            [c.cx - hw, c.cy + hh],
          ]
        : undefined
    const quad = baseQuad
      ? (baseQuad.map(p => (angle ? rotatePt(p, c.cx, c.cy, angle) : p)) as [Pt, Pt, Pt, Pt])
      : undefined
    out.push({
      id: c.id,
      kind: 'item',
      shape: c.shape,
      cx: c.cx,
      cy: c.cy,
      rx: hw,
      ry: hh,
      angle,
      quad,
      edgeA: quad?.[0],
      edgeB: quad?.[1],
      edgeC: quad?.[2],
      edgeD: quad?.[3],
      falloff: c.falloff,
      falloffPow: c.falloffPow,
      showRays: c.showRays,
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

/** Collects every natural & electric light emitter (doors removed) — original 9ae6020 values. */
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

  // 1. Natural window beams (always on regardless of room light switch!)
  const winIn = mood === 'day' ? '#fffef0' : mood === 'golden' ? '#ffefb0' : '#dbe8ff'
  const winOut = mood === 'day' ? '#ffe680' : mood === 'golden' ? '#ffae54' : '#7ba4f7'
  const winRgb: [number, number, number] =
    mood === 'day' ? [255, 248, 210] : mood === 'golden' ? [255, 172, 92] : [132, 172, 255]
  const winTint = mood === 'day' ? 0.2 : mood === 'golden' ? 0.22 : 0.14
  const winDot = mood === 'day' ? 0.42 : mood === 'golden' ? 0.72 : 0.7

  plan.windows.forEach((w, idx) => {
    if (w.wall === 'left' && w.gy0 !== undefined && w.gy1 !== undefined) {
      const a = tileToScreen(plan, 0, w.gy0, w.z1)
      const b = tileToScreen(plan, 0, w.gy1, w.z1)
      const c = tileToScreen(plan, 2.3, w.gy1 + 0.7, 0)
      const d = tileToScreen(plan, 2.1, w.gy0 + 0.45, 0)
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
        showRays: true,
        innerHex: winIn,
        outerHex: winOut,
        tintRgb: winRgb,
        tintAlpha: winTint,
        cutAlpha: mood === 'night' ? 0.78 : 0.65,
        dotScale: winDot,
        alwaysOn: true,
      })
    } else if (w.wall === 'back' && w.gx0 !== undefined && w.gx1 !== undefined) {
      const a = tileToScreen(plan, w.gx0, 0, w.z1)
      const b = tileToScreen(plan, w.gx1, 0, w.z1)
      const c = tileToScreen(plan, w.gx1 + 0.35, 2.1, 0)
      const d = tileToScreen(plan, w.gx0 + 0.15, 2.0, 0)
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
        showRays: true,
        innerHex: winIn,
        outerHex: winOut,
        tintRgb: winRgb,
        tintAlpha: winTint,
        cutAlpha: mood === 'night' ? 0.78 : 0.65,
        dotScale: winDot,
        alwaysOn: true,
      })
    }
  })

  // 1b. Nighttime moonlight over outdoor zones ('สนามหลังบ้าน' in House & 'ระเบียงห้อง' in Apartment)
  if (mood === 'night') {
    const zoneKey = homeType === 'house' ? 'patio' : 'outdoor'
    const zone = plan.rooms[zoneKey]
    if (zone && zone.poly.length >= 4) {
      const [p0, p1, p2, p3] = zone.poly
      const a = tileToScreen(plan, p0[0], p0[1], 0)
      const b = tileToScreen(plan, p1[0], p1[1], 0)
      const c = tileToScreen(plan, p2[0], p2[1], 0)
      const d = tileToScreen(plan, p3[0], p3[1], 0)
      out.push({
        id: homeType === 'house' ? 'moon_patio' : 'moon_balcony',
        kind: 'moonlight',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 84,
        ry: 46,
        quad: [a, b, c, d],
        edgeA: a,
        edgeB: b,
        edgeC: c,
        edgeD: d,
        showRays: false,
        innerHex: '#e6efff',
        outerHex: '#80a8ff',
        tintRgb: [148, 184, 255],
        tintAlpha: 0.24,
        cutAlpha: 0.88,
        dotScale: 0.65,
        alwaysOn: true,
      })
    }
  }

  // 2. Fixture light sources (Aquarium, TV, Desk monitor, Stove ember)
  for (const it of fixtures) {
    const fp = itemFootprint(it)
    const facing = it.facing ?? 'py'

    if (it.def === 'aquarium') {
      const a = tileToScreen(plan, it.gx + 0.25, it.gy + fp.d - 0.52, 26)
      const b = tileToScreen(plan, it.gx + fp.w - 0.25, it.gy + fp.d - 0.52, 26)
      const c = tileToScreen(plan, it.gx + fp.w + 0.15, it.gy + fp.d + 1.05, 0)
      const d = tileToScreen(plan, it.gx - 0.15, it.gy + fp.d + 1.05, 0)
      out.push({
        id: `fx_${it.id}`,
        kind: 'aquarium',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 68,
        ry: 38,
        quad: [a, b, c, d],
        innerHex: '#e0fff9',
        outerHex: '#24d9ba',
        tintRgb: [56, 242, 200],
        tintAlpha: 0.22,
        cutAlpha: 0.86,
        dotScale: 0.86,
      })
    } else if (it.def === 'tv') {
      const negX = facing === 'nx'
      // Baked alignment from user lighting-config.json for Apartment TV (fx_a_tv: dx +11, dy -12)
      const ox = it.id === 'a_tv' ? 11 : 0
      const oy = it.id === 'a_tv' ? -12 : 0
      const shift = (p: Pt): Pt => [p[0] + ox, p[1] + oy]
      const a = shift(tileToScreen(plan, it.gx + (negX ? 0.72 : 0.68), it.gy + 0.5, 22))
      const b = shift(tileToScreen(plan, it.gx + (negX ? 0.72 : 0.68), it.gy + fp.d - 0.5, 22))
      const outX = negX ? it.gx - 1.4 : it.gx + fp.w + 1.25
      const c = shift(tileToScreen(plan, outX, it.gy + fp.d - 0.2, 0))
      const d = shift(tileToScreen(plan, outX, it.gy + 0.2, 0))
      out.push({
        id: `fx_${it.id}`,
        kind: 'tv',
        shape: 'quad',
        cx: (a[0] + b[0] + c[0] + d[0]) * 0.25,
        cy: (a[1] + b[1] + c[1] + d[1]) * 0.25,
        rx: 64,
        ry: 36,
        quad: [a, b, c, d],
        innerHex: '#e0f7ff',
        outerHex: '#4dc8ff',
        tintRgb: [108, 224, 255],
        tintAlpha: 0.2,
        cutAlpha: 0.82,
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
        innerHex: '#e0f7ff',
        outerHex: '#4dc8ff',
        tintRgb: [108, 224, 255],
        tintAlpha: 0.18,
        cutAlpha: 0.82,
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
        innerHex: '#ffe599',
        outerHex: '#ff7733',
        tintRgb: [255, 139, 77],
        tintAlpha: 0.2,
        cutAlpha: 0.78,
        dotScale: 0.82,
      })
    }
  }

  // 3. Cozy warm ceiling pools
  const ceilings: [string, number, number, number, number][] =
    homeType === 'house'
      ? [
          ['ceil_living', 4.5, 6.8, 128, 72],
          ['ceil_dining', 5.8, 2.8, 92, 54],
          ['ceil_kitchen', 1.8, 2.4, 78, 46],
          ['ceil_bed', 12.2, 9.6, 112, 64],
          ['ceil_bath', 13.0, 5.4, 72, 42],
        ]
      : [
          ['ceil_living', 4.2, 6.6, 118, 66],
          ['ceil_kitchen', 2.4, 10.6, 86, 50],
          ['ceil_bed', 2.6, 2.0, 96, 54],
          ['ceil_bath', 1.8, 13.8, 68, 40],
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
      innerHex: '#fff2c2',
      outerHex: '#ffbe66',
      tintRgb: [255, 222, 150],
      tintAlpha: 0.18,
      cutAlpha: 0.62,
      dotScale: 0.36,
    })
  }

  // 4. Player-placed buyable lights, lamps, candles/diffusers & speaker LEDs!
  for (const [spotId, prodId] of Object.entries(placed)) {
    const prod = index[prodId]
    if (!prod) continue
    const coord = resolveSpot(spotId)
    if (!coord) continue
    const [cx, cy] = tileToScreen(plan, coord.gx, coord.gy, coord.z + 8)
    const userHex = itemColors?.[spotId]
    const baseHex = normHex(userHex || prod.tone, '#ffc845')

    if (prod.cat === 'lamp') {
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'square',
        cx,
        cy,
        rx: 52,
        ry: 38,
        innerHex: '#fff9c4',
        outerHex: userHex ? brighten(baseHex, 0.15) : '#ffaa33',
        tintRgb: [255, 211, 122],
        tintAlpha: 0.3,
        cutAlpha: 0.98,
        cutSoftness: 0.65,
        dotScale: 1.05,
      })
    } else if (prod.cat === 'lights') {
      const litHex = userHex ? baseHex : '#ffc845'
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'round',
        cx,
        cy,
        rx: 44,
        ry: 32,
        innerHex: brighten(litHex, 0.65),
        outerHex: litHex,
        tintRgb: hexRgb(litHex),
        tintAlpha: 0.24,
        cutAlpha: 0.9,
        cutSoftness: 0.62,
        dotScale: 0.95,
      })
      // Companion shaped cutout polygons matching each room's full string-light garland / pergola / balcony railing!
      const spotZone =
        spotId === 'custom_14'
          ? homeType === 'house'
            ? 'patio'
            : 'outdoor'
          : spotId === 'custom_16'
            ? 'bedroom'
            : 'living'
      const zonePolys: [number, number, number][][] =
        homeType === 'house'
          ? spotZone === 'living'
            ? [
                [
                  [0, 5.0, 62],
                  [0, 11.0, 62],
                  [2.6, 11.0, 0],
                  [2.6, 5.0, 0],
                ],
                [
                  [4.0, 0, 62],
                  [9.0, 0, 62],
                  [9.0, 2.4, 0],
                  [4.0, 2.4, 0],
                ],
              ]
            : spotZone === 'bedroom'
              ? [
                  [
                    [9.0, 7.0, 24],
                    [15.0, 7.0, 24],
                    [15.0, 9.2, 0],
                    [9.0, 9.2, 0],
                  ],
                  [
                    [15.0, 7.0, 24],
                    [15.0, 13.0, 24],
                    [12.8, 13.0, 0],
                    [12.8, 7.0, 0],
                  ],
                ]
              : spotZone === 'patio'
                ? [
                    [
                      [11.0, 0.0, 6],
                      [15.0, 0.0, 6],
                      [15.0, 4.0, 6],
                      [11.0, 4.0, 6],
                    ],
                  ]
                : []
          : spotZone === 'living'
            ? [
                [
                  [0, 4.0, 62],
                  [0, 9.0, 62],
                  [2.4, 9.0, 0],
                  [2.4, 4.0, 0],
                ],
              ]
            : spotZone === 'bedroom'
              ? [
                  [
                    [0, 0, 62],
                    [0, 4.0, 62],
                    [2.0, 4.0, 0],
                    [2.0, 0, 0],
                  ],
                  [
                    [0, 0, 62],
                    [5.0, 0, 62],
                    [5.0, 2.0, 0],
                    [0, 2.0, 0],
                  ],
                ]
              : spotZone === 'outdoor'
                ? [
                    [
                      [5.0, 0.0, 8],
                      [8.0, 0.0, 8],
                      [8.0, 4.0, 8],
                      [5.0, 4.0, 8],
                    ],
                  ]
                : []

      zonePolys.forEach((rawPoly, idx) => {
        const points = rawPoly.map(([gx, gy, gz]) => tileToScreen(plan, gx, gy, gz))
        const center = polyCentroid(points)
        const isDeck = spotZone === 'patio' || (homeType === 'apartment' && spotZone === 'outdoor')
        out.push({
          id: `lights_zone_${spotId}_${idx}`,
          kind: 'item',
          shape: 'poly',
          cx: center[0],
          cy: center[1],
          rx: 56,
          ry: 34,
          points,
          innerHex: brighten(litHex, 0.6),
          outerHex: litHex,
          tintRgb: hexRgb(litHex),
          tintAlpha: isDeck ? 0.22 : 0.19,
          cutAlpha: isDeck ? 0.9 : 0.82,
          cutSoftness: 0.65,
          showRays: false,
          dotScale: 0.65,
        })
      })
    } else if (prod.cat === 'art' && itemArchetype(prod) === 'art_large') {
      // Warm brass gallery picture-light wash over large statement wall art
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'square',
        cx,
        cy: cy + 2,
        rx: 34,
        ry: 24,
        innerHex: '#fff5c4',
        outerHex: '#ffbe55',
        tintRgb: [255, 224, 150],
        tintAlpha: 0.24,
        cutAlpha: 0.88,
        cutSoftness: 0.6,
        dotScale: 0.6,
      })
    } else if (prod.cat === 'scent') {
      out.push({
        id: `item_${spotId}`,
        kind: 'item',
        shape: 'round',
        cx,
        cy,
        rx: 26,
        ry: 20,
        innerHex: '#fff3c4',
        outerHex: '#ff9e55',
        tintRgb: [255, 190, 120],
        tintAlpha: 0.22,
        cutAlpha: 0.8,
        cutSoftness: 0.62,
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
        rx: 22,
        ry: 16,
        innerHex: brighten(led, 0.65),
        outerHex: led,
        tintRgb: hexRgb(led),
        tintAlpha: 0.2,
        cutAlpha: 0.74,
        cutSoftness: 0.6,
        dotScale: 0.82,
      })
    }
  }

  return out
}

function fillPoly(ctx: CanvasRenderingContext2D, pts: Pt[], fill: string | CanvasGradient) {
  if (pts.length < 3) return
  ctx.beginPath()
  pts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function polyBounds(pts: Pt[]): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  for (const [x, y] of pts) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  return { minX, maxX, minY, maxY }
}

function carveRound(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number,
  softness = 0.55,
  angleDeg = 0,
) {
  const s = Math.max(0.02, Math.min(1, softness))
  ctx.save()
  ctx.translate(cx, cy)
  if (angleDeg) ctx.rotate((angleDeg * Math.PI) / 180)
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

function carveSquare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number,
  softness = 0.55,
  angleDeg = 0,
) {
  const s = Math.max(0, Math.min(1, softness))
  ctx.save()
  ctx.translate(cx, cy)
  if (angleDeg) ctx.rotate((angleDeg * Math.PI) / 180)
  if (s <= 0.08) {
    ctx.fillStyle = `rgba(0,0,0,${alpha.toFixed(3)})`
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2)
    ctx.restore()
    return
  }
  const layers = Math.max(2, Math.round(2 + s * 6))
  for (let i = 0; i < layers; i++) {
    const t = 1 - (i / layers) * s
    const a = (alpha / layers) * (0.65 + (i / layers) * 0.7)
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, a).toFixed(3)})`
    ctx.fillRect(-rx * t, -ry * t, rx * 2 * t, ry * 2 * t)
  }
  ctx.restore()
}

function carvePoly(ctx: CanvasRenderingContext2D, pts: Pt[], alpha: number, scale = 1, softness = 0.55) {
  if (pts.length < 3) return
  const [cx, cy] = polyCentroid(pts)
  const s = Math.max(0, Math.min(1, softness))
  const scalePts = (k: number): Pt[] => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k])
  if (s <= 0.08) {
    fillPoly(ctx, scalePts(scale), `rgba(0,0,0,${alpha.toFixed(3)})`)
    return
  }
  const layers = Math.max(2, Math.round(2 + s * 5))
  for (let i = 0; i < layers; i++) {
    const t = scale * (1 - (i / layers) * s)
    const a = (alpha / layers) * (0.65 + (i / layers) * 0.7)
    fillPoly(ctx, scalePts(t), `rgba(0,0,0,${Math.min(1, a).toFixed(3)})`)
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
  angleDeg = 0,
) {
  ctx.save()
  ctx.translate(cx, cy)
  if (angleDeg) ctx.rotate((angleDeg * Math.PI) / 180)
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

function fillPolyGlow(ctx: CanvasRenderingContext2D, s: LightSource, pts: Pt[], alpha: number) {
  if (pts.length < 3) return
  const b = polyBounds(pts)
  const falloff = s.falloff ?? 'center'
  const c0 = `rgba(${s.tintRgb[0]},${s.tintRgb[1]},${s.tintRgb[2]},${alpha.toFixed(3)})`
  if (falloff === 'center') {
    const rad = Math.max(12, Math.hypot(b.maxX - b.minX, b.maxY - b.minY) * 0.55)
    const g = ctx.createRadialGradient(s.cx, s.cy, 2, s.cx, s.cy, rad)
    g.addColorStop(0, c0)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    fillPoly(ctx, pts, g)
    return
  }
  const g =
    falloff === 'top'
      ? ctx.createLinearGradient(0, b.minY, 0, b.maxY)
      : falloff === 'bottom'
        ? ctx.createLinearGradient(0, b.maxY, 0, b.minY)
        : falloff === 'left'
          ? ctx.createLinearGradient(b.minX, 0, b.maxX, 0)
          : ctx.createLinearGradient(b.maxX, 0, b.minX, 0)
  g.addColorStop(0, c0)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  fillPoly(ctx, pts, g)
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
  const angle = s.angle ?? 0
  const pow = s.falloffPow ?? 1.0
  const rad = (-angle * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const span = Math.ceil(Math.hypot(s.rx, s.ry))
  const minX = Math.max(0, Math.floor(s.cx - span))
  const maxX = Math.min(WORLD_W - 1, Math.ceil(s.cx + span))
  const minY = Math.max(0, Math.floor(s.cy - span))
  const maxY = Math.min(WORLD_H - 1, Math.ceil(s.cy + span))

  for (let py = minY; py <= maxY; py++) {
    const dy = py - s.cy
    for (let px = minX; px <= maxX; px++) {
      const dx = px - s.cx
      const lx = angle ? dx * cos - dy * sin : dx
      const ly = angle ? dx * sin + dy * cos : dy
      const dist = Math.hypot(lx / Math.max(1, s.rx), ly / Math.max(1, s.ry))
      if (dist > 1) continue
      const f = Math.pow(1 - dist, pow)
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
  const angle = s.angle ?? 0
  const pow = s.falloffPow ?? 1.0
  const rad = (-angle * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const span = Math.ceil(Math.hypot(s.rx, s.ry))
  const minX = Math.max(0, Math.floor(s.cx - span))
  const maxX = Math.min(WORLD_W - 1, Math.ceil(s.cx + span))
  const minY = Math.max(0, Math.floor(s.cy - span))
  const maxY = Math.min(WORLD_H - 1, Math.ceil(s.cy + span))

  for (let py = minY; py <= maxY; py++) {
    const dy = py - s.cy
    for (let px = minX; px <= maxX; px++) {
      const dx = px - s.cx
      const lx = angle ? dx * cos - dy * sin : dx
      const ly = angle ? dx * sin + dy * cos : dy
      const dBox = Math.max(Math.abs(lx) / Math.max(1, s.rx), Math.abs(ly) / Math.max(1, s.ry))
      if (dBox > 1) continue
      const f = Math.pow(1 - dBox, pow)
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
  const pow = s.falloffPow ?? 1.0
  const { minX: rMinX, maxX: rMaxX, minY: rMinY, maxY: rMaxY } = polyBounds(s.quad)
  const minX = Math.max(0, Math.floor(rMinX))
  const maxX = Math.min(WORLD_W - 1, Math.ceil(rMaxX))
  const minY = Math.max(0, Math.floor(rMinY))
  const maxY = Math.min(WORLD_H - 1, Math.ceil(rMaxY))
  const mx0 = (a[0] + b[0]) * 0.5
  const my0 = (a[1] + b[1]) * 0.5
  const mx1 = (c[0] + d[0]) * 0.5
  const my1 = (c[1] + d[1]) * 0.5
  const vx = mx1 - mx0
  const vy = my1 - my0
  const denom = vx * vx + vy * vy || 1

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pointInPoly(x, y, s.quad)) continue
      const prog = Math.max(0, Math.min(1, ((x - mx0) * vx + (y - my0) * vy) / denom))
      const f = Math.pow(1 - prog * 0.86, pow) * airDensity
      if (f <= bayer(x, y)) continue
      drawStippleDot(ctx, x, y, s.innerHex, s.outerHex, prog < 0.35, 0.62 * (1 - prog * 0.52), timeSec, animate, glitterAmt)
    }
  }
  ctx.globalAlpha = 1
}

function drawPolyStipple(
  ctx: CanvasRenderingContext2D,
  s: LightSource,
  airDensity: number,
  timeSec: number,
  animate: boolean,
  glitterAmt = 0.28,
) {
  const pts = s.points
  if (!pts || pts.length < 3) return
  const pow = s.falloffPow ?? 1.0
  const falloff = s.falloff ?? 'center'
  const b = polyBounds(pts)
  const minX = Math.max(0, Math.floor(b.minX))
  const maxX = Math.min(WORLD_W - 1, Math.ceil(b.maxX))
  const minY = Math.max(0, Math.floor(b.minY))
  const maxY = Math.min(WORLD_H - 1, Math.ceil(b.maxY))
  const bw = Math.max(1, b.maxX - b.minX)
  const bh = Math.max(1, b.maxY - b.minY)
  const maxR = Math.max(1, Math.hypot(bw, bh) * 0.52)

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pointInPoly(x, y, pts)) continue
      let prog: number
      if (falloff === 'center') prog = Math.min(1, Math.hypot(x - s.cx, y - s.cy) / maxR)
      else if (falloff === 'top') prog = (y - b.minY) / bh
      else if (falloff === 'bottom') prog = (b.maxY - y) / bh
      else if (falloff === 'left') prog = (x - b.minX) / bw
      else prog = (b.maxX - x) / bw
      const f = Math.pow(Math.max(0, 1 - prog * 0.9), pow) * airDensity
      if (f <= bayer(x, y)) continue
      drawStippleDot(ctx, x, y, s.innerHex, s.outerHex, prog < 0.38, 0.72 * (1 - prog * 0.5), timeSec, animate, glitterAmt)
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
 * Single-layer lighting renderer (doors removed, rotation + freeform polygon + cutoff controls!):
 * destination-out carved darkness + soft screen bounce + 1px fine shaped stipple (45% density) + calm glitter.
 */
export function renderLightingFrame(
  ctx: CanvasRenderingContext2D,
  darkCv: HTMLCanvasElement,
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

  // 1) Carved darkness mask (destination-out!) — removes dark film inside light pools!
  const nightA = tuning?.darkAlphaNight ?? 0.56
  const goldenA = tuning?.darkAlphaGolden ?? 0.26
  const [nr, ng, nb] = hexRgb(normHex(tuning?.darkColorNight, '#100b26'))
  const [gr, gg, gb] = hexRgb(normHex(tuning?.darkColorGolden, '#4e1e20'))
  const maskTint =
    mood === 'night' && nightA > 0.005
      ? `rgba(${nr}, ${ng}, ${nb}, ${nightA.toFixed(3)})`
      : mood === 'golden' && goldenA > 0.005
        ? `rgba(${gr}, ${gg}, ${gb}, ${goldenA.toFixed(3)})`
        : null

  if (maskTint) {
    const dctx = darkCv.getContext('2d')
    if (dctx) {
      dctx.globalCompositeOperation = 'source-over'
      dctx.clearRect(0, 0, WORLD_W, WORLD_H)
      dctx.fillStyle = maskTint
      dctx.fillRect(0, 0, WORLD_W, WORLD_H)

      dctx.globalCompositeOperation = 'destination-out'
      if (excludeDarkPoly && excludeDarkPoly.length >= 3) {
        fillPoly(dctx, excludeDarkPoly, 'rgba(0,0,0,1)')
      }
      if (tuning?.cutoutEnabled !== false) {
        for (const s of active) {
          if (s.cutAlpha <= 0.005) continue
          const cScale = s.cutScale ?? 1
          const cSoft = s.cutSoftness ?? 0.55
          const cShape = s.cutShape ?? s.shape
          const ang = s.angle ?? 0
          if (cShape === 'poly' && s.points && s.points.length >= 3) {
            carvePoly(dctx, s.points, s.cutAlpha, cScale, cSoft)
          } else if (cShape === 'quad' && s.quad) {
            const scaledQuad = (
              cScale === 1
                ? s.quad
                : s.quad.map(([px, py]) => [s.cx + (px - s.cx) * cScale, s.cy + (py - s.cy) * cScale] as Pt)
            ) as [Pt, Pt, Pt, Pt]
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
            carveSquare(dctx, s.cx, s.cy, s.rx * 1.45 * cScale, s.ry * 1.45 * cScale, s.cutAlpha, cSoft, ang)
          } else if (s.shape === 'poly' && s.points && s.points.length >= 3 && !s.cutShape) {
            carvePoly(dctx, s.points, s.cutAlpha, cScale, cSoft)
          } else {
            carveRound(dctx, s.cx, s.cy, s.rx * 1.45 * cScale, s.ry * 1.45 * cScale, s.cutAlpha, cSoft, ang)
          }
        }
      }
      ctx.drawImage(darkCv, 0, 0)
    }
  }

  // 2) Subtle soft floor warmth underneath stipple dots (screen blend)
  const k = mood === 'night' ? 1.0 : mood === 'golden' ? 0.7 : 0.34
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (const s of active) {
    if (s.tintAlpha <= 0.005) continue
    if (s.shape === 'poly' && s.points && s.points.length >= 3) {
      fillPolyGlow(ctx, s, s.points, s.tintAlpha * k)
    } else if (s.shape === 'quad' && s.quad) {
      const [a, b, c, d] = s.quad
      const g = ctx.createLinearGradient((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (c[0] + d[0]) * 0.5, (c[1] + d[1]) * 0.5)
      g.addColorStop(0, `rgba(${s.tintRgb[0]},${s.tintRgb[1]},${s.tintRgb[2]},${(s.tintAlpha * k).toFixed(3)})`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      fillPoly(ctx, s.quad, g)
    } else {
      softGlow(ctx, s.cx, s.cy, s.rx * 1.25, s.ry * 1.25, s.tintRgb, s.tintAlpha * k, s.angle ?? 0)
    }
  }
  ctx.restore()

  // 3) 1px fine shaped Bayer 4x4 stipple at 45% dot density with calm glitter
  const moodDensity = baseDensity * (mood === 'day' ? 0.42 : mood === 'golden' ? 0.85 : 1.0)
  for (const s of active) {
    if (s.kind === 'ceiling' && s.shape !== 'poly') continue
    const d = moodDensity * s.dotScale
    if (d <= 0.005) continue
    if (s.shape === 'poly') drawPolyStipple(ctx, s, d, tEff, animate, glitterAmt)
    else if (s.shape === 'quad') drawQuadStipple(ctx, s, d, tEff, animate, glitterAmt)
    else if (s.shape === 'square') drawSquareStipple(ctx, s, d, tEff, animate, glitterAmt)
    else drawRoundStipple(ctx, s, d, tEff, animate, glitterAmt)
  }

  // 4) Optional ray-of-light beam edges + calm slow dust motes + aquarium bubbles + rare '+' glints
  const edgeCol =
    mood === 'day' ? 'rgba(255,250,210,0.48)' : mood === 'golden' ? 'rgba(255,210,130,0.58)' : 'rgba(165,198,255,0.44)'

  for (const s of active) {
    const showBeamRays = s.showRays ?? s.kind === 'window'
    const ra = s.edgeA ?? s.quad?.[0] ?? (s.shape === 'poly' ? s.points?.[0] : undefined)
    const rb = s.edgeB ?? s.quad?.[1] ?? (s.shape === 'poly' ? s.points?.[1] : undefined)
    const rc = s.edgeC ?? s.quad?.[2] ?? (s.shape === 'poly' ? s.points?.[2] : undefined)
    const rd = s.edgeD ?? s.quad?.[3] ?? (s.shape === 'poly' ? s.points?.[3] : undefined)

    if (showBeamRays && ra && rb && rc && rd) {
      ctx.save()
      ctx.strokeStyle = edgeCol
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(ra[0], ra[1])
      ctx.lineTo(rd[0], rd[1])
      ctx.moveTo(rb[0], rb[1])
      ctx.lineTo(rc[0], rc[1])
      ctx.stroke()
      ctx.restore()

      for (let i = 0; i < 4; i++) {
        const u = ((i * 0.27 + 0.14) % 0.8) + 0.1
        const prog = animate ? (i * 0.25 + tEff * (0.022 + (i % 2) * 0.008)) % 1 : 0.25 + i * 0.18
        const ax = ra[0] + (rb[0] - ra[0]) * u
        const ay = ra[1] + (rb[1] - ra[1]) * u
        const bx = rd[0] + (rc[0] - rd[0]) * u
        const by = rd[1] + (rc[1] - rd[1]) * u
        const sway = animate ? Math.sin(tEff * 0.45 + i * 2.1) * 2.4 : 0
        drawPlusGlint(ctx, Math.round(ax + (bx - ax) * prog + sway), Math.round(ay + (by - ay) * prog), s.innerHex, Math.sin(prog * Math.PI) * (mood === 'day' ? 0.6 : 0.85))
      }
    } else if (s.kind === 'moonlight') {
      // Gentle calm silver moonlight sparkles floating softly over the backyard lawn / balcony
      for (let i = 0; i < 3; i++) {
        const prog = animate ? (i * 0.31 + tEff * 0.045) % 1 : 0.25 + i * 0.22
        const mx = Math.round(s.cx + (i - 1) * 34 + (animate ? Math.sin(tEff * 0.4 + i * 1.9) * 5 : 0))
        const my = Math.round(s.cy + 6 - prog * 18)
        drawPlusGlint(ctx, mx, my, '#e6efff', Math.sin(prog * Math.PI) * 0.62)
      }
      ctx.globalAlpha = 1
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
