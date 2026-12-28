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
        // Back-left full wall above TV & shelf
        { a: [0.18, 5.15, 58], b: [0.18, 8.0, 58], sag: 8, bulbs: 5 },
        { a: [0.18, 8.0, 58], b: [0.18, 10.85, 58], sag: 8, bulbs: 5 },
        // Upper living/dining back-right full wall
        { a: [4.15, 0.18, 58], b: [6.5, 0.18, 58], sag: 7, bulbs: 4 },
        { a: [6.5, 0.18, 58], b: [8.85, 0.18, 58], sag: 7, bulbs: 4 },
      ],
    },
    bedroom: {
      swags: [
        // Hug the bedroom back half-wall (y = 7) & right half-wall (x = 15) cleanly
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
        // Cozy sweeping horizontal canopy string across patio
        { a: [14.8, 0.2, 45], b: [11.2, 3.8, 45], sag: 11, bulbs: 7 },
      ],
    },
  },
  apartment: {
    living: {
      swags: [
        // Back-left studio full wall above dresser & bookshelf
        { a: [0.18, 4.15, 58], b: [0.18, 6.5, 58], sag: 7, bulbs: 4 },
        { a: [0.18, 6.5, 58], b: [0.18, 8.85, 58], sag: 7, bulbs: 4 },
      ],
    },
    bedroom: {
      swags: [
        // Back-left + back-right bedroom full walls above bed & desk
        { a: [0.18, 3.85, 58], b: [0.18, 0.18, 58], sag: 8, bulbs: 6 },
        { a: [0.18, 0.18, 58], b: [2.5, 0.18, 58], sag: 7, bulbs: 4 },
        { a: [2.5, 0.18, 58], b: [4.85, 0.18, 58], sag: 7, bulbs: 4 },
      ],
    },
    outdoor: {
      swags: [
        // Glass balcony railing string lights along both outer rails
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

  // Choose natural room-scale carpet dimensions (width along x, depth along y)
  const isOutdoor = spotId === 'o_rug'
  const w = isOutdoor ? (homeType === 'house' ? 3.2 : 1.9) : homeType === 'house' ? 2.8 : 2.9
  const d = isOutdoor ? (homeType === 'house' ? 1.35 : 2.0) : homeType === 'house' ? 2.3 : 1.15

  // Fringe tassels flush along short ends (x axis if w >= d, else y axis)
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

  // Outer woven field + inner cream border + center color band + diamond medallion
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

/** Room-scale botanical arrangement (trailing vine, garden border shrubs, or paired planters). */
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
    // Trailing wall ivy garland along the wall + hanging/corner planter
    if (homeType === 'house') {
      drawTrailingVine(px, plan, [0.16, 5.1, 48], [0.16, 8.8, 48], leafHex, mood)
    } else {
      drawTrailingVine(px, plan, [0.16, 5.2, 48], [0.16, 8.6, 48], leafHex, mood)
    }
    const tall = buildItemSprite({ ...product, name: `${product.name} ต้นสูง` }, mood, colorOverride)
    blitCentered(px, tall, sx, sy)
    return
  }

  if (spotId === 'o_garden') {
    // Lush porch / balcony botanical border: planter trio + blooming accents!
    const leaf = makeRamp(leafHex, mood)
    const flower = mood === 'night' ? ['#c47888', '#9c5266'] : ['#ffb8c6', '#eb6e82']
    const offsets: [number, number, number][] =
      homeType === 'house'
        ? [
            [-0.7, 0.0, 0],
            [0.0, 0.0, 0],
            [0.75, -0.05, 0],
          ]
        : [
            [-0.45, -0.25, 0],
            [0.2, 0.0, 0],
          ]
    const pot = makeRamp('#bf7241', mood)
    offsets.forEach(([ox, oy, oz], idx) => {
      const [pxx, pyy] = tileToScreen(plan, coord.gx + ox, coord.gy + oy, coord.z + oz)
      // Shrub pot + bushy foliage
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
    // Windowsill botanical trio (primary pot + two tiny companion succulents)
    const main = buildItemSprite({ ...product, name: 'small' }, mood, colorOverride)
    const tiny1 = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, 0.16) }, mood, colorOverride ? shift(colorOverride, 0.16) : undefined)
    const tiny2 = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, -0.14) }, mood, colorOverride ? shift(colorOverride, -0.14) : undefined)
    blitCentered(px, tiny1, sx - 18, sy - 6)
    blitCentered(px, main, sx, sy)
    blitCentered(px, tiny2, sx + 18, sy + 5)
    return
  }

  if (spotId === 'custom_20') {
    // Patio botanical corner: tall tropical plant + companion ceramic pot
    const tall = buildItemSprite({ ...product, name: `${product.name} ต้นสูง` }, mood, colorOverride)
    const buddy = buildItemSprite({ ...product, name: 'small', tone: shift(leafHex, 0.15) }, mood, colorOverride ? shift(colorOverride, 0.15) : undefined)
    blitCentered(px, tall, sx - 8, sy - 4)
    blitCentered(px, buddy, sx + 16, sy + 12)
    return
  }

  blitCentered(px, buildItemSprite(product, mood, colorOverride), sx, sy)
}

/** Cozy wooden spa aroma tray (diffuser + candle jar with subtle flame twinkle when lightsOn). */
function drawScentUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  lightsOn: boolean,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const wood = makeRamp('#a87448', mood)
  // Isometric slim wooden coaster tray under both items
  const trayPts: [number, number][] = [
    [sx - 18, sy + 6],
    [sx, sy + 14],
    [sx + 18, sy + 6],
    [sx, sy - 2],
  ]
  px.polyRamp(trayPts, wood.top, 'diag')
  px.strokePoly(trayPts, INK_D)

  // Reed diffuser on left of tray
  const diff = buildItemSprite(product, mood, colorOverride)
  blitCentered(px, diff, sx - 6, sy - 8)

  // Companion scented pillar candle on right of tray
  const wax = makeRamp(normHex(colorOverride || product.tone, '#f2d9b8'), mood)
  px.rect(sx + 6, sy - 4, 8, 9, wax.mid, INK_D)
  px.discD(sx + 10, sy - 4, 4, 1.8, wax.top, INK_IN)
  if (lightsOn) {
    px.line(sx + 10, sy - 6, sx + 10, sy - 9, '#fff5a8')
    px.set(sx + 10, sy - 8, '#ffae3b')
    if (mood !== 'day') px.ditherGlow(sx + 10, sy - 8, mood === 'night' ? 8 : 5, '#fff5b8', '#ff9d42', 0.2)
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
  px.discD(sx, sy + 12, 16, 7.5, wood.top, INK_D)
  const main = buildItemSprite(product, mood, colorOverride)
  const bud = buildItemSprite({ ...product, tone: shift(normHex(colorOverride || product.tone, '#2c9ad6'), 0.22) }, mood)
  blitCentered(px, main, sx - 4, sy - 4)
  blitCentered(px, bud, sx + 13, sy + 2)
}

/** Cozy outdoor patio lounge setup: armchair + small matching wood side stool + folded throw. */
function drawChairUpgradeToPx(
  px: PxCore,
  plan: HousePlan,
  coord: SpotCoord,
  product: Product,
  mood: Mood,
  colorOverride?: string,
) {
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const chair = buildItemSprite(product, mood, colorOverride)
  blitCentered(px, chair, sx, sy)

  // Tiny matching wooden side stool beside the lounge chair
  const wood = makeRamp('#a87042', mood)
  const I = px.makeIso(sx + 20, sy + 8)
  px.isoBoxD(I, -3, -2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
  px.isoBoxD(I, 1.8, -2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
  px.isoBoxD(I, -3, 1.2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
  px.isoBoxD(I, 1.8, 1.2, 1.2, 1.2, 6, wood.dark, wood.mid, wood.top, INK_IN)
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 6), -3.8, -2.8, 7.6, 5.6, 1.5, wood.dark, wood.mid, wood.top, INK_D)
  // Tiny iced glass / coaster on side stool
  px.rect(sx + 18, sy - 3, 4, 5, ['#eef9ff', '#9ecde6'], INK_D)
}

/** Gallery wall upgrade: wall-aligned S/M/L art (+ mini companion polaroid pair for small art). */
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
    // Companion mini framed print so even small art upgrades the wall nicely
    const twin = buildItemSprite(
      { ...product, tone: shift(normHex(colorOverride || product.tone, '#4ea8a0'), 0.25) },
      mood,
      undefined,
      wallSide,
    )
    const dx = wallSide === 'right' ? 22 : -22
    const dy = wallSide === 'right' ? 11 : 11
    blitCentered(px, twin, sx + dx, sy + dy - 6)
  }

  // Subtle brass gallery picture light bar over large statement art
  if (arch === 'art_large') {
    const dy = wallSide === 'right' ? -24 : -24
    px.line(sx - 10, sy + dy - 4, sx + 10, sy + dy + 6, '#e3b24b')
    if (lightsOn && mood !== 'day') {
      px.ditherGlow(sx, sy + dy + 6, mood === 'night' ? 18 : 12, '#fff5c4', '#ffbe55', 0.22)
    }
  }
}

/** Floor/table lamp upgrade with extra warm room glow when lightsOn. */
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
  const spr = buildItemSprite(product, lightsOn ? mood : 'day', colorOverride)
  blitCentered(px, spr, sx, sy)
  if (lightsOn && mood !== 'day') {
    px.ditherGlow(sx, sy - 6, mood === 'night' ? 22 : 14, '#fff6c4', '#ffb84d', 0.22)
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

  if (product.cat === 'plant') {
    drawPlantUpgradeToPx(px, plan, homeType, spotId, coord, product, mood, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }

  if (product.cat === 'scent') {
    drawScentUpgradeToPx(px, plan, coord, product, mood, lightsOn, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }

  if (product.cat === 'vase') {
    drawVaseUpgradeToPx(px, plan, coord, product, mood, colorOverride)
    return { layer: 'overlay', sprite: px.capture() }
  }

  if (product.cat === 'chair') {
    drawChairUpgradeToPx(px, plan, coord, product, mood, colorOverride)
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

  // speaker & clock (including wall-aligned clock vs isometric clock_table)
  const [sx, sy] = tileToScreen(plan, coord.gx, coord.gy, coord.z)
  const spr = buildItemSprite(product, mood, colorOverride, wallSide)
  blitCentered(px, spr, sx, sy)
  return { layer: 'overlay', sprite: px.capture() }
}
