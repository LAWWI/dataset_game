import type { Product } from '../catalog'
import { INK_D, INK_IN, createPxCore, hexRgb, rgbHex, type Mood, type PxCore, type PxSprite } from './core'
import { buildItemSprite, itemArchetype, type WallSide } from './itemSprites'
import { WORLD_H, WORLD_W, tileToScreen, type HomeType, type HousePlan, type SpotCoord } from './plans'

function normHex(h: string | undefined, fallback: string): string {
  if (!h) return fallback
  const s = h.trim()
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(s)) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase()
  return fallback
}

function shift(hex: string, amt: number): string {
  const [r, g, b] = hexRgb(normHex(hex, '#ffc845'))
  if (amt >= 0) return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
  const f = 1 + amt
  return rgbHex(r * f, g * f, b * f)
}

function makeRamp(base: string, mood: Mood): { top: [string, string]; mid: [string, string]; dark: [string, string] } {
  const mShift = mood === 'night' ? -0.2 : mood === 'golden' ? 0.04 : 0
  const b = shift(base, mShift)
  return {
    top: [shift(b, 0.34), shift(b, 0.14)],
    mid: [b, shift(b, -0.18)],
    dark: [shift(b, -0.28), shift(b, -0.46)],
  }
}

/** Stamps a small sprite centered at (cx, cy) onto the full-scene pixel canvas (skipping transparent pixels). */
function blitCentered(dst: PxCore, spr: PxSprite, cx: number, cy: number) {
  const ox = Math.round(cx - spr.w / 2)
  const oy = Math.round(cy - spr.h / 2)
  for (let y = 0; y < spr.h; y++) {
    const ty = oy + y
    if (ty < 0 || ty >= dst.h) continue
    for (let x = 0; x < spr.w; x++) {
      const tx = ox + x
      if (tx < 0 || tx >= dst.w) continue
      const c = spr.buf[y * spr.w + x]
      if (c) dst.set(tx, ty, c)
    }
  }
}

/** Stamps a sprite with its bottom center anchored solidly at (cx, bottomY). */
function blitBottom(dst: PxCore, spr: PxSprite, cx: number, bottomY: number) {
  const ox = Math.round(cx - spr.w / 2)
  const oy = Math.round(bottomY - spr.h + 2)
  for (let y = 0; y < spr.h; y++) {
    const ty = oy + y
    if (ty < 0 || ty >= dst.h) continue
    for (let x = 0; x < spr.w; x++) {
      const tx = ox + x
      if (tx < 0 || tx >= dst.w) continue
      const c = spr.buf[y * spr.w + x]
      if (c) dst.set(tx, ty, c)
    }
  }
}

/** World-space isometric box helper anchored directly to the room's exact tile grid (`tileToScreen`). */
function worldIsoBox(
  px: PxCore,
  plan: HousePlan,
  gx: number,
  gy: number,
  z: number,
  w: number,
  d: number,
  h: number,
  left: readonly string[],
  right: readonly string[],
  top: readonly string[],
  outline?: string,
  topHi?: string,
) {
  const I = (u: number, v: number, zz = 0) => tileToScreen(plan, gx + u, gy + v, z + zz)
  px.isoBoxD(I, 0, 0, w, d, h, left, right, top, outline, topHi)
}

/** Draws a flat isometric quad ribbon (e.g. room-scale woven rug) using screen-projected tile coordinates. */
function isoRect(
  px: PxCore,
  plan: HousePlan,
  cx: number,
  cy: number,
  w: number,
  d: number,
  z: number,
  ramp: readonly string[],
  outline?: string,
) {
  const x0 = cx - w / 2
  const y0 = cy - d / 2
  const pts: [number, number][] = [
    tileToScreen(plan, x0, y0, z),
    tileToScreen(plan, x0 + w, y0, z),
    tileToScreen(plan, x0 + w, y0 + d, z),
    tileToScreen(plan, x0, y0 + d, z),
  ]
  px.polyRamp(pts, ramp, 'diag')
  if (outline) px.strokePoly(pts, outline)
  return pts
}

interface SwagSpec {
  a: [number, number, number]
  b: [number, number, number]
  sag: number
  bulbs: number
}

interface PostSpec {
  gx: number
  gy: number
  h: number
}

const ROOM_LIGHTS_LAYOUT: Record<HomeType, Record<string, { posts?: PostSpec[]; swags: SwagSpec[] }>> = {
  house: {
    living: {
      swags: [
        { a: [0.18, 5.15, 58], b: [0.18, 8.0, 58], sag: 8, bulbs: 5 },
        { a: [0.18, 8.0, 58], b: [0.18, 10.85, 58], sag: 8, bulbs: 5 },
        { a: [4.15, 0.18, 58], b: [6.5, 0.18, 58], sag: 7, bulbs: 4 },
        { a: [6.5, 0.18, 58], b: [8.85, 0.18, 58], sag: 7, bulbs: 4 },
      ],
    },
    bedroom: {
      swags: [
        { a: [9.15, 7.12, 19], b: [12.0, 7.12, 19], sag: 5, bulbs: 5 },
        { a: [12.0, 7.12, 19], b: [14.85, 7.12, 19], sag: 5, bulbs: 5 },
        { a: [14.85, 7.12, 19], b: [14.85, 10.0, 19], sag: 5, bulbs: 5 },
        { a: [14.85, 10.0, 19], b: [14.85, 12.82, 19], sag: 5, bulbs: 5 },
      ],
    },
    patio: {
      posts: [
        { gx: 11.2, gy: 0.2, h: 46 },
        { gx: 14.8, gy: 0.2, h: 46 },
        { gx: 14.8, gy: 3.8, h: 46 },
        { gx: 11.2, gy: 3.8, h: 46 },
      ],
      swags: [
        { a: [11.2, 0.2, 45], b: [14.8, 0.2, 45], sag: 6, bulbs: 6 },
        { a: [14.8, 0.2, 45], b: [14.8, 3.8, 45], sag: 6, bulbs: 6 },
        { a: [11.2, 3.8, 45], b: [14.8, 3.8, 45], sag: 6, bulbs: 5 },
        { a: [11.2, 0.2, 45], b: [11.2, 3.8, 45], sag: 6, bulbs: 5 },
        { a: [14.8, 0.2, 45], b: [11.2, 3.8, 45], sag: 11, bulbs: 7 },
      ],
    },
  },
  apartment: {
    living: {
      swags: [
        { a: [0.18, 4.15, 58], b: [0.18, 6.5, 58], sag: 7, bulbs: 4 },
        { a: [0.18, 6.5, 58], b: [0.18, 8.85, 58], sag: 7, bulbs: 4 },
      ],
    },
    bedroom: {
      swags: [
        { a: [0.18, 3.85, 58], b: [0.18, 0.18, 58], sag: 8, bulbs: 6 },
        { a: [0.18, 0.18, 58], b: [2.5, 0.18, 58], sag: 7, bulbs: 4 },
        { a: [2.5, 0.18, 58], b: [4.85, 0.18, 58], sag: 7, bulbs: 4 },
      ],
    },
    outdoor: {
      swags: [
        { a: [5.1, 0.1, 19], b: [7.9, 0.1, 19], sag: 5, bulbs: 5 },
        { a: [7.9, 0.1, 19], b: [7.9, 3.9, 19], sag: 5, bulbs: 6 },
      ],
    },
  },
}

/** Whether this zone supports a room-spanning string-light upgrade sprite. */
export function hasRoomLightsLayout(homeType: HomeType, zone: string): boolean {
  return Boolean(ROOM_LIGHTS_LAYOUT[homeType][zone])
}

/** Draws a full room-spanning Style B string-light upgrade (draped along walls or backyard pergola posts). */
export function buildRoomLightsSprite(
  plan: HousePlan,
  homeType: HomeType,
  zone: string,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
): PxSprite | null {
  const layout = ROOM_LIGHTS_LAYOUT[homeType][zone]
  if (!layout) return null
  const px = createPxCore(WORLD_W, WORLD_H)
  drawLightsUpgradeToPx(px, plan, homeType, zone, product, mood, lightsOn, colorOverride)
  return px.capture()
}

function drawLightsUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  zone: string,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const layout = ROOM_LIGHTS_LAYOUT[homeType][zone]
  if (!layout) return

  const rawTone = normHex(colorOverride || product.tone, '#ffc845')
  const lit = lightsOn
  const bulbCore = lit ? shift(rawTone, 0.72) : shift(rawTone, mood === 'night' ? -0.35 : -0.1)
  const bulbEdge = lit ? shift(rawTone, 0.1) : shift(rawTone, mood === 'night' ? -0.52 : -0.25)
  const glowOuter = lit ? rawTone : '#6e6478'

  if (layout.posts) {
    for (const post of layout.posts) {
      const [bx, by] = tileToScreen(plan, post.gx, post.gy, 0)
      const [, ty] = tileToScreen(plan, post.gx, post.gy, post.h)
      px.rect(bx - 2, ty, 4, Math.max(1, by - ty), ['#7d5538', '#4f3321'], INK_D)
      px.line(bx - 1, ty, bx - 1, by - 1, '#a87752')
      px.rect(bx - 3, ty - 2, 6, 3, ['#9e704c', '#5e3d28'], INK_D)
    }
  }

  for (const sw of layout.swags) {
    const [ax, ay] = tileToScreen(plan, sw.a[0], sw.a[1], sw.a[2])
    const [bx, by] = tileToScreen(plan, sw.b[0], sw.b[1], sw.b[2])
    const segs = 18
    let prevX = ax
    let prevY = ay
    for (let i = 1; i <= segs; i++) {
      const t = i / segs
      const cx = ax + (bx - ax) * t
      const cy = ay + (by - ay) * t + Math.sin(t * Math.PI) * sw.sag
      px.line(prevX, prevY, cx, cy, INK_IN)
      prevX = cx
      prevY = cy
    }
    for (let b = 0; b < sw.bulbs; b++) {
      const t = (b + 0.5) / sw.bulbs
      const cx = Math.round(ax + (bx - ax) * t)
      const cy = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * sw.sag)
      px.rect(cx - 1, cy, 2, 2, '#4a3a36')
      px.discD(cx, cy + 3, 2.2, 2.4, [bulbCore, bulbEdge], INK_D)
      if (lit) {
        px.set(cx - 1, cy + 2, '#fffdf5')
        const glowR = mood === 'night' ? 9 : mood === 'golden' ? 7 : 4
        const air = mood === 'night' ? 0.24 : mood === 'golden' ? 0.16 : 0.08
        px.ditherGlow(cx, cy + 3, glowR, bulbCore, glowOuter, air)
      }
    }
  }
}

/**
 * Bespoke TV-integrated speakers aligned to the ACTUAL credenza geometry & slate palette:
 * - House `h_tv` runs along `+y` facing **`+x`** toward the sofa (`gx=0..2, gy=6..9, z=17`).
 * - Apartment `a_tv` sits on the right wall facing **`-x`** toward the sofa (`gx=6..8, gy=5..8, z=17`).
 */
function drawTvSpeakerUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const accent = normHex(colorOverride || product.tone, '#6ee8e6')
  const useTint = Boolean(colorOverride)
  const body = makeRamp(useTint ? shift(accent, -0.35) : '#38425c', mood)
  const ledCol = lightsOn ? (useTint ? shift(accent, 0.45) : '#6ee8e6') : '#52627a'
  const woofer = ['#ffe57a', '#cf9324', '#855814']
  const kind = product.kind ?? 'desktop'

  if (homeType === 'house') {
    // House h_tv faces +x; front ledge sits near coord.gx + 0.18, credenza spans coord.gy - 1.3 .. coord.gy + 1.3
    const baseZ = coord.z
    if (kind === 'theater') {
      // Full-length slate soundbar flush along front ledge (+x face visible) + glowing LED bar
      worldIsoBox(px, plan, coord.gx + 0.08, coord.gy - 0.92, baseZ, 0.28, 1.84, 3.0, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
      const [l0x, l0y] = tileToScreen(plan, coord.gx + 0.36, coord.gy - 0.72, baseZ + 1.4)
      const [l1x, l1y] = tileToScreen(plan, coord.gx + 0.36, coord.gy + 0.72, baseZ + 1.4)
      px.line(l0x, l0y, l1x, l1y, ledCol)
      // Matching floor subwoofer tucked solidly beside the lower end of the credenza (z=0)
      worldIsoBox(px, plan, coord.gx + 0.55, coord.gy + 1.15, 0, 0.56, 0.52, 13.5, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
      const [wx, wy] = tileToScreen(plan, coord.gx + 1.11, coord.gy + 1.41, 6.2)
      px.discD(wx, wy, 2.8, 3.1, ['#262e42', '#171c2b'], INK_D)
      px.set(wx - 1, wy - 1, '#9ab2d9')
      return
    }
    if (kind === 'desktop') {
      // Matched left & right bookshelf monitors flanking the TV on the credenza wings, facing +x
      for (const dv of [-1.22, 0.88]) {
        worldIsoBox(px, plan, coord.gx - 0.12, coord.gy + dv, baseZ, 0.42, 0.36, 9.6, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
        const [wx, wy] = tileToScreen(plan, coord.gx + 0.3, coord.gy + dv + 0.18, baseZ + 3.8)
        px.discD(wx, wy, 2.0, 2.2, woofer, INK_D)
        px.set(wx, wy, INK_D)
        const [tx, ty] = tileToScreen(plan, coord.gx + 0.3, coord.gy + dv + 0.18, baseZ + 7.4)
        px.set(tx, ty, '#dce8f5')
      }
      return
    }
    // Portable speaker seated squarely on the front center ledge facing +x
    worldIsoBox(px, plan, coord.gx + 0.06, coord.gy - 0.34, baseZ, 0.32, 0.68, 4.4, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
    const [cx, cy] = tileToScreen(plan, coord.gx + 0.38, coord.gy, baseZ + 2.2)
    px.discD(cx, cy, 2.2, 2.0, ['#262e42', '#171c2b'], INK_D)
    px.set(cx - 2, cy - 1, ledCol)
    return
  }

  // Apartment a_tv sits against right wall (gx=6..8, gy=5..8) facing -x toward sofa!
  // Rear TV panel faces viewer (+x); punch out the exact TV backplate polygon afterwards so speakers tuck cleanly BEHIND it in 3D!
  const baseZ = coord.z
  if (kind === 'theater') {
    worldIsoBox(px, plan, coord.gx + 0.12, coord.gy - 0.92, baseZ, 0.24, 1.84, 2.8, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
    const [l0x, l0y] = tileToScreen(plan, coord.gx + 0.12, coord.gy - 0.72, baseZ + 1.4)
    const [l1x, l1y] = tileToScreen(plan, coord.gx + 0.12, coord.gy + 0.72, baseZ + 1.4)
    px.line(l0x, l0y, l1x, l1y, ledCol)
    // Compact condo subwoofer tucked cleanly at the front-left credenza floor corner (zero clipping)
    worldIsoBox(px, plan, coord.gx - 0.35, coord.gy + 1.05, 0, 0.46, 0.48, 11.5, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
    const [swx, swy] = tileToScreen(plan, coord.gx - 0.12, coord.gy + 1.53, 5.2)
    px.discD(swx, swy, 2.3, 2.6, ['#262e42', '#171c2b'], INK_D)
    px.set(swx - 1, swy - 1, '#9ab2d9')
  } else if (kind === 'desktop') {
    for (const dv of [-1.22, 0.88]) {
      worldIsoBox(px, plan, coord.gx + 0.08, coord.gy + dv, baseZ, 0.36, 0.34, 8.8, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
      const [wx, wy] = tileToScreen(plan, coord.gx + 0.26, coord.gy + dv + 0.34, baseZ + 4.4)
      px.set(wx, wy, ledCol)
    }
  } else {
    worldIsoBox(px, plan, coord.gx + 0.1, coord.gy - 0.34, baseZ, 0.28, 0.68, 4.0, body.dark, body.mid, body.top, INK_D, '#8fa3c7')
    const [px0, py0] = tileToScreen(plan, coord.gx + 0.24, coord.gy, baseZ + 4.0)
    px.set(px0, py0, ledCol)
  }

  // Exact 3D occlusion punch for Apartment `a_tv` rear screen & stand (`gx=6, gy=5, z=17`, panel `u=1.18..1.38, v=0.45..2.55, z=2.6..23.6`)
  const punchPoly = (pts: [number, number][]) => {
    const ys = pts.map(p => p[1])
    const minY = Math.max(0, Math.floor(Math.min(...ys)))
    const maxY = Math.min(px.h - 1, Math.ceil(Math.max(...ys)))
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = []
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i]
        const [x2, y2] = pts[(i + 1) % pts.length]
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1))
        }
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(0, Math.floor(xs[k]))
        const x1 = Math.min(px.w - 1, Math.ceil(xs[k + 1]))
        for (let x = x0; x <= x1; x++) px.buf[y * px.w + x] = null
      }
    }
  }
  const tvScreenFace: [number, number][] = [
    tileToScreen(plan, 7.12, 5.4, 19.2),
    tileToScreen(plan, 7.12, 7.62, 19.2),
    tileToScreen(plan, 7.38, 7.62, 41.2),
    tileToScreen(plan, 7.38, 5.4, 41.2),
  ]
  const tvStandFace: [number, number][] = [
    tileToScreen(plan, 7.12, 6.15, 17),
    tileToScreen(plan, 7.12, 6.85, 17),
    tileToScreen(plan, 7.12, 6.85, 19.6),
    tileToScreen(plan, 7.12, 6.15, 19.6),
  ]
  punchPoly(tvScreenFace)
  punchPoly(tvStandFace)
}

/** Room-scaled speaker upgrades for bedside (`b_bedside`) & outdoor patio/balcony (`o_party`). */
function drawOtherSpeakerUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  spotId: string,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const accent = normHex(colorOverride || product.tone, '#38bdf8')
  const body = makeRamp(colorOverride ? accent : '#38425c', mood)

  if (spotId === 'o_party') {
    // House gets warm cedar wood plinth; Apartment gets sleek dark-steel condo balcony stand!
    const stand = homeType === 'house' ? makeRamp('#9c683d', mood) : makeRamp('#3b4254', mood)
    worldIsoBox(px, plan, coord.gx - 0.24, coord.gy - 0.24, coord.z, 0.48, 0.48, 4.0, stand.dark, stand.mid, stand.top, INK_D)
    const [topX, topY] = tileToScreen(plan, coord.gx, coord.gy, coord.z + 4.0)
    const spr = buildItemSprite(product, mood, colorOverride)
    blitBottom(px, spr, topX, topY + 6)
    if (lightsOn && mood !== 'day') px.ditherGlow(topX, topY - 4, 11, shift(accent, 0.55), accent, 0.16)
    return
  }

  // Bedside/desk compact audio matching dresser/desk wood height
  const spr = buildItemSprite({ ...product, kind: 'portable' }, mood, colorOverride)
  blitBottom(px, spr, sx, sy + 6)
  if (lightsOn && mood !== 'day') px.ditherGlow(sx, sy - 2, 9, shift(body.top[0], 0.35), accent, 0.14)
}

/** Room-scaled isometric woven carpet anchored at the rug spot (rendered BELOW furniture). */
function drawRugUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  spotId: string,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride?: string,
) {
  const base = normHex(colorOverride || product.tone, '#2c3e70')
  const r = makeRamp(base, mood)
  const cream = mood === 'night' ? ['#c4b6a6', '#9e9082'] : ['#fff4e4', '#e8d4b8']
  const gold = mood === 'night' ? ['#c9a966', '#9e8042'] : ['#ffe8b8', '#ecc885']
  const fringeCol = mood === 'night' ? '#a6988a' : '#ede1cc'

  const isOutdoor = spotId === 'o_rug'
  const w = isOutdoor ? (homeType === 'house' ? 3.2 : 1.9) : homeType === 'house' ? 2.8 : 2.9
  const d = isOutdoor ? (homeType === 'house' ? 1.35 : 2.0) : homeType === 'house' ? 2.3 : 1.15

  if (w >= d) {
    const steps = 6
    for (let i = 0; i <= steps; i++) {
      const gy = coord.gy - d / 2 + (d * (i + 0.5)) / (steps + 1)
      px.line(...tileToScreen(plan, coord.gx - w / 2, gy, coord.z), ...tileToScreen(plan, coord.gx - w / 2 - 0.14, gy, coord.z), fringeCol)
      px.line(...tileToScreen(plan, coord.gx + w / 2, gy, coord.z), ...tileToScreen(plan, coord.gx + w / 2 + 0.14, gy, coord.z), fringeCol)
    }
  } else {
    const steps = 6
    for (let i = 0; i <= steps; i++) {
      const gx = coord.gx - w / 2 + (w * (i + 0.5)) / (steps + 1)
      px.line(...tileToScreen(plan, gx, coord.gy - d / 2, coord.z), ...tileToScreen(plan, gx, coord.gy - d / 2 - 0.14, coord.z), fringeCol)
      px.line(...tileToScreen(plan, gx, coord.gy + d / 2, coord.z), ...tileToScreen(plan, gx, coord.gy + d / 2 + 0.14, coord.z), fringeCol)
    }
  }

  isoRect(px, plan, coord.gx, coord.gy, w, d, coord.z, r.mid, INK_IN)
  isoRect(px, plan, coord.gx, coord.gy, w * 0.82, d * 0.78, coord.z + 0.2, cream, INK_IN)
  isoRect(px, plan, coord.gx, coord.gy, w * 0.62, d * 0.56, coord.z + 0.4, r.top, INK_IN)
  isoRect(px, plan, coord.gx, coord.gy, w * 0.3, d * 0.28, coord.z + 0.6, gold)
}

/** Trailing botanical vine draping along a wall line (for living-room plant upgrade). */
function drawTrailingVine(
  px: PxCore,
  plan: HousePlan,
  a: [number, number, number],
  b: [number, number, number],
  leafBase: string,
  mood: Mood,
) {
  const leaf = makeRamp(leafBase, mood)
  const [ax, ay] = tileToScreen(plan, a[0], a[1], a[2])
  const [bx, by] = tileToScreen(plan, b[0], b[1], b[2])
  const count = 7
  px.line(ax, ay, bx, by, '#295932')
  for (let i = 0; i < count; i++) {
    const t = (i + 0.4) / count
    const vx = Math.round(ax + (bx - ax) * t)
    const vy = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * 5)
    const drop = 5 + (i % 3) * 4
    px.line(vx, vy, vx, vy + drop, '#295932')
    px.discD(vx - 2, vy + 3, 2.4, 1.8, leaf.dark, INK_IN)
    px.discD(vx + 2, vy + drop - 2, 2.6, 2.0, leaf.mid, INK_IN)
    px.discD(vx, vy + drop, 2.2, 1.7, leaf.top, INK_IN)
  }
}

/** Bespoke House vs Apartment botanical upgrades — solidly grounded on floor/sills/rails. */
function drawPlantUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  spotId: string,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride?: string,
) {
  const leafHex = normHex(colorOverride || product.tone, '#4e9e63')
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)

  if (spotId === 'l_wall') {
    if (homeType === 'house') {
      drawTrailingVine(px, plan, [0.16, 5.1, 48], [0.16, 8.8, 48], leafHex, mood)
    } else {
      drawTrailingVine(px, plan, [0.16, 5.2, 48], [0.16, 8.6, 48], leafHex, mood)
    }
    const tall = buildItemSprite({ ...product, name: `${product.name} ต้นสูง` }, mood, colorOverride)
    blitBottom(px, tall, sx, sy + 6)
    return
  }

  if (spotId === 'o_garden') {
    const leaf = makeRamp(leafHex, mood)
    const flower = mood === 'night' ? ['#c47888', '#9c5266'] : ['#ffb8c6', '#eb6e82']
    // House porch = warm cedar planters; Apartment balcony = cool ceramic/slate condo pots!
    const pot = homeType === 'house' ? makeRamp('#b56e40', mood) : makeRamp('#5e6b7c', mood)
    const offsets: [number, number, number][] =
      homeType === 'house'
        ? [
            [-0.7, 0.0, 0],
            [0.0, 0.0, 0],
            [0.75, -0.05, 0],
          ]
        : [
            [-0.1, -0.35, 0],
            [0.18, 0.25, 0],
          ]
    offsets.forEach(([ox, oy, oz], idx) => {
      const [pxx, pyy] = tileToScreen(plan, coord.gx + ox, coord.gy + oy, coord.z + oz)
      px.rect(pxx - 6, pyy - 4, 12, 8, pot.mid, INK_D)
      px.rect(pxx - 7, pyy - 6, 14, 3, pot.top, INK_IN)
      px.discD(pxx - 4, pyy - 10, 5.5, 4.4, leaf.dark, INK_IN)
      px.discD(pxx + 4, pyy - 9, 5.5, 4.4, leaf.mid, INK_IN)
      px.discD(pxx, pyy - 14 - (idx % 2) * 3, 6.2, 5.0, leaf.top, INK_IN)
      px.discD(pxx + (idx % 2 ? -3 : 3), pyy - 13, 2.0, 1.8, flower, INK_D)
    })
    return
  }

  if (spotId === 'b_window') {
    const wood = makeRamp(homeType === 'house' ? '#9e6b40' : '#d6d0c7', mood)
    // Slim horizontal planter trough seated flush beneath the trio
    px.rect(sx - 24, sy + 2, 48, 7, wood.mid, INK_D)
    px.line(sx - 23, sy + 3, sx + 23, sy + 3, wood.top[0])
    const main = buildItemSprite({ ...product, name: 'small' }, mood, colorOverride)
    const tiny1 = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, 0.16) }, mood, colorOverride ? shift(colorOverride, 0.16) : undefined)
    const tiny2 = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, -0.14) }, mood, colorOverride ? shift(colorOverride, -0.14) : undefined)
    blitBottom(px, tiny1, sx - 15, sy + 4)
    blitBottom(px, main, sx, sy + 4)
    blitBottom(px, tiny2, sx + 15, sy + 4)
    return
  }

  if (spotId === 'custom_20') {
    const tall = buildItemSprite({ ...product, name: `${product.name} ต้นสูง` }, mood, colorOverride)
    const buddy = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, 0.15) }, mood, colorOverride ? shift(colorOverride, 0.15) : undefined)
    blitBottom(px, tall, sx - 6, sy + 4)
    blitBottom(px, buddy, sx + 14, sy + 12)
    return
  }

  blitBottom(px, buildItemSprite(product, mood, colorOverride), sx, sy + 6)
}

/** Grounded aroma vignette: sits on a low wood/steel side stool in living room, or flush on desk! */
function drawScentUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  spotId: string,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const isFloorSpot = spotId === 'l_scent'
  if (isFloorSpot) {
    // Grounded low side stool matching each home's furniture palette (walnut vs sleek black-steel)
    const leg = homeType === 'house' ? makeRamp('#7d5232', mood) : makeRamp('#34394a', mood)
    const top = makeRamp('#a87448', mood)
    worldIsoBox(px, plan, coord.gx - 0.28, coord.gy - 0.28, 0, 0.1, 0.1, 9.5, leg.dark, leg.mid, leg.top, INK_IN)
    worldIsoBox(px, plan, coord.gx + 0.18, coord.gy - 0.28, 0, 0.1, 0.1, 9.5, leg.dark, leg.mid, leg.top, INK_IN)
    worldIsoBox(px, plan, coord.gx - 0.28, coord.gy + 0.18, 0, 0.1, 0.1, 9.5, leg.dark, leg.mid, leg.top, INK_IN)
    worldIsoBox(px, plan, coord.gx + 0.18, coord.gy + 0.18, 0, 0.1, 0.1, 9.5, leg.dark, leg.mid, leg.top, INK_IN)
    worldIsoBox(px, plan, coord.gx - 0.34, coord.gy - 0.34, 9.5, 0.68, 0.68, 1.8, top.dark, top.mid, top.top, INK_D, '#f2cfa0')
  }

  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, isFloorSpot ? 11.3 : coord.z)
  const diff = buildItemSprite(product, mood, colorOverride)
  blitBottom(px, diff, sx - 5, sy + 4)

  const wax = makeRamp(normHex(colorOverride || product.tone, '#f2d9b8'), mood)
  px.rect(sx + 5, sy - 7, 7, 8, wax.mid, INK_D)
  px.discD(sx + 8.5, sy - 7, 3.5, 1.6, wax.top, INK_IN)
  if (lightsOn) {
    px.line(sx + 8.5, sy - 9, sx + 8.5, sy - 11, '#fff5a8')
    px.set(sx + 8.5, sy - 10, '#ffae3b')
    if (mood !== 'day') px.ditherGlow(sx + 8.5, sy - 10, mood === 'night' ? 8 : 5, '#fff5b8', '#ff9d42', 0.2)
  }
}

/** Sculpted vase arrangement with tiny companion bud vase on a wood coaster. */
function drawVaseUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const wood = makeRamp('#9e6c42', mood)
  px.discD(sx, sy + 3, 16, 7.5, wood.top, INK_D)
  const main = buildItemSprite(product, mood, colorOverride)
  const bud = buildItemSprite({ ...product, tone: shift(normHex(colorOverride || product.tone, '#2c9ad6'), 0.22) }, mood)
  blitBottom(px, main, sx - 4, sy + 3)
  blitBottom(px, bud, sx + 12, sy + 6)
}

/** Bespoke outdoor seating: House = warm cedar Adirondack + wood stool; Apartment = steel bistro chair + round table! */
function drawChairUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  homeType: HomeType,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const chairTint = colorOverride ?? (homeType === 'house' ? product.tone : '#4a5568')
  const chair = buildItemSprite(product, mood, chairTint)
  blitBottom(px, chair, sx, sy + 6)

  if (homeType === 'house') {
    const wood = makeRamp('#a87042', mood)
    const I = px.makeIso(sx + 20, sy + 2)
    px.isoBoxD(I, -3, -2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
    px.isoBoxD(I, 1.8, -2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
    px.isoBoxD(I, -3, 1.2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
    px.isoBoxD(I, 1.8, 1.2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 6), -3.8, -2.8, 7.6, 5.6, 1.5, wood.dark, wood.mid, wood.top, INK_D)
    px.rect(sx + 18, sy - 9, 4, 5, ['#eef9ff', '#9ecde6'], INK_D)
    return
  }

  // Apartment condo balcony: sleek steel & cream bistro table beside chair
  px.rect(sx + 16, sy - 5, 2, 10, ['#38425c', '#202636'], INK_IN)
  px.discD(sx + 17, sy + 5, 5, 2.2, ['#38425c', '#202636'], INK_D)
  px.discD(sx + 17, sy - 6, 8, 4.0, ['#f2e8d8', '#cbbba3'], INK_D)
  px.rect(sx + 15, sy - 11, 3, 4, ['#eef9ff', '#9ecde6'], INK_D)
}

/** Gallery wall upgrade: wall-aligned S/M/L art (+ companion mini print for small, picture light for large). */
function drawArtUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride: string | undefined,
  wallSide: WallSide,
  lightsOn: boolean,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const arch = itemArchetype(product)
  const main = buildItemSprite(product, mood, colorOverride, wallSide)
  blitCentered(px, main, sx, sy)

  if (arch === 'art_small') {
    const twin = buildItemSprite(
      { ...product, tone: shift(normHex(colorOverride || product.tone, '#4ea8a0'), 0.25) },
      mood,
      undefined,
      wallSide,
    )
    const dx = wallSide === 'right' ? 22 : -22
    blitCentered(px, twin, sx + dx, sy + 5)
  }

  if (arch === 'art_large') {
    px.line(sx - 10, sy - 28, sx + 10, sy - 18, '#e3b24b')
    if (lightsOn && mood !== 'day') {
      px.ditherGlow(sx, sy - 18, mood === 'night' ? 18 : 12, '#fff5c4', '#ffbe55', 0.22)
    }
  }
}

/** Floor/table lamp upgrade anchored solidly on the floor with warm glow when lightsOn. */
function drawLampUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const spr = buildItemSprite({ ...product, name: `${product.name} ตั้งพื้น` }, lightsOn ? mood : 'day', colorOverride)
  blitBottom(px, spr, sx, sy + 6)
  if (lightsOn && mood !== 'day') {
    px.ditherGlow(sx, sy - 34, mood === 'night' ? 24 : 15, '#fff6c4', '#ffb84d', 0.24)
  }
}

/** Builds a full-scene `WORLD_W × WORLD_H` pixel sprite for ANY single room-upgrade spot. */
export function buildSpotUpgradeSprite(opts: {
  plan: HousePlan
  homeType: HomeType
  spotId: string
  zone: string
  coord: SpotCoord
  product: Product
  mood: Mood
  lightsOn: boolean
  colorOverride?: string
  wallSide?: WallSide
}): { layer: 'floor' | 'overlay'; sprite: PxSprite } {
  const { plan, homeType, spotId, zone, coord, product, mood, lightsOn, colorOverride, wallSide = 'right' } = opts
  const px = createPxCore(WORLD_W, WORLD_H)

  if (product.cat === 'rug') {
    drawRugUpgradeToPx(px, plan, homeType, spotId, coord, product, mood, colorOverride)
    return { layer: 'floor', sprite: px.capture() }
  }
  if (product.cat === 'lights') {
    drawLightsUpgradeToPx(px, plan, homeType, zone, product, mood, lightsOn, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'speaker') {
    if (spotId === 'l_tv') {
      drawTvSpeakerUpgradeToPx(px, plan, homeType, coord, product, mood, lightsOn, colorOverride)
    } else {
      drawOtherSpeakerUpgradeToPx(px, plan, homeType, spotId, coord, product, mood, lightsOn, colorOverride)
    }
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'plant') {
    drawPlantUpgradeToPx(px, plan, homeType, spotId, coord, product, mood, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'scent') {
    drawScentUpgradeToPx(px, plan, homeType, spotId, coord, product, mood, lightsOn, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'vase') {
    drawVaseUpgradeToPx(px, plan, coord, product, mood, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'chair') {
    drawChairUpgradeToPx(px, plan, homeType, coord, product, mood, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'art') {
    drawArtUpgradeToPx(px, plan, coord, product, mood, colorOverride, wallSide, lightsOn)
    return { layer: 'overlay', sprite: px.capture() }
  }
  if (product.cat === 'lamp') {
    drawLampUpgradeToPx(px, plan, coord, product, mood, lightsOn, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }

  // clock (wall-aligned clock vs isometric clock_table)
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const spr = buildItemSprite(product, mood, colorOverride, wallSide)
  blitCentered(px, spr, sx, sy)
  return { layer: 'overlay', sprite: px.capture() }
}
