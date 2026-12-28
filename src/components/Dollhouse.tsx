import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { ROOM_BY_ID, SPOTS, type Product } from '../game/catalog'
import {
  INK_D,
  INK_IN,
  createPxCore,
  hexRgb,
  rgbHex,
  topoSortBoxes,
  type Mood,
  type PaletteName,
  type PxCore,
  type SortBox,
  type ThemeStyle,
} from '../game/pixel/core'
import { getPalette, roomPal } from '../game/pixel/palettes'
import {
  FIXTURE_DEFS,
  HOUSE_PLANS,
  SPOT_COORDS,
  WORLD_H,
  WORLD_W,
  canPlaceItem,
  defaultFixtures,
  itemFootprint,
  tileToScreen,
  type GridItem,
  type HomeType,
  type SpotCoord,
  type WallStyle,
} from '../game/pixel/plans'
import { drawFixtureToPx } from '../game/pixel/fixtures'
import type { WallSide } from '../game/pixel/itemSprites'
import { buildSpotUpgradeSprite } from '../game/pixel/roomUpgrades'
import {
  applyLightingTuning,
  collectLightSources,
  renderLightingFrame,
  type LightingTuning,
} from '../game/pixel/lighting'
import { buildPlayerSprite, buildSprite } from '../game/pixel/sprites'

export interface DollhouseProps {
  homeType: HomeType
  mood: Mood
  palette: PaletteName
  theme?: ThemeStyle
  itemColors?: Record<string, string>
  lightsOn?: boolean
  lightingTuning?: LightingTuning
  lightingOverlay?: ReactNode
  focusedRoom: string | null
  onFocusRoom: (room: string | null) => void
  placed: Record<string, string>
  index: Record<string, Product>
  justPlaced?: string | null
  onSpotClick?: (spotId: string) => void
  showGrid?: boolean
  interactive?: boolean
  moveMode?: boolean
  fixtures?: GridItem[]
  onFixturesChange?: (items: GridItem[]) => void
  /** Optional override for live spot coordinates (used by dev-only SpotEditor). */
  spotCoordsOverride?: Record<string, SpotCoord>
  playerPos?: { gx: number; gy: number; facing?: 1 | -1; walking?: boolean; look?: { shirt: string; hair: string } }
}

type WallNode = SortBox & {
  kind: 'wall'
  style: WallStyle | 'railWood' | 'railGlass'
  h: number
  hasPrev: boolean
  hasNext: boolean
}

type ItemNode = SortBox & {
  kind: 'item'
  it: GridItem
}

type SceneNode = WallNode | ItemNode

const SPOT_TO_FIXTURE: Record<HomeType, Record<string, string>> = {
  house: {
    l_tv: 'h_tv',
    l_shelf: 'h_shelf',
    l_sofa: 'h_sofa',
    b_desk: 'h_desk',
    b_bedside: 'h_bed',
  },
  apartment: {
    l_tv: 'a_tv',
    l_sofa: 'a_sofa',
    b_desk: 'a_desk',
    b_bedside: 'a_bed',
    o_party: 'a_tbl',
  },
}

function applyCanvasMoodWash(ctx: CanvasRenderingContext2D, w: number, h: number, mood: Mood, strength = 1) {
  const base =
    mood === 'night'
      ? { rgb: '26, 18, 58', a: 0.16 * strength }
      : mood === 'golden'
        ? { rgb: '255, 148, 72', a: 0.09 * strength }
        : null
  if (!base || base.a <= 0.005) return
  const prev = ctx.globalCompositeOperation
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = `rgba(${base.rgb}, ${base.a.toFixed(3)})`
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = prev
}

function wallSideForSpot(homeType: HomeType, spotId: string, coord?: SpotCoord): WallSide {
  if (homeType === 'apartment' && (spotId === 'b_wall' || spotId === 'l_clock' || spotId === 'b_art')) {
    if (coord && coord.gx < 0.8 && coord.gy > 0.6) return 'left'
    return 'right'
  }
  return 'right'
}

function PixelSpotUpgradeCanvas({
  plan,
  homeType,
  spotId,
  zone,
  coord,
  product,
  mood,
  lightsOn,
  colorOverride,
  wallSide,
  lifted = false,
  className,
}: {
  plan: (typeof HOUSE_PLANS)[HomeType]
  homeType: HomeType
  spotId: string
  zone: string
  coord: SpotCoord
  product: Product
  mood: Mood
  lightsOn: boolean
  colorOverride?: string
  wallSide: WallSide
  lifted?: boolean
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const built = useMemo(
    () =>
      buildSpotUpgradeSprite({
        plan,
        homeType,
        spotId,
        zone,
        coord,
        product,
        mood,
        lightsOn,
        colorOverride,
        wallSide,
      }),
    [plan, homeType, spotId, zone, coord, product, mood, lightsOn, colorOverride, wallSide],
  )

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const { sprite } = built
    if (cv.width !== sprite.w || cv.height !== sprite.h) {
      cv.width = sprite.w
      cv.height = sprite.h
    }
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, sprite.w, sprite.h)
    blitFast(ctx, sprite.buf, sprite.w, sprite.h, 1)
    // When unfocused (`!lifted`), this canvas sits at z-[2] BELOW `lightRef` (z-[3]) so the REAL
    // darkness cutout, warm screen bounce & moonlight illuminate buyable furniture identically to fixed furniture.
    // When lifted above `liftRef` (`lifted`), match `liftRef`'s exact 0.65 mood wash (lighter on emissive items).
    if (lifted && built.layer === 'overlay') {
      const isEmissive = lightsOn && (product.cat === 'lamp' || product.cat === 'lights' || product.cat === 'scent')
      applyCanvasMoodWash(ctx, sprite.w, sprite.h, mood, isEmissive ? 0.15 : 0.65)
    }
  }, [built, lifted, mood, lightsOn, product.cat])

  return (
    <canvas
      ref={ref}
      width={built.sprite.w}
      height={built.sprite.h}
      data-room-upgrade={spotId}
      data-upgrade-cat={product.cat}
      className={className}
      aria-hidden="true"
    />
  )
}

function PixelAvatar({ shirt, hair, mood, facing = 1 }: { shirt: string; hair: string; mood: Mood; facing?: 1 | -1 }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const spr = useMemo(() => buildPlayerSprite(shirt, hair, mood), [shirt, hair, mood])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    if (cv.width !== spr.w || cv.height !== spr.h) {
      cv.width = spr.w
      cv.height = spr.h
    }
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, spr.w, spr.h)
    blitFast(ctx, spr.buf, spr.w, spr.h, 1)
    applyCanvasMoodWash(ctx, spr.w, spr.h, mood, 0.9)
  }, [spr, mood])

  return (
    <canvas
      ref={ref}
      width={spr.w}
      height={spr.h}
      className="px-canvas block h-full w-full object-contain"
      style={{ transform: facing === -1 ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    />
  )
}

function blitFast(ctx: CanvasRenderingContext2D, buf: (string | null)[], w: number, h: number, alpha = 1) {
  ctx.imageSmoothingEnabled = false
  if (typeof ImageData === 'undefined') {
    const prev = ctx.globalAlpha
    ctx.globalAlpha = alpha
    for (let y = 0; y < h; y++) {
      const row = y * w
      for (let x = 0; x < w; x++) {
        const c = buf[row + x]
        if (c) {
          ctx.fillStyle = c
          ctx.fillRect(x, y, 1, 1)
        }
      }
    }
    ctx.globalAlpha = prev
    return
  }

  const img = new ImageData(w, h)
  const data = img.data
  const aByte = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
  for (let i = 0; i < w * h; i++) {
    const c = buf[i]
    if (!c) continue
    const [r, g, b] = hexRgb(c)
    const o = i * 4
    data[o] = r
    data[o + 1] = g
    data[o + 2] = b
    data[o + 3] = aByte
  }

  if (alpha >= 0.999) {
    ctx.putImageData(img, 0, 0)
    return
  }
  const tmp = document.createElement('canvas')
  tmp.width = w
  tmp.height = h
  const tctx = tmp.getContext('2d')
  if (!tctx) return
  tctx.putImageData(img, 0, 0)
  ctx.drawImage(tmp, 0, 0)
}

function mix6(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexRgb(a)
  const [r2, g2, b2] = hexRgb(b)
  return rgbHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}

function drawCloud(bg: PxCore, cx: number, cy: number, r: number, hi: string, mid: string, shade: string) {
  bg.discD(cx, cy + 4, r * 1.05, r * 0.32, shade)
  bg.discD(cx - r * 0.56, cy + 2, r * 0.52, r * 0.3, [mid, shade])
  bg.discD(cx + r * 0.54, cy + 3, r * 0.48, r * 0.28, [mid, shade])
  bg.discD(cx, cy - 2, r * 0.86, r * 0.34, [hi, mid])
  bg.discD(cx - r * 0.36, cy - 6, r * 0.42, r * 0.24, hi)
  bg.discD(cx + r * 0.28, cy - 5, r * 0.38, r * 0.22, hi)
}

function drawHouseYardBg(
  bg: PxCore,
  mood: Mood,
  rp: ReturnType<typeof roomPal>,
) {
  // Multi-stop atmospheric sky harmonized subtly with the chosen color-base theme
  const skyTop = mix6(mood === 'night' ? '#10102a' : mood === 'golden' ? '#b85f74' : '#7ec2eb', rp.bg, mood === 'night' ? 0.22 : 0.16)
  const skyMid = mix6(mood === 'night' ? '#201c45' : mood === 'golden' ? '#eb946e' : '#c6e8fa', rp.bg, mood === 'night' ? 0.24 : 0.2)
  const skyBot = mix6(mood === 'night' ? '#362957' : mood === 'golden' ? '#ffd9a3' : '#f7f2e4', rp.bg, 0.26)
  bg.polyRamp([[0, 0], [WORLD_W, 0], [WORLD_W, 310], [0, 310]], [skyTop, skyMid, skyBot], 'y')

  if (mood === 'night') {
    // Twinkling multi-size starfield + glowing crescent moon + soft nebula haze
    bg.ditherGlow(822, 82, 86, '#5c528c', skyTop, 0.24)
    const bigStars: [number, number][] = [[88, 52], [238, 42], [652, 48], [768, 128], [162, 134], [912, 152]]
    for (const [sx, sy] of bigStars) {
      bg.rect(sx - 1, sy - 1, 3, 3, '#fff7cc')
      bg.line(sx - 3, sy, sx + 3, sy, '#d9d0ff')
      bg.line(sx, sy - 3, sx, sy + 3, '#d9d0ff')
    }
    for (let i = 0; i < 42; i++) {
      const sx = (i * 197 + 31) % (WORLD_W - 20) + 10
      const sy = (i * 89 + 17) % 210 + 12
      bg.set(sx, sy, i % 3 === 0 ? '#fff5cc' : '#cfd6ff')
    }
    bg.discD(822, 82, 26, 26, ['#fffbe0', '#ffe38c'])
    bg.discD(810, 75, 22, 22, skyTop)
  } else {
    // Warm sunlit halo + disc
    const sunX = mood === 'golden' ? 792 : 178
    const sunY = mood === 'golden' ? 178 : 74
    const halo = mood === 'golden' ? '#ffbc7a' : '#fff7cf'
    bg.ditherGlow(sunX, sunY, mood === 'golden' ? 128 : 88, '#fff7cc', halo, 0.36)
    bg.discD(sunX, sunY, mood === 'golden' ? 32 : 24, mood === 'golden' ? 32 : 24, ['#fffef0', mood === 'golden' ? '#ffc46b' : '#ffe88f'])
    // Detailed multi-lobe pixel clouds
    const hi = mood === 'golden' ? '#fff0cf' : '#ffffff'
    const mid = mood === 'golden' ? '#ffd0a6' : '#edf6fc'
    const sh = mood === 'golden' ? '#e69f8c' : '#c5def0'
    drawCloud(bg, 118, 86, 42, hi, mid, sh)
    drawCloud(bg, 274, 128, 30, hi, mid, sh)
    drawCloud(bg, 688, 72, 46, hi, mid, sh)
    drawCloud(bg, 858, 124, 34, hi, mid, sh)
    drawCloud(bg, 492, 62, 26, hi, mid, sh)
  }

  // Far misty mountain / hill ridge
  const hillFar = mix6(mood === 'night' ? '#243045' : mood === 'golden' ? '#b07b7a' : '#9ed4b8', rp.bg, 0.22)
  const hillMid = mix6(mood === 'night' ? '#1f363c' : mood === 'golden' ? '#8c665f' : '#80c482', rp.bg, 0.14)
  const hillNear = mix6(mood === 'night' ? '#192e30' : mood === 'golden' ? '#6c584d' : '#63ad64', rp.bg, 0.1)
  bg.discD(120, 318, 250, 96, hillFar)
  bg.discD(455, 332, 280, 74, hillFar)
  bg.discD(840, 316, 270, 108, hillFar)
  bg.discD(210, 348, 290, 92, hillMid)
  bg.discD(775, 358, 315, 98, hillMid)

  // Distant neighbor cottage silhouettes perched on the hillside!
  const drawCottage = (cx: number, cy: number, flip = 1) => {
    const body = mood === 'night' ? '#2c2538' : mood === 'golden' ? '#a67668' : '#efe3d2'
    const roof = mood === 'night' ? '#402636' : mood === 'golden' ? '#7a3f42' : '#c96f5b'
    const win = mood === 'night' ? '#ffe082' : mood === 'golden' ? '#ffd88a' : '#94d6f0'
    bg.rect(cx, cy - 18, 34, 18, body)
    bg.polyRamp([[cx - 4, cy - 18], [cx + 38, cy - 18], [cx + 17, cy - 32]], [roof, mix6(roof, INK_D, 0.3)], 'y')
    bg.rect(cx + (flip > 0 ? 24 : 6), cy - 34, 5, 10, mix6(roof, INK_D, 0.25))
    bg.rect(cx + 8, cy - 13, 6, 6, win)
    bg.rect(cx + 20, cy - 13, 6, 6, win)
    // Chimney smoke puff
    bg.discD(cx + (flip > 0 ? 27 : 9), cy - 41, 4, 3, mood === 'night' ? '#4d4666' : '#f2ede6')
    bg.discD(cx + (flip > 0 ? 32 : 4), cy - 48, 5, 3.5, mood === 'night' ? '#3d3754' : '#e8e2db')
  }
  drawCottage(136, 268, 1)
  drawCottage(794, 272, -1)

  // Closer meadow ridge & garden lawn plane with subtle mowed stripes
  bg.discD(480, 390, 460, 86, hillNear)
  const lawnA = mix6(mood === 'night' ? '#1c3632' : mood === 'golden' ? '#6c8a52' : '#80c973', rp.bg, 0.08)
  const lawnB = mix6(mood === 'night' ? '#172e2c' : mood === 'golden' ? '#5c7848' : '#71bd66', rp.bg, 0.08)
  const lawnBot = mix6(mood === 'night' ? '#112121' : mood === 'golden' ? '#44593c' : '#4e914d', rp.bg, 0.12)
  bg.polyRamp([[0, 310], [WORLD_W, 310], [WORLD_W, WORLD_H], [0, WORLD_H]], [lawnA, lawnBot], 'y')
  for (let sy = 326; sy < WORLD_H; sy += 26) {
    bg.polyRamp([[0, sy], [WORLD_W, sy], [WORLD_W, sy + 12], [0, sy + 12]], [lawnB, mix6(lawnB, lawnBot, 0.35)], 'y')
  }

  // Cozy wooden picket fence along left & right garden perimeter
  const fence = mood === 'night' ? '#54465e' : mood === 'golden' ? '#c99c80' : '#f5ece0'
  const fenceD = mood === 'night' ? '#362a3d' : mood === 'golden' ? '#8f644d' : '#cbb49c'
  for (const [fx0, fx1] of [[0, 210], [750, WORLD_W]] as const) {
    bg.rect(fx0, 294, fx1 - fx0, 4, fenceD)
    bg.rect(fx0, 306, fx1 - fx0, 4, fenceD)
    for (let x = fx0 + 4; x < fx1; x += 14) {
      bg.rect(x, 286, 7, 30, [fence, fenceD], INK_IN)
      bg.polyRamp([[x, 286], [x + 7, 286], [x + 3.5, 280]], fence)
    }
  }

  // Stepping stone path peek at lower-left leading toward yard
  const stone = mood === 'night' ? '#45485c' : mood === 'golden' ? '#bf9a86' : '#dfd7cc'
  for (const [sx, sy, rx, ry] of [[86, 478, 22, 8], [134, 496, 20, 7], [176, 514, 18, 6], [62, 462, 16, 6]]) {
    bg.discD(sx, sy, rx, ry, [stone, mix6(stone, INK_D, 0.25)])
  }

  // Multi-cluster stylized pine & oak trees framing left & right edges
  const trunk = mood === 'night' ? '#24171f' : '#5e3c2c'
  const oakA = mood === 'night' ? ['#295449', '#193632'] : mood === 'golden' ? ['#9cb36b', '#526b42'] : ['#7bd984', '#3d8f52']
  const oakB = mood === 'night' ? ['#3a6e5c', '#20453c'] : mood === 'golden' ? ['#d49c5d', '#875c3d'] : ['#a8f09c', '#52ad67']
  const pine = mood === 'night' ? ['#1d423b', '#122929'] : mood === 'golden' ? ['#58754e', '#364d36'] : ['#52ad67', '#2b6b45']

  const drawOak = (tx: number, ty: number, sc: number) => {
    bg.discD(tx, ty + 6 * sc, 30 * sc, 9 * sc, mix6(lawnBot, INK_D, 0.35))
    bg.rect(tx - 6 * sc, ty - 34 * sc, 12 * sc, 40 * sc, [mix6(trunk, '#8c624a', 0.25), trunk], INK_D)
    bg.line(tx - 2 * sc, ty - 30 * sc, tx - 2 * sc, ty + 2 * sc, mix6(trunk, '#000000', 0.2))
    bg.discD(tx + 8 * sc, ty - 44 * sc, 28 * sc, 23 * sc, oakA, INK_D)
    bg.discD(tx - 16 * sc, ty - 48 * sc, 21 * sc, 17 * sc, oakA, INK_D)
    bg.discD(tx - 2 * sc, ty - 62 * sc, 24 * sc, 20 * sc, oakB, INK_D)
    bg.discD(tx - 10 * sc, ty - 68 * sc, 12 * sc, 10 * sc, oakB[0])
  }
  const drawPine = (tx: number, ty: number, sc: number) => {
    bg.discD(tx, ty + 4 * sc, 18 * sc, 6 * sc, mix6(lawnBot, INK_D, 0.3))
    bg.rect(tx - 3 * sc, ty - 14 * sc, 6 * sc, 18 * sc, trunk)
    for (let t = 0; t < 3; t++) {
      const yB = ty - (12 + t * 18) * sc
      const half = (24 - t * 5) * sc
      const tri: [number, number][] = [[tx - half, yB], [tx + half, yB], [tx, yB - 28 * sc]]
      bg.polyRamp(tri, pine, 'y')
      bg.strokePoly(tri, INK_IN)
    }
  }
  drawPine(196, 326, 0.85)
  drawPine(768, 328, 0.9)
  drawOak(42, 336, 1.15)
  drawOak(124, 388, 0.82)
  drawOak(918, 338, 1.15)
  drawOak(842, 412, 0.86)
  drawPine(58, 470, 0.95)
  drawPine(904, 468, 1.0)

  // Flowering bushes & scattered garden wildflowers + grass tufts
  const blossomCols = ['#ff9ec4', '#ffe67a', '#fff8f0', '#ffb085']
  const bushes: [number, number, number][] = [[76, 362, 18], [166, 356, 14], [794, 364, 17], [876, 360, 15], [38, 520, 22], [918, 522, 24]]
  for (const [bx, by, r] of bushes) {
    bg.discD(bx, by, r, r * 0.62, oakA, INK_IN)
    bg.discD(bx - r * 0.35, by - r * 0.25, r * 0.55, r * 0.38, oakB)
    for (let f = 0; f < 4; f++) {
      const fx = bx + ((f * 13 + bx) % Math.max(8, r)) - r * 0.5
      const fy = by + ((f * 7 + by) % 10) - 6
      bg.rect(fx, fy, 2, 2, blossomCols[(bx + f) % blossomCols.length])
    }
  }
  for (let i = 0; i < 46; i++) {
    const gx = (i * 173 + 23) % WORLD_W
    const gy = 332 + ((i * 61) % 214)
    if (gx > 235 && gx < 735 && gy < 465) continue
    bg.line(gx, gy, gx - 2, gy - 4, mix6(lawnA, '#fff8eb', 0.22))
    bg.line(gx, gy, gx + 2, gy - 3, mix6(lawnBot, INK_D, 0.2))
    if (i % 3 === 0) bg.rect(gx + 3, gy - 2, 2, 2, blossomCols[i % blossomCols.length])
  }

  // Night fireflies OR golden pollen motes
  if (mood === 'night' || mood === 'golden') {
    const mote = mood === 'night' ? '#ffe885' : '#fff6c2'
    for (const [fx, fy] of [[92, 342], [186, 408], [64, 442], [818, 358], [892, 422], [752, 474], [244, 502], [682, 514]]) {
      bg.ditherGlow(fx, fy, 11, mote, '#ffbe55', 0.28)
      bg.rect(fx, fy, 2, 2, '#fffef0')
    }
  }

  bg.shadowBand([[0, 0], [WORLD_W, 0], [WORLD_W, WORLD_H], [0, WORLD_H]], rp.ao, 0.14)
}

function drawApartmentSkylineBg(
  bg: PxCore,
  mood: Mood,
  rp: ReturnType<typeof roomPal>,
) {
  // Multi-stop high-rise sky gradient gently tinted to harmonize with chosen palette
  const skyTop = mix6(mood === 'night' ? '#0b0c24' : mood === 'golden' ? '#7a4970' : '#5aa6e0', rp.bg, mood === 'night' ? 0.25 : 0.18)
  const skyMid = mix6(mood === 'night' ? '#1c1a45' : mood === 'golden' ? '#d97a6c' : '#a8d6f5', rp.bg, 0.22)
  const skyBot = mix6(mood === 'night' ? '#3d2c63' : mood === 'golden' ? '#ffd494' : '#f7f1e8', rp.bg, 0.26)
  bg.polyRamp([[0, 0], [WORLD_W, 0], [WORLD_W, 345], [0, 345]], [skyTop, skyMid, skyBot], 'y')
  bg.polyRamp([[0, 345], [WORLD_W, 345], [WORLD_W, WORLD_H], [0, WORLD_H]], [skyBot, rp.slab], 'y')

  if (mood === 'night') {
    bg.ditherGlow(138, 78, 84, '#4c4680', skyTop, 0.25)
    for (let i = 0; i < 48; i++) {
      const sx = (i * 193 + 29) % (WORLD_W - 20) + 10
      const sy = (i * 71 + 19) % 195 + 10
      bg.set(sx, sy, i % 4 === 0 ? '#fff6cf' : '#c9d4ff')
    }
    const bigStars: [number, number][] = [[64, 48], [284, 34], [612, 42], [798, 56], [902, 114]]
    for (const [sx, sy] of bigStars) {
      bg.rect(sx - 1, sy - 1, 2, 2, '#fff9db')
      bg.line(sx - 3, sy, sx + 3, sy, '#cfd6ff')
      bg.line(sx, sy - 3, sx, sy + 3, '#cfd6ff')
    }
    bg.discD(138, 78, 26, 26, ['#fffbe0', '#ffe38c'])
    bg.discD(149, 71, 22, 22, skyTop)
  } else {
    // Sun / sunset glow + high-altitude cloud streaks
    const sunX = mood === 'golden' ? 210 : 792
    const sunY = mood === 'golden' ? 212 : 84
    bg.ditherGlow(sunX, sunY, mood === 'golden' ? 132 : 90, '#fff7cc', mood === 'golden' ? '#ff9e6e' : '#fff5c2', 0.34)
    bg.discD(sunX, sunY, mood === 'golden' ? 30 : 22, mood === 'golden' ? 30 : 22, ['#fffef0', mood === 'golden' ? '#ffc266' : '#ffe899'])
    const hi = mood === 'golden' ? '#ffe8bf' : '#ffffff'
    const mid = mood === 'golden' ? '#ffc29e' : '#e6f2fa'
    const sh = mood === 'golden' ? '#d98880' : '#bdd6eb'
    drawCloud(bg, 152, 88, 44, hi, mid, sh)
    drawCloud(bg, 314, 140, 28, hi, mid, sh)
    drawCloud(bg, 738, 74, 42, hi, mid, sh)
    drawCloud(bg, 872, 136, 30, hi, mid, sh)
  }

  // LAYER A: Far misty skyscrapers, spires, stepped Art-Deco crowns & red aviation beacons
  const farCol = mix6(mood === 'night' ? '#25214d' : mood === 'golden' ? '#b06d7a' : '#adc6db', rp.bg, 0.2)
  const midCol = mix6(mood === 'night' ? '#1c193d' : mood === 'golden' ? '#8c5468' : '#85a6c2', rp.bg, 0.16)
  const nearCol = mix6(mood === 'night' ? '#14122e' : mood === 'golden' ? '#633c54' : '#5e7fa0', rp.bg, 0.14)
  const nearEdge = mix6(nearCol, '#ffffff', 0.14)
  const winWarm = mood === 'night' ? '#ffe082' : mood === 'golden' ? '#ffefad' : '#dff2ff'
  const winCool = mood === 'night' ? '#7cdcf5' : mood === 'golden' ? '#ffc7a3' : '#b8d7f0'
  const winDark = mix6(nearCol, '#000000', 0.26)
  const beacon = '#ff5c6c'

  const farTowers: [number, number, number, 'spire' | 'step' | 'flat'][] = [
    [0, 206, 56, 'flat'], [58, 156, 48, 'spire'], [110, 214, 52, 'step'], [166, 138, 60, 'spire'],
    [232, 194, 48, 'flat'], [286, 232, 54, 'step'], [626, 218, 52, 'flat'], [684, 178, 56, 'step'],
    [746, 128, 62, 'spire'], [814, 186, 54, 'flat'], [874, 148, 52, 'spire'], [928, 212, 34, 'flat'],
  ]
  for (const [tx, ty, tw, crown] of farTowers) {
    bg.rect(tx, ty, tw, WORLD_H - ty, farCol)
    if (crown === 'step') {
      bg.rect(tx + 8, ty - 14, tw - 16, 14, farCol)
      bg.rect(tx + 18, ty - 24, tw - 36, 10, farCol)
    } else if (crown === 'spire') {
      bg.rect(tx + 10, ty - 12, tw - 20, 12, farCol)
      bg.line(tx + tw / 2, ty - 12, tx + tw / 2, ty - 44, farCol)
      bg.rect(tx + tw / 2 - 1, ty - 46, 3, 3, beacon)
    }
  }

  // Soft horizon mist separating far and mid skylines
  const mist = mix6(skyBot, '#ffffff', mood === 'night' ? 0.08 : 0.35)
  bg.shadowBand([[0, 210], [WORLD_W, 210], [WORLD_W, 330], [0, 330]], mist, 0.24)

  // LAYER B: Mid-ground buildings with rooftop water towers, AC penthouses & subtle glow signs
  const midTowers: [number, number, number][] = [
    [12, 232, 68], [88, 194, 62], [158, 248, 64], [228, 224, 58],
    [662, 234, 64], [734, 198, 66], [808, 228, 62], [878, 184, 72],
  ]
  for (const [tx, ty, tw] of midTowers) {
    bg.rect(tx, ty, tw, WORLD_H - ty, midCol, INK_IN)
    // Rooftop mechanical unit + occasional water tank
    bg.rect(tx + 10, ty - 10, 20, 10, mix6(midCol, '#000000', 0.14))
    if (tx % 3 === 0) {
      bg.rect(tx + tw - 20, ty - 12, 2, 12, INK_IN)
      bg.rect(tx + tw - 12, ty - 12, 2, 12, INK_IN)
      bg.rect(tx + tw - 22, ty - 22, 14, 11, mix6(midCol, '#c98a5b', 0.35), INK_IN)
    }
    if (mood === 'night' || mood === 'golden') {
      bg.rect(tx + 6, ty + 8, tw - 12, 5, tx % 2 === 0 ? '#5cf7ed' : '#ff94b8')
    }
    for (let wy = ty + 20; wy < WORLD_H - 18; wy += 16) {
      for (let wx = tx + 8; wx < tx + tw - 10; wx += 11) {
        const seed = (wx * 13 + wy * 7) % 11
        bg.rect(wx, wy, 5, 7, seed < 3 ? winWarm : seed === 4 ? winCool : mix6(midCol, '#000000', 0.2))
      }
    }
  }

  // LAYER C: Near hero apartment towers flanking left & right with recessed balconies & multi-tone windows
  const nearTowers: [number, number, number][] = [
    [0, 266, 86], [92, 224, 74], [172, 286, 72],
    [714, 276, 76], [796, 212, 82], [884, 256, 76],
  ]
  for (const [tx, ty, tw] of nearTowers) {
    bg.rect(tx, ty, tw, WORLD_H - ty, [nearEdge, nearCol], INK_D)
    // Crisp parapet trim & vertical architectural highlight edge
    bg.line(tx + 2, ty + 2, tx + tw - 2, ty + 2, farCol)
    bg.line(tx + 3, ty + 4, tx + 3, WORLD_H - 1, nearEdge)
    // Rooftop antenna / beacon
    bg.line(tx + tw - 18, ty, tx + tw - 18, ty - 26, INK_D)
    bg.rect(tx + tw - 19, ty - 28, 3, 3, beacon)
    // Window grid + horizontal balcony slab stripes
    for (let wy = ty + 16; wy < WORLD_H - 14; wy += 20) {
      bg.line(tx + 2, wy + 12, tx + tw - 2, wy + 12, mix6(nearCol, '#000000', 0.35))
      for (let wx = tx + 10; wx < tx + tw - 14; wx += 15) {
        const seed = (wx * 11 + wy * 17) % 13
        const wCol = seed < 4 ? winWarm : seed < 6 ? winCool : winDark
        bg.rect(wx, wy, 7, 9, wCol)
        if (wCol === winWarm) bg.line(wx, wy, wx + 6, wy, '#fffef0')
      }
    }
  }

  // Soft city bokeh lights twinkling along the low horizon
  const bokehCols = mood === 'night' ? ['#ffe082', '#70f5e8', '#ff8cb8'] : mood === 'golden' ? ['#ffd994', '#ff9e80', '#fff2c2'] : ['#ffffff', '#d9efff']
  for (const [bx, by, br] of [[42, 488, 9], [118, 512, 12], [216, 496, 8], [748, 504, 11], [834, 486, 10], [916, 514, 12]]) {
    bg.ditherGlow(bx, by, br * 2.2, bokehCols[bx % bokehCols.length], rp.bg, 0.28)
    bg.discD(bx, by, br * 0.55, br * 0.55, bokehCols[(bx + by) % bokehCols.length])
  }

  bg.shadowBand([[0, 0], [WORLD_W, 0], [WORLD_W, WORLD_H], [0, WORLD_H]], rp.ao, 0.14)
}

function pointInPoly(px: number, py: number, poly: readonly [number, number][]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Computes vertical golden light-wall quads strictly along the back-facing wall edges (`b.x > a.x`). */
function getBackWallEdges(screenPts: [number, number][]): [[number, number], [number, number]][] {
  const edges: [[number, number], [number, number]][] = []
  for (let i = 0; i < screenPts.length; i++) {
    const a = screenPts[i]
    const b = screenPts[(i + 1) % screenPts.length]
    if (b[0] > a[0]) edges.push([a, b])
  }
  return edges
}

function drawWallSeg(
  px: PxCore,
  I: (gx: number, gy: number, z?: number) => [number, number],
  rp: ReturnType<typeof roomPal>,
  gx: number,
  gy: number,
  w: number,
  d: number,
  h: number,
  hasPrev: boolean,
  hasNext: boolean,
) {
  const fL: [number, number][] = [I(gx, gy + d, 0), I(gx + w, gy + d, 0), I(gx + w, gy + d, h), I(gx, gy + d, h)]
  const fR: [number, number][] = [I(gx + w, gy, 0), I(gx + w, gy + d, 0), I(gx + w, gy + d, h), I(gx + w, gy, h)]
  const fT: [number, number][] = [I(gx, gy, h), I(gx + w, gy, h), I(gx + w, gy + d, h), I(gx, gy + d, h)]
  const horiz = w > d
  px.polyRamp(fL, rp.wallL, 'y')
  px.polyRamp(fR, rp.wallR, 'y')
  px.polyRamp(fT, rp.cap)
  if (horiz) {
    px.line(...fL[0], ...fL[1], INK_D)
    px.line(...fL[2], ...fL[3], INK_D)
    px.line(...fT[0], ...fT[1], INK_D)
    px.line(...fT[2], ...fT[3], INK_D)
    if (!hasPrev) {
      px.line(...fL[3], ...fL[0], INK_D)
      px.line(...fT[3], ...fT[0], INK_D)
    }
    if (!hasNext) {
      px.line(...fR[0], ...fR[1], INK_D)
      px.line(...fR[2], ...fR[3], INK_D)
      px.line(...fR[0], ...fR[3], INK_D)
      px.line(...fR[1], ...fR[2], INK_D)
      px.line(...fT[1], ...fT[2], INK_D)
    }
  } else {
    px.line(...fR[0], ...fR[1], INK_D)
    px.line(...fR[2], ...fR[3], INK_D)
    px.line(...fT[1], ...fT[2], INK_D)
    px.line(...fT[3], ...fT[0], INK_D)
    if (!hasPrev) {
      px.line(...fR[0], ...fR[3], INK_D)
      px.line(...fT[0], ...fT[1], INK_D)
    }
    if (!hasNext) {
      px.line(...fL[0], ...fL[1], INK_D)
      px.line(...fL[2], ...fL[3], INK_D)
      px.line(...fL[3], ...fL[0], INK_D)
      px.line(...fL[1], ...fL[2], INK_D)
      px.line(...fT[2], ...fT[3], INK_D)
    }
  }
}

export function Dollhouse({
  homeType,
  mood,
  palette,
  theme = 'japandi',
  itemColors,
  lightsOn = true,
  lightingTuning,
  lightingOverlay,
  focusedRoom,
  onFocusRoom,
  placed,
  index,
  justPlaced = null,
  onSpotClick,
  showGrid = true,
  interactive = true,
  moveMode = false,
  fixtures: fixturesProp,
  onFixturesChange,
  spotCoordsOverride,
  playerPos,
}: DollhouseProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const bgRef = useRef<HTMLCanvasElement>(null)
  const backRef = useRef<HTMLCanvasElement>(null)
  const floorRef = useRef<HTMLCanvasElement>(null)
  const furnRef = useRef<HTMLCanvasElement>(null)
  const lightRef = useRef<HTMLCanvasElement>(null)
  const liftRef = useRef<HTMLCanvasElement>(null)

  const plan = HOUSE_PLANS[homeType]
  const coords = spotCoordsOverride ?? SPOT_COORDS[homeType]
  const defaultFixtureMap = useMemo(() => new Map(defaultFixtures(homeType).map(f => [f.id, f])), [homeType])

  const [localFixtures, setLocalFixtures] = useState<Record<HomeType, GridItem[]>>(() => ({
    house: defaultFixtures('house'),
    apartment: defaultFixtures('apartment'),
  }))
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [hoverTile, setHoverTile] = useState<[number, number] | null>(null)
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null)
  const [mouseIdle, setMouseIdle] = useState(false)
  const idleTimerRef = useRef<number | null>(null)

  const wakeLabels = () => {
    setMouseIdle(false)
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current)
    idleTimerRef.current = window.setTimeout(() => setMouseIdle(true), 1600)
  }

  useEffect(() => {
    if (!interactive) return
    idleTimerRef.current = window.setTimeout(() => setMouseIdle(true), 2200)
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current)
    }
  }, [interactive])

  const fixtures = fixturesProp ?? localFixtures[homeType]
  const activePickedId = moveMode && pickedId && fixtures.some(f => f.id === pickedId) ? pickedId : null

  const spriteCache = useMemo(
    () => ({
      sofa: buildSprite('sofa', palette, mood),
      shelf: buildSprite('shelf', palette, mood),
      tv: buildSprite('tv', palette, mood),
      speakers: buildSprite('speakers', palette, mood),
      avatar: buildSprite('avatar', palette, mood),
    }),
    [palette, mood],
  )

  useEffect(() => {
    if (!interactive) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (activePickedId) {
        setPickedId(null)
        return
      }
      if (focusedRoom) onFocusRoom(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interactive, focusedRoom, activePickedId, onFocusRoom])

  // Stable memo tracking only bought/recolored/moved rugs so non-rug purchases never redraw floor/furniture canvases
  const rugSpecs = useMemo(() => {
    const out: { spotId: string; zone: string; coord: SpotCoord; product: Product; colorOverride?: string }[] = []
    for (const s of SPOTS) {
      const p = placed[s.id] ? index[placed[s.id]] : undefined
      if (!p || p.cat !== 'rug') continue
      const c = coords[s.id]
      if (!c) continue
      out.push({ spotId: s.id, zone: c.zone ?? s.room, coord: c, product: p, colorOverride: itemColors?.[s.id] })
    }
    return out
  }, [placed, index, coords, itemColors])

  useEffect(() => {
    const bgCv = bgRef.current
    const backCv = backRef.current
    const floorCv = floorRef.current
    const furnCv = furnRef.current
    if (!bgCv || !backCv || !floorCv || !furnCv) return

    const bgCtx = bgCv.getContext('2d')
    const bCtx = backCv.getContext('2d')
    const flCtx = floorCv.getContext('2d')
    const fuCtx = furnCv.getContext('2d')
    if (!bgCtx || !bCtx || !flCtx || !fuCtx) return

    const bgCore = createPxCore(WORLD_W, WORLD_H)
    const backW = createPxCore(WORLD_W, WORLD_H)
    const floorC = createPxCore(WORLD_W, WORLD_H)

    const pal = getPalette(palette, mood)
    const rp = roomPal(mood, theme, palette)
    const I = (gx: number, gy: number, z = 0): [number, number] => tileToScreen(plan, gx, gy, z)
    const WH = plan.wallH
    const mx = plan.gw
    const my = plan.gd
    const wt = 0.25

    // LAYER 0: RICHLY DETAILED PIXEL-ART BACKDROP (rendered on its own subtly blurred canvas!)
    if (homeType === 'apartment') drawApartmentSkylineBg(bgCore, mood, rp)
    else drawHouseYardBg(bgCore, mood, rp)

    // LAYER 1: 2 FULL BACK EXTERIOR WALLS (Cozy Lived-In: stripes + baseboards + curtains + mullions!)
    const bl = plan.backLeftEnd
    const br = plan.backRightEnd
    backW.polyRamp([I(0, 0, 0), I(0, bl, 0), I(0, bl, WH), I(0, 0, WH)], rp.wallL, 'y')
    for (let gy = 0.5; gy < bl; gy += 1) {
      backW.line(...I(0, gy, 6), ...I(0, gy, WH - 2), rp.stripe)
    }
    backW.polyRamp([I(0, 0, 0), I(0, bl, 0), I(0, bl, 6), I(0, 0, 6)], rp.trim)
    backW.polyRamp([I(-0.25, 0, WH), I(0, 0, WH), I(0, bl, WH), I(-0.25, bl, WH)], rp.trim)
    backW.strokePoly([I(0, 0, 0), I(0, bl, 0), I(0, bl, WH), I(0, 0, WH)], INK_D)

    backW.polyRamp([I(0, 0, 0), I(br, 0, 0), I(br, 0, WH), I(0, 0, WH)], rp.wallR, 'y')
    for (let gx = 0.5; gx < br; gx += 1) {
      backW.line(...I(gx, 0, 6), ...I(gx, 0, WH - 2), rp.stripe)
    }
    backW.polyRamp([I(0, 0, 0), I(br, 0, 0), I(br, 0, 6), I(0, 0, 6)], rp.trim)
    backW.polyRamp([I(0, -0.25, WH), I(br, -0.25, WH), I(br, 0, WH), I(0, 0, WH)], rp.trim)
    backW.strokePoly([I(0, 0, 0), I(br, 0, 0), I(br, 0, WH), I(0, 0, WH)], INK_D)

    for (const wn of plan.windows) {
      if (wn.wall === 'left' && wn.gy0 !== undefined && wn.gy1 !== undefined) {
        const zMid = (wn.z0 + wn.z1) / 2
        const yMid = (wn.gy0 + wn.gy1) / 2
        backW.polyRamp([I(0, wn.gy0, wn.z0), I(0, wn.gy1, wn.z0), I(0, wn.gy1, wn.z1), I(0, wn.gy0, wn.z1)], rp.win, 'y')
        backW.strokePoly([I(0, wn.gy0, wn.z0), I(0, wn.gy1, wn.z0), I(0, wn.gy1, wn.z1), I(0, wn.gy0, wn.z1)], INK_D)
        backW.line(...I(0, yMid, wn.z0), ...I(0, yMid, wn.z1), '#fff8eb')
        backW.line(...I(0, wn.gy0, zMid), ...I(0, wn.gy1, zMid), '#fff8eb')
        backW.line(...I(0.15, wn.gy0 - 0.1, wn.z0 - 1), ...I(0.15, wn.gy1 + 0.1, wn.z0 - 1), pal.woodL[0])
        const cL: [number, number][] = [I(0, wn.gy0 - 0.35, wn.z0 - 2), I(0, wn.gy0 + 0.25, wn.z0 - 2), I(0, wn.gy0 + 0.25, wn.z1 + 2), I(0, wn.gy0 - 0.35, wn.z1 + 2)]
        const cR: [number, number][] = [I(0, wn.gy1 - 0.25, wn.z0 - 2), I(0, wn.gy1 + 0.35, wn.z0 - 2), I(0, wn.gy1 + 0.35, wn.z1 + 2), I(0, wn.gy1 - 0.25, wn.z1 + 2)]
        backW.polyRamp(cL, rp.curt, 'y')
        backW.polyRamp(cR, rp.curt, 'y')
        backW.strokePoly(cL, INK_IN)
        backW.strokePoly(cR, INK_IN)
      } else if (wn.gx0 !== undefined && wn.gx1 !== undefined) {
        const zMid = (wn.z0 + wn.z1) / 2
        const xMid = (wn.gx0 + wn.gx1) / 2
        backW.polyRamp([I(wn.gx0, 0, wn.z0), I(wn.gx1, 0, wn.z0), I(wn.gx1, 0, wn.z1), I(wn.gx0, 0, wn.z1)], rp.win, 'y')
        backW.strokePoly([I(wn.gx0, 0, wn.z0), I(wn.gx1, 0, wn.z0), I(wn.gx1, 0, wn.z1), I(wn.gx0, 0, wn.z1)], INK_D)
        backW.line(...I(xMid, 0, wn.z0), ...I(xMid, 0, wn.z1), '#fff8eb')
        backW.line(...I(wn.gx0, 0, zMid), ...I(wn.gx1, 0, zMid), '#fff8eb')
        backW.line(...I(wn.gx0 - 0.1, 0.15, wn.z0 - 1), ...I(wn.gx1 + 0.1, 0.15, wn.z0 - 1), pal.woodL[0])
        const cL: [number, number][] = [I(wn.gx0 - 0.3, 0, wn.z0 - 2), I(wn.gx0 + 0.25, 0, wn.z0 - 2), I(wn.gx0 + 0.25, 0, wn.z1 + 2), I(wn.gx0 - 0.3, 0, wn.z1 + 2)]
        const cR: [number, number][] = [I(wn.gx1 - 0.25, 0, wn.z0 - 2), I(wn.gx1 + 0.3, 0, wn.z0 - 2), I(wn.gx1 + 0.3, 0, wn.z1 + 2), I(wn.gx1 - 0.25, 0, wn.z1 + 2)]
        backW.polyRamp(cL, rp.curt, 'y')
        backW.polyRamp(cR, rp.curt, 'y')
        backW.strokePoly(cL, INK_IN)
        backW.strokePoly(cR, INK_IN)
      }
    }

    // LAYER 2: PER-TILE FLOOR SLABS (alternating dithered wood planks, AO shadow bands & fringed rug!)
    const isSolid = (gx: number, gy: number) => {
      const t = plan.tiles[gy]?.[gx]
      return t !== undefined && t !== 'empty'
    }
    const gridCol = showGrid ? (mood === 'night' || theme === 'lofi' ? '#3d3054' : rp.tileLine) : rp.tileLine
    const outFloorA: [string, string] = plan.outdoorKind === 'yard' ? rp.deck : ['#d6d0dc', '#b8aebf']
    const outFloorB: [string, string] = plan.outdoorKind === 'yard' ? rp.deck2 : ['#c7bfd1', '#aba1b5']

    // Subtle diorama ground shadow beneath the slab
    floorC.shadowUnderlay([I(-0.4, my + 0.3, -18), I(mx + 0.4, my + 0.3, -18), I(mx + 0.5, 0.2, -18), I(-0.4, 0.2, -18)], rp.ao, 0.26)

    for (let gy = 0; gy < my; gy++) {
      for (let gx = 0; gx < mx; gx++) {
        const t = plan.tiles[gy]?.[gx]
        if (!t || t === 'empty') continue
        const quad: [number, number][] = [I(gx, gy), I(gx + 1, gy), I(gx + 1, gy + 1), I(gx, gy + 1)]
        if (t === 'bath') {
          floorC.polyRamp(quad, (gx + gy) % 2 === 0 ? rp.bathA : rp.bathB)
        } else if (t === 'kitchen') {
          floorC.polyRamp(quad, rp.floorK, 'diag')
        } else if (t === 'bedroom' || t === 'closet') {
          floorC.polyRamp(quad, gx % 2 === 0 ? rp.floorB : rp.floorB2, 'diag')
        } else if (t === 'outdoor') {
          const isBackYard = homeType === 'house' && gx >= 11 && gy < 4
          if (isBackYard) {
            const gA: [string, string] = [rp.grass[0], rp.grass[1]]
            const gB: [string, string] = [mix6(rp.grass[0], '#1f3824', 0.14), mix6(rp.grass[1], '#14261a', 0.14)]
            floorC.polyRamp(quad, (gx + gy) % 2 === 0 ? gA : gB, 'diag')
            // Subtle pixel grass tufts & tiny clover specks
            const [tx, ty] = I(gx + 0.5, gy + 0.5)
            const tuft = mix6(rp.grass[0], '#f2ffe0', 0.28)
            floorC.line(tx - 4, ty + 2, tx - 5, ty - 1, tuft)
            floorC.line(tx - 4, ty + 2, tx - 2, ty - 1, tuft)
            if ((gx + gy) % 3 === 0) {
              floorC.line(tx + 7, ty - 3, tx + 6, ty - 6, tuft)
              floorC.line(tx + 7, ty - 3, tx + 9, ty - 5, tuft)
            }
            if ((gx * 7 + gy * 11) % 5 === 0) floorC.set(tx + 1, ty + 4, '#fff2a6')
          } else {
            floorC.polyRamp(quad, gy % 2 === 0 ? outFloorA : outFloorB, 'diag')
          }
        } else {
          floorC.polyRamp(quad, gx % 2 === 0 ? rp.floorL : rp.floorL2, 'diag')
        }
        // Subtle wood plank seam across plank floors (skip grass backyard!)
        if (t !== 'bath' && t !== 'kitchen' && !(homeType === 'house' && t === 'outdoor' && gx >= 11 && gy < 4)) {
          floorC.line(...I(gx + 0.5, gy), ...I(gx + 0.5, gy + 1), rp.tileLine)
        }
        // Subtle slab thickness on any front-facing exposed edge
        if (!isSolid(gx, gy + 1)) {
          const sL: [number, number][] = [I(gx, gy + 1, 0), I(gx + 1, gy + 1, 0), I(gx + 1, gy + 1, -14), I(gx, gy + 1, -14)]
          floorC.polyRamp(sL, [rp.slab, INK_D], 'y')
          floorC.strokePoly(sL, INK_D)
        }
        if (!isSolid(gx + 1, gy)) {
          const sR: [number, number][] = [I(gx + 1, gy, 0), I(gx + 1, gy + 1, 0), I(gx + 1, gy + 1, -14), I(gx + 1, gy, -14)]
          floorC.polyRamp(sR, [rp.cap, INK_D], 'y')
          floorC.strokePoly(sR, INK_D)
        }
        floorC.strokePoly(quad, gridCol)
      }
    }

    // Soft AO shadow bands where the full back walls meet the floor
    floorC.shadowBand([I(0, 0), I(0.65, 0), I(0.65, bl), I(0, bl)], rp.ao, 0.28)
    floorC.shadowBand([I(0, 0), I(br, 0), I(br, 0.65), I(0, 0.65)], rp.ao, 0.28)

    // Fringed woven rug with inner border
    const [rx0, ry0, rx1, ry1] = plan.rugRect
    floorC.polyRamp([I(rx0, ry0), I(rx1, ry0), I(rx1, ry1), I(rx0, ry1)], pal.priM, 'diag')
    floorC.strokePoly([I(rx0, ry0), I(rx1, ry0), I(rx1, ry1), I(rx0, ry1)], pal.priD[0])
    floorC.polyRamp([I(rx0 + 0.28, ry0 + 0.28), I(rx1 - 0.28, ry0 + 0.28), I(rx1 - 0.28, ry1 - 0.28), I(rx0 + 0.28, ry1 - 0.28)], pal.priT, 'diag')
    for (let u = rx0 + 0.25; u <= rx1 - 0.2; u += 0.45) {
      floorC.line(...I(u, ry1), ...I(u, ry1 + 0.18), rp.fringe)
      floorC.line(...I(u, ry0), ...I(u, ry0 - 0.18), rp.fringe)
    }

    if (plan.deckRect) {
      const [dx0, dy0, dx1, dy1] = plan.deckRect
      for (let gx = Math.floor(dx0); gx < Math.ceil(dx1); gx++) {
        const xA = Math.max(dx0, gx)
        const xB = Math.min(dx1, gx + 1)
        floorC.polyRamp([I(xA, dy0), I(xB, dy0), I(xB, dy1), I(xA, dy1)], gx % 2 === 0 ? rp.deck : rp.deck2, 'diag')
        floorC.line(...I(xA, dy0), ...I(xA, dy1), rp.tileLine)
      }
      floorC.strokePoly([I(dx0, dy0), I(dx1, dy0), I(dx1, dy1), I(dx0, dy1)], INK_IN)
    }

    // LAYER 3: UNIFIED KAHN TOPOLOGICAL DEPTH SORT (FIXTURES + SEAMLESS HALF-WALLS)
    const nodes: SceneNode[] = fixtures.map(it => {
      const fp = itemFootprint(it)
      return {
        id: it.id,
        kind: 'item',
        it,
        gx: it.gx,
        gy: it.gy,
        w: fp.w,
        d: fp.d,
      }
    })

    let wallIdx = 0
    for (const w of plan.walls) {
      if (w.axis === 'x') {
        for (let y = w.a; y < w.b; y += 1) {
          nodes.push({
            id: `wx_${wallIdx++}`,
            kind: 'wall',
            style: w.style,
            gx: w.pos - wt / 2,
            gy: y,
            w: wt,
            d: Math.min(1, w.b - y),
            h: w.h,
            hasPrev: y > w.a,
            hasNext: y + 1 < w.b,
          })
        }
      } else {
        for (let x = w.a; x < w.b; x += 1) {
          nodes.push({
            id: `wy_${wallIdx++}`,
            kind: 'wall',
            style: w.style,
            gx: x,
            gy: w.pos - wt / 2,
            w: Math.min(1, w.b - x),
            d: wt,
            h: w.h,
            hasPrev: x > w.a,
            hasNext: x + 1 < w.b,
          })
        }
      }
    }

    const isBalcony = plan.outdoorKind === 'balcony'
    const rH = isBalcony ? 18 : 11
    const railStyle = isBalcony ? 'railGlass' : 'railWood'
    if (plan.rail) {
      for (let x = plan.rail.x0; x < plan.rail.x1; x += 1) {
        nodes.push({
          id: `rx_${wallIdx++}`,
          kind: 'wall',
          style: railStyle,
          gx: x,
          gy: plan.rail.y - 0.08,
          w: 1,
          d: 0.16,
          h: rH,
          hasPrev: x > plan.rail.x0,
          hasNext: x + 1 < plan.rail.x1,
        })
      }
      for (let y = plan.rail.y0; y < plan.rail.y1; y += 1) {
        nodes.push({
          id: `ry_${wallIdx++}`,
          kind: 'wall',
          style: railStyle,
          gx: plan.rail.x - 0.08,
          gy: y,
          w: 0.16,
          d: 1,
          h: rH,
          hasPrev: y > plan.rail.y0,
          hasNext: y + 1 < plan.rail.y1,
        })
      }
    }

    const sorted = topoSortBoxes(nodes, I)
    fuCtx.imageSmoothingEnabled = false
    fuCtx.clearRect(0, 0, WORLD_W, WORLD_H)
    const wallAlpha = focusedRoom ? 0.28 : 1.0

    // Reuse one scratch pixel buffer + one offscreen canvas across the entire loop!
    const scratch = createPxCore(WORLD_W, WORLD_H)
    const tmpCv = document.createElement('canvas')
    tmpCv.width = WORLD_W
    tmpCv.height = WORLD_H
    const tctx = tmpCv.getContext('2d')

    const drawFixture = (it: GridItem) =>
      drawFixtureToPx(scratch, I, it, pal, rp, mood, spriteCache)

    const liftedItems: GridItem[] = []
    const focusZone = focusedRoom && !moveMode && interactive ? plan.rooms[focusedRoom] : undefined

    for (const node of sorted) {
      scratch.buf.fill(null)
      if (node.kind === 'wall') {
        if (node.style === 'door') {
          const dPts: [number, number][] = [
            I(node.gx, node.gy, 0),
            I(node.gx + node.w, node.gy, 0),
            I(node.gx + node.w, node.gy + node.d, 0),
            I(node.gx, node.gy + node.d, 0),
          ]
          scratch.polyRamp(dPts, pal.accT, 'x')
          scratch.strokePoly(dPts, INK_D)
        } else if (node.style === 'glass') {
          const gPts: [number, number][] = [
            I(node.gx, node.gy, 0),
            I(node.gx + node.w, node.gy, 0),
            I(node.gx + node.w, node.gy, node.h),
            I(node.gx, node.gy, node.h),
          ]
          scratch.polyRamp(gPts, rp.glass, 'diag')
          scratch.line(...gPts[0], ...gPts[1], INK_D)
          scratch.line(...gPts[2], ...gPts[3], INK_D)
          if (!node.hasPrev) scratch.line(...gPts[3], ...gPts[0], INK_D)
          if (!node.hasNext) scratch.line(...gPts[1], ...gPts[2], INK_D)
        } else if (node.style === 'railGlass') {
          // Modern condo balcony railing: low curb, slim metal posts, translucent glass panel & top handrail
          const horiz = node.w > node.d
          const p0 = I(node.gx, node.gy, 0)
          const p1 = horiz ? I(node.gx + node.w, node.gy, 0) : I(node.gx, node.gy + node.d, 0)
          const p2 = horiz ? I(node.gx + node.w, node.gy, node.h) : I(node.gx, node.gy + node.d, node.h)
          const p3 = I(node.gx, node.gy, node.h)
          const c1 = horiz ? I(node.gx + node.w, node.gy, 3) : I(node.gx, node.gy + node.d, 3)
          const c0 = I(node.gx, node.gy, 3)
          const metal = mood === 'night' ? '#36324d' : '#3a4254'
          scratch.polyRamp([c0, c1, p2, p3], rp.glass, 'diag', 0.65)
          // Subtle glass sheen diagonal streak
          const midA = horiz ? I(node.gx + node.w * 0.28, node.gy, 5) : I(node.gx, node.gy + node.d * 0.28, 5)
          const midB = horiz ? I(node.gx + node.w * 0.68, node.gy, node.h - 2) : I(node.gx, node.gy + node.d * 0.68, node.h - 2)
          scratch.line(...midA, ...midB, '#eef9ff')
          // Concrete curb + top steel handrail + end posts
          scratch.polyRamp([p0, p1, c1, c0], [rp.cap, rp.trim], 'y')
          scratch.line(...p0, ...p1, INK_D)
          scratch.line(...c0, ...c1, INK_IN)
          scratch.line(...p3, ...p2, metal)
          scratch.line(p3[0], p3[1] - 1, p2[0], p2[1] - 1, '#9ab2c9')
          scratch.line(p3[0], p3[1] - 2, p2[0], p2[1] - 2, INK_D)
          scratch.line(...p0, ...p3, metal)
          scratch.line(...p1, ...p2, metal)
          if (!node.hasPrev) scratch.line(p0[0] + (horiz ? 1 : -1), p0[1], p3[0] + (horiz ? 1 : -1), p3[1], INK_D)
          if (!node.hasNext) scratch.line(p1[0] + (horiz ? -1 : 1), p1[1], p2[0] + (horiz ? -1 : 1), p2[1], INK_D)
        } else if (node.style === 'railWood') {
          const horiz = node.w > node.d
          const p0 = I(node.gx, node.gy, 0)
          const p1 = horiz ? I(node.gx + node.w, node.gy, 0) : I(node.gx, node.gy + node.d, 0)
          const p2 = horiz ? I(node.gx + node.w, node.gy, node.h) : I(node.gx, node.gy + node.d, node.h)
          const p3 = I(node.gx, node.gy, node.h)
          scratch.polyRamp([p0, p1, p2, p3], [rp.deck[0], rp.deck[1]], 'y')
          scratch.line(...p0, ...p1, INK_D)
          scratch.line(...p2, ...p3, INK_D)
          if (!node.hasPrev) scratch.line(...p3, ...p0, INK_D)
          if (!node.hasNext) scratch.line(...p1, ...p2, INK_D)
        } else {
          drawWallSeg(scratch, I, rp, node.gx, node.gy, node.w, node.d, node.h, node.hasPrev, node.hasNext)
        }
        if (tctx) {
          tctx.clearRect(0, 0, WORLD_W, WORLD_H)
          blitFast(tctx, scratch.buf, WORLD_W, WORLD_H, 1)
          fuCtx.globalAlpha = wallAlpha
          fuCtx.drawImage(tmpCv, 0, 0)
          fuCtx.globalAlpha = 1
        }
        continue
      }

      const it = node.it
      const fp = itemFootprint(it)
      if (focusZone && pointInPoly(it.gx + fp.w * 0.5, it.gy + fp.d * 0.5, focusZone.poly)) {
        liftedItems.push(it)
      }
      drawFixture(it)

      if (tctx) {
        tctx.clearRect(0, 0, WORLD_W, WORLD_H)
        blitFast(tctx, scratch.buf, WORLD_W, WORLD_H, 1)
        fuCtx.drawImage(tmpCv, 0, 0)
      }
    }

    blitFast(bgCtx, bgCore.buf, WORLD_W, WORLD_H, 1)
    blitFast(bCtx, backW.buf, WORLD_W, WORLD_H, 1)
    blitFast(flCtx, floorC.buf, WORLD_W, WORLD_H, 1)

    // Subtle base tint over furniture; the carved destination-out darkness mask handles deep shadows cleanly!
    applyCanvasMoodWash(fuCtx, WORLD_W, WORLD_H, mood, 1.0)

    // Populate lifted room canvas strictly from the room's own floor polygon + its own tile-owned fixtures!
    const liftCv = liftRef.current
    const lCtx = liftCv?.getContext('2d')
    if (liftCv && lCtx) {
      if (liftCv.width !== WORLD_W || liftCv.height !== WORLD_H) {
        liftCv.width = WORLD_W
        liftCv.height = WORLD_H
      }
      lCtx.clearRect(0, 0, WORLD_W, WORLD_H)
      if (focusZone && tctx) {
        const sPts = focusZone.poly.map(([gx, gy]) => tileToScreen(plan, gx, gy, 0))
        tctx.clearRect(0, 0, WORLD_W, WORLD_H)
        tctx.globalCompositeOperation = 'source-over'
        tctx.fillStyle = '#ffffff'
        tctx.beginPath()
        sPts.forEach(([x, y], i) => {
          if (i === 0) tctx.moveTo(x, y)
          else tctx.lineTo(x, y)
        })
        tctx.closePath()
        tctx.fill()
        tctx.globalCompositeOperation = 'source-in'
        tctx.drawImage(floorCv, 0, 0)
        tctx.globalCompositeOperation = 'source-over'
        lCtx.imageSmoothingEnabled = false
        lCtx.drawImage(tmpCv, 0, 0)

        // Draw bought rugs belonging to the lifted room right ON the lifted floor, BELOW lifted furniture!
        if (focusedRoom) {
          for (const rs of rugSpecs) {
            if (rs.zone !== focusedRoom) continue
            const built = buildSpotUpgradeSprite({
              plan,
              homeType,
              spotId: rs.spotId,
              zone: rs.zone,
              coord: rs.coord,
              product: rs.product,
              mood,
              lightsOn: true,
              colorOverride: rs.colorOverride,
              wallSide: wallSideForSpot(homeType, rs.spotId, rs.coord),
            })
            tctx.clearRect(0, 0, WORLD_W, WORLD_H)
            blitFast(tctx, built.sprite.buf, built.sprite.w, built.sprite.h, 1)
            lCtx.drawImage(tmpCv, 0, 0)
          }
        }

        for (const it of liftedItems) {
          scratch.buf.fill(null)
          drawFixture(it)
          tctx.clearRect(0, 0, WORLD_W, WORLD_H)
          blitFast(tctx, scratch.buf, WORLD_W, WORLD_H, 1)
          applyCanvasMoodWash(tctx, WORLD_W, WORLD_H, mood, 0.65)
          lCtx.drawImage(tmpCv, 0, 0)
        }
      }
    }
  }, [plan, homeType, mood, palette, theme, focusedRoom, showGrid, spriteCache, fixtures, moveMode, interactive, rugSpecs])

  // Lift, dark fade & ray of light ONLY when a room is selected; hover shows ONLY a dashed colored outline!
  const isRoomFocused = Boolean(focusedRoom && !moveMode && interactive)
  const activeRoom = isRoomFocused ? focusedRoom : null
  const liftPx = isRoomFocused ? 14 : 0
  const liftPct = (liftPx / WORLD_H) * 100

  const findItemAt = (gx: number, gy: number): GridItem | undefined =>
    fixtures.find(it => {
      const fp = itemFootprint(it)
      return gx >= it.gx && gx < it.gx + fp.w && gy >= it.gy && gy < it.gy + fp.d
    })

  const handleTileClick = (gx: number, gy: number) => {
    if (!moveMode) return
    if (!activePickedId) {
      const hit = findItemAt(gx, gy)
      if (hit) setPickedId(hit.id)
      return
    }
    const picked = fixtures.find(it => it.id === activePickedId)
    if (!picked) {
      setPickedId(null)
      return
    }
    // Clicking the currently picked item cancels selection
    const hit = findItemAt(gx, gy)
    if (hit?.id === activePickedId) {
      setPickedId(null)
      return
    }
    if (canPlaceItem(plan, fixtures, activePickedId, gx, gy)) {
      const next = fixtures.map(it => (it.id === activePickedId ? { ...it, gx, gy } : it))
      if (!fixturesProp) setLocalFixtures(prev => ({ ...prev, [homeType]: next }))
      onFixturesChange?.(next)
      setPickedId(null)
      setHoverTile(null)
    } else if (hit) {
      setPickedId(hit.id)
    }
  }

  const playableZones = useMemo(
    () => Object.entries(plan.rooms).filter(([, z]) => z.playable),
    [plan],
  )

  // Respect exact SPOT_COORDS (and only add delta when a linked fixture is moved from its default position).
  const resolveSpotCoord = (spotId: string) => {
    const base = coords[spotId]
    if (!base) return null
    if (spotCoordsOverride) return base
    const linkedId = SPOT_TO_FIXTURE[homeType][spotId]
    const linked = linkedId ? fixtures.find(it => it.id === linkedId) : undefined
    const def = linkedId ? defaultFixtureMap.get(linkedId) : undefined
    if (!linked || !def) return base
    return { ...base, gx: base.gx + (linked.gx - def.gx), gy: base.gy + (linked.gy - def.gy) }
  }

  // Dedicated dynamic lighting loop: carved destination-out darkness + 1px fine shaped stipple w/ calm glitter
  const lightSources = useMemo(() => {
    const base = collectLightSources({
      plan,
      homeType,
      fixtures,
      placed,
      index,
      itemColors,
      resolveSpot: spotId => {
        const baseSpot = coords[spotId]
        if (!baseSpot) return null
        if (spotCoordsOverride) return baseSpot
        const linkedId = SPOT_TO_FIXTURE[homeType][spotId]
        const linked = linkedId ? fixtures.find(it => it.id === linkedId) : undefined
        const def = linkedId ? defaultFixtureMap.get(linkedId) : undefined
        if (!linked || !def) return baseSpot
        return { ...baseSpot, gx: baseSpot.gx + (linked.gx - def.gx), gy: baseSpot.gy + (linked.gy - def.gy) }
      },
      mood,
    })
    return applyLightingTuning(base, lightingTuning, homeType)
  }, [plan, homeType, fixtures, placed, index, itemColors, coords, mood, lightingTuning, spotCoordsOverride, defaultFixtureMap])

  useEffect(() => {
    const cv = lightRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    if (cv.width !== WORLD_W || cv.height !== WORLD_H) {
      cv.width = WORLD_W
      cv.height = WORLD_H
    }
    const darkCv = document.createElement('canvas')
    darkCv.width = WORLD_W
    darkCv.height = WORLD_H
    const excludeDarkPoly =
      isRoomFocused && focusedRoom && plan.rooms[focusedRoom]
        ? plan.rooms[focusedRoom].poly.map(([gx, gy]) => tileToScreen(plan, gx, gy, 0))
        : undefined
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const draw = (timeSec: number) =>
      renderLightingFrame(ctx, darkCv, lightSources, {
        mood,
        lightsOn,
        timeSec,
        animate: !reduced,
        excludeDarkPoly,
        tuning: lightingTuning,
      })

    draw(0)
    if (reduced || typeof requestAnimationFrame !== 'function') return

    let rafId = 0
    let lastDraw = 0
    const tick = (now: number) => {
      if (now - lastDraw >= 85) {
        lastDraw = now
        draw(now * 0.001)
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [lightSources, mood, lightsOn, lightingTuning, isRoomFocused, focusedRoom, plan])

  // Smooth zoom transform toward focused room
  const zoomStyle = useMemo(() => {
    if (!focusedRoom) return { transform: 'scale(1) translate(0%, 0%)' }
    const [fx, fy] = tileToScreen(plan, ...plan.rooms[focusedRoom].focus, 16)
    const scale = homeType === 'apartment' ? 1.58 : 1.72
    const tx = Math.max(-28, Math.min(28, (0.5 - fx / WORLD_W) * 100))
    const ty = Math.max(-28, Math.min(28, (0.5 - fy / WORLD_H) * 100))
    return { transform: `scale(${scale}) translate(${tx}%, ${ty}%)` }
  }, [focusedRoom, homeType, plan])

  const activeRp = roomPal(mood, theme, palette)
  const bgGradient = `radial-gradient(circle at 50% 30%, ${activeRp.bg} 0%, ${activeRp.slab} 180%)`

  return (
    <div
      className={`px-box relative aspect-[960/560] w-full overflow-hidden select-none ${
        isRoomFocused ? 'cursor-zoom-out' : ''
      }`}
      style={{ background: bgGradient }}
      data-scene={focusedRoom ?? homeType}
      onMouseMove={interactive ? wakeLabels : undefined}
      onMouseLeave={interactive ? () => setMouseIdle(true) : undefined}
      onClick={() => {
        if (interactive && !moveMode && focusedRoom) onFocusRoom(null)
      }}
    >
      <canvas
        ref={bgRef}
        width={WORLD_W}
        height={WORLD_H}
        data-bg-canvas=""
        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.04] blur-[2px]"
      />
      <div
        className="absolute inset-0 origin-center transition-transform duration-500 ease-out"
        style={zoomStyle}
      >
        <canvas ref={backRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={floorRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        {/* Floor-layer room upgrades (woven rugs) sit ON the floor, UNDER furniture & walls */}
        {SPOTS.map(s => {
          const item = placed[s.id] ? index[placed[s.id]] : undefined
          if (!item || item.cat !== 'rug') return null
          const c = resolveSpotCoord(s.id)
          if (!c) return null
          const spotZone = c.zone ?? s.room
          const inFocus = !focusedRoom || focusedRoom === spotZone
          return (
            <PixelSpotUpgradeCanvas
              key={`rf_${s.id}`}
              plan={plan}
              homeType={homeType}
              spotId={s.id}
              zone={spotZone}
              coord={c}
              product={item}
              mood={mood}
              lightsOn={lightsOn}
              colorOverride={itemColors?.[s.id]}
              wallSide={wallSideForSpot(homeType, s.id, c)}
              className={`px-canvas pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ease-out ${
                inFocus ? 'opacity-100' : 'opacity-40'
              }`}
            />
          )
        })}
        <canvas ref={furnRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        <canvas
          ref={lightRef}
          width={WORLD_W}
          height={WORLD_H}
          data-light-canvas=""
          data-lights={lightsOn ? 'on' : 'off'}
          className="px-canvas pointer-events-none absolute inset-0 z-[3] h-full w-full"
        />

        {/* Dark vignette fade over non-selected rooms — oversized + userSpaceOnUse mask so zoom-to-edge never clips! */}
        {!moveMode && interactive ? (
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            className={`pointer-events-none absolute inset-0 z-[4] h-full w-full overflow-visible transition-opacity duration-200 ${
              isRoomFocused ? 'opacity-100' : 'opacity-0'
            }`}
            data-room-dim={activeRoom ?? undefined}
            aria-hidden="true"
          >
            <defs>
              <mask
                id={`room-spot-mask-${homeType}-${uid}`}
                maskUnits="userSpaceOnUse"
                x={-WORLD_W}
                y={-WORLD_H}
                width={WORLD_W * 3}
                height={WORLD_H * 3}
              >
                <rect x={-WORLD_W} y={-WORLD_H} width={WORLD_W * 3} height={WORLD_H * 3} fill="#ffffff" />
                {activeRoom && plan.rooms[activeRoom] ? (
                  <polygon
                    points={plan.rooms[activeRoom].poly.map(([gx, gy]) => tileToScreen(plan, gx, gy).join(',')).join(' ')}
                    fill="#000000"
                  />
                ) : null}
              </mask>
            </defs>
            <rect
              x={-WORLD_W}
              y={-WORLD_H}
              width={WORLD_W * 3}
              height={WORLD_H * 3}
              fill="#0a0612"
              fillOpacity={0.56}
              mask={`url(#room-spot-mask-${homeType}-${uid})`}
            />
          </svg>
        ) : null}

        {/* Wall-aligned golden-yellow ray of light + drifting dust motes: ONLY when selected, strictly BEHIND lifted room (z-[5] < z-[6])! */}
        {isRoomFocused && focusedRoom && plan.rooms[focusedRoom] ? (() => {
          const sPts = plan.rooms[focusedRoom].poly.map(([gx, gy]) => tileToScreen(plan, gx, gy, 0))
          const rimPts = sPts.map(p => p.join(',')).join(' ')
          const rayH = 147 // 30% shorter than 210px
          const backEdges = getBackWallEdges(sPts)
          const cornerPts = [...new Map(backEdges.flat().map(p => [`${p[0]},${p[1]}`, p])).values()]
          const dustCols = ['#fffbe0', '#ffe66d', '#ffd23f']
          const dustMotes = backEdges.flatMap(([a, b], ei) => {
            const count = Math.max(3, Math.min(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 36)))
            return Array.from({ length: count }, (_, mi) => {
              const t = (mi + 0.5) / count
              const seed = ei * 17 + mi * 31
              return {
                key: `dust-${ei}-${mi}`,
                x: a[0] + (b[0] - a[0]) * t,
                y: a[1] + (b[1] - a[1]) * t - (seed % 26),
                r: seed % 3 === 0 ? 2.4 : 1.7,
                fill: dustCols[seed % dustCols.length],
                sway: seed % 2 === 0 ? 6 : -6,
                dur: 3.4 + (seed % 5) * 0.48,
                delay: -((seed * 0.63) % 4),
              }
            })
          })
          return (
            <svg
              viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
              className="anim-ray anim-room-float pointer-events-none absolute inset-0 z-[5] h-full w-full transition-transform duration-300 ease-out"
              style={{ transform: `translateY(-${liftPct}%)` }}
              data-room-ray={focusedRoom}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`room-ray-wall-${homeType}-${uid}`} x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ffd23f" stopOpacity={mood === 'night' ? 0.72 : 0.62} />
                  <stop offset="32%" stopColor="#ffe066" stopOpacity={mood === 'night' ? 0.34 : 0.28} />
                  <stop offset="70%" stopColor="#ffea85" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#ffea85" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`room-ray-edge-${homeType}-${uid}`} x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ffe66d" stopOpacity="0.95" />
                  <stop offset="42%" stopColor="#ffdf5e" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ffdf5e" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Straight vertical golden light curtains rising strictly along the room's back walls */}
              {backEdges.map(([a, b], i) => (
                <polygon
                  key={`ray-wall-${i}`}
                  points={`${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0]},${b[1] - rayH} ${a[0]},${a[1] - rayH}`}
                  fill={`url(#room-ray-wall-${homeType}-${uid})`}
                />
              ))}
              {/* Crisp glowing golden corner beams rising straight up from each wall corner */}
              {cornerPts.map(([cx, cy], i) => (
                <line
                  key={`ray-edge-${i}`}
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={cy - rayH}
                  stroke={`url(#room-ray-edge-${homeType}-${uid})`}
                  strokeWidth={2}
                />
              ))}
              {/* Drifting golden dust motes rising smoothly inside the light walls */}
              {dustMotes.map(m => (
                <rect
                  key={m.key}
                  x={m.x}
                  y={m.y}
                  width={m.r}
                  height={m.r}
                  fill={m.fill}
                  data-dust-mote=""
                  className="anim-dust"
                  style={
                    {
                      '--sway': `${m.sway}px`,
                      '--dur': `${m.dur}s`,
                      '--delay': `${m.delay}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
              {/* Golden floor edge rim sits BEHIND lifted furniture so it never cuts across beds/pillows! */}
              <polygon
                points={rimPts}
                fill="none"
                stroke="#ffd84d"
                strokeOpacity={0.9}
                strokeWidth={3.5}
              />
            </svg>
          )
        })() : null}

        {/* Lifted room canvas with crisp diorama shadow underneath (ONLY when selected!) */}
        <canvas
          ref={liftRef}
          width={WORLD_W}
          height={WORLD_H}
          data-lift-canvas={activeRoom ?? undefined}
          className={`px-canvas pointer-events-none absolute inset-0 z-[6] h-full w-full transition-[transform,opacity,filter] duration-300 ease-out ${
            isRoomFocused ? 'anim-room-float' : ''
          }`}
          style={{
            opacity: isRoomFocused ? 1 : 0,
            transform: liftPx ? `translateY(-${liftPct}%)` : 'translateY(0%)',
            filter: liftPx ? 'drop-shadow(0 14px 0 rgba(10, 6, 18, 0.65))' : 'none',
          }}
        />

        {interactive && moveMode ? (
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            className="absolute inset-0 z-20 h-full w-full"
            aria-label="โหมดย้ายเฟอร์นิเจอร์"
          >
            {plan.tiles.flatMap((row, gy) =>
              row.map((tile, gx) => {
                if (tile === 'empty') return null
                const pts = [
                  tileToScreen(plan, gx, gy),
                  tileToScreen(plan, gx + 1, gy),
                  tileToScreen(plan, gx + 1, gy + 1),
                  tileToScreen(plan, gx, gy + 1),
                ]
                  .map(p => p.join(','))
                  .join(' ')
                const occupied = findItemAt(gx, gy)
                const isPicked = activePickedId && occupied?.id === activePickedId
                return (
                  <polygon
                    key={`${gx},${gy}`}
                    points={pts}
                    data-tile={`${gx},${gy}`}
                    role="button"
                    tabIndex={0}
                    aria-label={occupied ? `ช่อง ${gx},${gy}: ${FIXTURE_DEFS[occupied.def].name}` : `ช่องว่าง ${gx},${gy}`}
                    onMouseEnter={() => setHoverTile([gx, gy])}
                    onMouseLeave={() => setHoverTile(null)}
                    onClick={() => handleTileClick(gx, gy)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleTileClick(gx, gy)
                      }
                    }}
                    className="cursor-pointer"
                    fill={isPicked ? '#ffc845' : occupied ? '#299ead' : '#ffffff'}
                    fillOpacity={isPicked ? 0.36 : occupied ? 0.1 : 0.01}
                    stroke={isPicked ? '#ffc845' : '#1f121d'}
                    strokeOpacity={isPicked ? 0.95 : 0.15}
                    strokeWidth={isPicked ? 2.5 : 1}
                  />
                )
              }),
            )}
            {activePickedId && hoverTile ? (() => {
              const picked = fixtures.find(it => it.id === activePickedId)
              if (!picked) return null
              const fp = itemFootprint(picked)
              const [hx, hy] = hoverTile
              const ok = canPlaceItem(plan, fixtures, activePickedId, hx, hy)
              const pts = [
                tileToScreen(plan, hx, hy),
                tileToScreen(plan, hx + fp.w, hy),
                tileToScreen(plan, hx + fp.w, hy + fp.d),
                tileToScreen(plan, hx, hy + fp.d),
              ]
                .map(p => p.join(','))
                .join(' ')
              return (
                <polygon
                  points={pts}
                  className="pointer-events-none"
                  fill={ok ? '#2fbf9b' : '#ff6b4a'}
                  fillOpacity={0.38}
                  stroke={ok ? '#1f8a6f' : '#c2452a'}
                  strokeWidth={2.5}
                />
              )
            })() : null}
          </svg>
        ) : interactive ? (
          <svg
            viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
            className="absolute inset-0 z-[10] h-full w-full"
            aria-label="แผนผังบ้าน"
            onMouseLeave={() => setHoveredRoom(null)}
          >
            {/* Hit-target polygons (solid crisp rim on hover/selection, zero dashes, zero ray on hover!) */}
            {playableZones.map(([zid, zone]) => {
              const pts = zone.poly.map(([gx, gy]) => tileToScreen(plan, gx, gy).join(',')).join(' ')
              const isFocus = focusedRoom === zid
              const label = zone.label.replace(/^\S+\s*/, '') || ROOM_BY_ID[zid as keyof typeof ROOM_BY_ID]?.name || zid
              return (
                <polygon
                  key={zid}
                  points={pts}
                  data-zone={zid}
                  role="button"
                  tabIndex={0}
                  aria-label={`เลือก${label}`}
                  onMouseEnter={() => setHoveredRoom(zid)}
                  onMouseLeave={() => setHoveredRoom(prev => (prev === zid ? null : prev))}
                  onFocus={() => setHoveredRoom(zid)}
                  onBlur={() => setHoveredRoom(prev => (prev === zid ? null : prev))}
                  onClick={e => {
                    e.stopPropagation()
                    onFocusRoom(zid)
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onFocusRoom(zid)
                    }
                  }}
                  className="cursor-pointer fill-white/0 stroke-none outline-none focus:outline-none focus-visible:stroke-[#ff6b4a] focus-visible:stroke-[4]"
                  data-focused={isFocus ? 'true' : undefined}
                />
              )
            })}

            {/* Hovering any non-selected room shows ONLY a crisp dashed colored outline (no lift, no dim, no ray!) */}
            {hoveredRoom && hoveredRoom !== focusedRoom && plan.rooms[hoveredRoom] ? (
              <polygon
                points={plan.rooms[hoveredRoom].poly.map(([gx, gy]) => tileToScreen(plan, gx, gy, 0).join(',')).join(' ')}
                data-hover-dash={hoveredRoom}
                className="pointer-events-none"
                fill="none"
                stroke="#ffc845"
                strokeWidth={isRoomFocused ? 2.5 : 3}
                strokeDasharray="6 4"
              />
            ) : null}
          </svg>
        ) : null}

        {/* Room label pills on overview — fade away when hovering that room or when mouse is idle */}
        {!focusedRoom
          ? playableZones.map(([zid, zone]) => {
              const [fx, fy] = tileToScreen(plan, ...zone.focus, 0)
              const label = zone.label.replace(/^\S+\s*/, '') || ROOM_BY_ID[zid as keyof typeof ROOM_BY_ID]?.name || zid
              const hide = mouseIdle || hoveredRoom === zid
              return (
                <div
                  key={zid}
                  className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ease-out ${
                    hide ? 'opacity-0' : 'opacity-100'
                  }`}
                  style={{ left: `${(fx / WORLD_W) * 100}%`, top: `${(fy / WORLD_H) * 100}%` }}
                >
                  <span className="border-2 border-[var(--px-ink)] bg-[var(--px-panel)]/90 px-2 py-0.5 text-[10px] font-bold text-[var(--px-text)] shadow-[2px_2px_0_var(--px-ink)] sm:text-xs">
                    {label}
                  </span>
                </div>
              )
            })
          : null}

        {/* Walking 1:1 Style B pixel avatar (planted solidly on floor tile; floats in sync when inside selected room!) */}
        {interactive && playerPos ? (() => {
          const [px, py] = tileToScreen(plan, playerPos.gx, playerPos.gy, 0)
          const activeZone = activeRoom ? plan.rooms[activeRoom] : undefined
          const playerLifted = activeZone ? pointInPoly(playerPos.gx, playerPos.gy, activeZone.poly) : false
          const avatarEl = (
            <div
              data-player
              className={`pointer-events-none absolute z-30 h-[12%] w-[5%] -translate-x-1/2 -translate-y-[90%] transition-[left,top] duration-500 ease-in-out ${
                playerPos.walking ? 'anim-walk' : ''
              }`}
              style={{ left: `${(px / WORLD_W) * 100}%`, top: `${(py / WORLD_H) * 100}%` }}
            >
              <PixelAvatar
                shirt={playerPos.look?.shirt ?? '#ff6b4a'}
                hair={playerPos.look?.hair ?? '#3d2224'}
                mood={mood}
                facing={playerPos.facing ?? 1}
              />
            </div>
          )
          return playerLifted ? (
            <div className="anim-room-float pointer-events-none absolute inset-0 z-30">{avatarEl}</div>
          ) : (
            avatarEl
          )
        })() : null}

        {/* Room-upgrade sprites for ALL non-rug categories.
            Unfocused items sit at z-[2] BELOW `lightRef` (z-[3]) & `room_dim` (z-[4]) so real darkness, cutouts &
            moonlight shade every buyable piece! Selected-room items lift at z-[14] right above `liftRef` (z-[12]). */}
        {SPOTS.map(s => {
          const item = placed[s.id] ? index[placed[s.id]] : undefined
          if (!item || item.cat === 'rug') return null
          const c = resolveSpotCoord(s.id)
          if (!c) return null
          const spotZone = c.zone ?? s.room
          const spotLifted = activeRoom === spotZone
          const layer = (
            <PixelSpotUpgradeCanvas
              key={`ro_${s.id}`}
              plan={plan}
              homeType={homeType}
              spotId={s.id}
              zone={spotZone}
              coord={c}
              product={item}
              mood={mood}
              lightsOn={lightsOn}
              colorOverride={itemColors?.[s.id]}
              wallSide={wallSideForSpot(homeType, s.id, c)}
              lifted={spotLifted}
              className={`px-canvas pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ease-out ${
                spotLifted ? 'z-[14] opacity-100' : 'z-[2] opacity-100'
              } ${justPlaced === s.id ? 'anim-pop' : ''}`}
            />
          )
          return spotLifted ? (
            <div key={`row_${s.id}`} className="anim-room-float pointer-events-none absolute inset-0 z-[14]">
              {layer}
            </div>
          ) : (
            layer
          )
        })}

        {/* Clean interactive spot hit-zones: zero floating text labels! */}
        {interactive
          ? SPOTS.map(s => {
              const c = resolveSpotCoord(s.id)
              if (!c) return null
              const [sx, sy] = tileToScreen(plan, c.gx, c.gy, c.z)
              const item = placed[s.id] ? index[placed[s.id]] : undefined
              const spotZone = c.zone ?? s.room
              const inRoomFocus = focusedRoom === spotZone
              const inFocus = !focusedRoom || inRoomFocus
              const spotLifted = activeRoom === spotZone
              const btnEl = (
                <button
                  key={s.id}
                  type="button"
                  data-spot={s.id}
                  onClick={e => {
                    e.stopPropagation()
                    if (!inRoomFocus) {
                      onFocusRoom(spotZone)
                      return
                    }
                    onSpotClick?.(s.id)
                  }}
                  aria-label={item ? `${s.name}: ${item.name} แตะเพื่อเปลี่ยน` : `${s.name}: แตะเพื่อเลือกของ`}
                  className={`group absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-opacity duration-300 ease-out ${
                    moveMode
                      ? 'pointer-events-none opacity-40'
                      : !item || !inRoomFocus
                        ? 'pointer-events-none'
                        : 'pointer-events-auto z-20 opacity-100'
                  } ${!inFocus ? 'opacity-35' : ''}`}
                  style={{ left: `${(sx / WORLD_W) * 100}%`, top: `${(sy / WORLD_H) * 100}%` }}
                >
                  {item?.isSpeaker ? (
                    <span
                      className="anim-note pointer-events-none absolute -top-3 left-1/2 text-xs font-bold text-coral drop-shadow-[0_1px_0_#fff]"
                      aria-hidden="true"
                    >
                      ♪
                    </span>
                  ) : null}
                </button>
              )
              return spotLifted ? (
                <div key={s.id} className="anim-room-float pointer-events-none absolute inset-0 z-20">
                  {btnEl}
                </div>
              ) : (
                btnEl
              )
            })
          : null}
        {lightingOverlay}
      </div>
    </div>
  )
}
