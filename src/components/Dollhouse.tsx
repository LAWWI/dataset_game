import { useEffect, useMemo, useRef, useState } from 'react'
import { ROOM_BY_ID, SPOTS, type Product } from '../game/catalog'
import {
  INK_D,
  INK_IN,
  createPxCore,
  hexRgb,
  topoSortBoxes,
  type Mood,
  type PaletteName,
  type PxCore,
  type SortBox,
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
  type WallStyle,
} from '../game/pixel/plans'
import { buildItemSprite } from '../game/pixel/itemSprites'
import { buildSprite } from '../game/pixel/sprites'
import { AvatarFigure } from './Avatar'

export interface DollhouseProps {
  homeType: HomeType
  mood: Mood
  palette: PaletteName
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
  playerPos?: { gx: number; gy: number; facing?: 1 | -1; walking?: boolean; look?: { shirt: string; hair: string } }
}

type WallNode = SortBox & {
  kind: 'wall'
  style: WallStyle | 'railWood'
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

function PixelItemBadge({ product, mood }: { product: Product; mood: Mood }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const spr = useMemo(() => buildItemSprite(product, mood), [product, mood])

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
  }, [spr])

  return (
    <canvas
      ref={ref}
      width={spr.w}
      height={spr.h}
      className="px-canvas block drop-shadow-[0_3px_0_rgba(31,18,29,0.35)]"
      style={{ width: spr.w, height: spr.h }}
      aria-hidden="true"
    />
  )
}

function speakerSizeClass(item?: Product): string {
  if (!item?.isSpeaker) return ''
  if (item.kind === 'theater') return 'scale-105'
  return ''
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
  playerPos,
}: DollhouseProps) {
  const backRef = useRef<HTMLCanvasElement>(null)
  const floorRef = useRef<HTMLCanvasElement>(null)
  const furnRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)

  const plan = HOUSE_PLANS[homeType]
  const coords = SPOT_COORDS[homeType]

  const [localFixtures, setLocalFixtures] = useState<Record<HomeType, GridItem[]>>(() => ({
    house: defaultFixtures('house'),
    apartment: defaultFixtures('apartment'),
  }))
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [hoverTile, setHoverTile] = useState<[number, number] | null>(null)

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
      if (e.key !== 'Escape') return
      if (activePickedId) {
        setPickedId(null)
        return
      }
      if (focusedRoom) onFocusRoom(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interactive, focusedRoom, activePickedId, onFocusRoom])

  useEffect(() => {
    const backCv = backRef.current
    const floorCv = floorRef.current
    const furnCv = furnRef.current
    const frontCv = frontRef.current
    if (!backCv || !floorCv || !furnCv || !frontCv) return

    const bCtx = backCv.getContext('2d')
    const flCtx = floorCv.getContext('2d')
    const fuCtx = furnCv.getContext('2d')
    const frCtx = frontCv.getContext('2d')
    if (!bCtx || !flCtx || !fuCtx || !frCtx) return

    const backW = createPxCore(WORLD_W, WORLD_H)
    const floorC = createPxCore(WORLD_W, WORLD_H)
    const frontW = createPxCore(WORLD_W, WORLD_H)

    const pal = getPalette(palette, mood)
    const rp = roomPal(mood)
    const I = (gx: number, gy: number, z = 0): [number, number] => tileToScreen(plan, gx, gy, z)
    const WH = plan.wallH
    const mx = plan.gw
    const my = plan.gd
    const wt = 0.25

    // LAYER 1: 2 FULL BACK EXTERIOR WALLS
    const bl = plan.backLeftEnd
    const br = plan.backRightEnd
    backW.polyRamp([I(0, 0, 0), I(0, bl, 0), I(0, bl, WH), I(0, 0, WH)], rp.wallL, 'y')
    backW.polyRamp([I(-0.25, 0, WH), I(0, 0, WH), I(0, bl, WH), I(-0.25, bl, WH)], rp.cap)
    backW.strokePoly([I(0, 0, 0), I(0, bl, 0), I(0, bl, WH), I(0, 0, WH)], INK_D)

    backW.polyRamp([I(0, 0, 0), I(br, 0, 0), I(br, 0, WH), I(0, 0, WH)], rp.wallR, 'y')
    backW.polyRamp([I(0, -0.25, WH), I(br, -0.25, WH), I(br, 0, WH), I(0, 0, WH)], rp.cap)
    backW.strokePoly([I(0, 0, 0), I(br, 0, 0), I(br, 0, WH), I(0, 0, WH)], INK_D)

    for (const wn of plan.windows) {
      if (wn.wall === 'left' && wn.gy0 !== undefined && wn.gy1 !== undefined) {
        backW.polyRamp([I(0, wn.gy0, wn.z0), I(0, wn.gy1, wn.z0), I(0, wn.gy1, wn.z1), I(0, wn.gy0, wn.z1)], rp.win, 'y')
        backW.strokePoly([I(0, wn.gy0, wn.z0), I(0, wn.gy1, wn.z0), I(0, wn.gy1, wn.z1), I(0, wn.gy0, wn.z1)], INK_D)
        backW.line(...I(0, (wn.gy0 + wn.gy1) / 2, wn.z0), ...I(0, (wn.gy0 + wn.gy1) / 2, wn.z1), '#fff8eb')
        backW.polyRamp([I(0, wn.gy0 - 0.35, wn.z0 - 2), I(0, wn.gy0 + 0.2, wn.z0 - 2), I(0, wn.gy0 + 0.2, wn.z1 + 2), I(0, wn.gy0 - 0.35, wn.z1 + 2)], pal.secM, 'y')
        backW.polyRamp([I(0, wn.gy1 - 0.2, wn.z0 - 2), I(0, wn.gy1 + 0.35, wn.z0 - 2), I(0, wn.gy1 + 0.35, wn.z1 + 2), I(0, wn.gy1 - 0.2, wn.z1 + 2)], pal.secM, 'y')
      } else if (wn.gx0 !== undefined && wn.gx1 !== undefined) {
        backW.polyRamp([I(wn.gx0, 0, wn.z0), I(wn.gx1, 0, wn.z0), I(wn.gx1, 0, wn.z1), I(wn.gx0, 0, wn.z1)], rp.win, 'y')
        backW.strokePoly([I(wn.gx0, 0, wn.z0), I(wn.gx1, 0, wn.z0), I(wn.gx1, 0, wn.z1), I(wn.gx0, 0, wn.z1)], INK_D)
        backW.line(...I((wn.gx0 + wn.gx1) / 2, 0, wn.z0), ...I((wn.gx0 + wn.gx1) / 2, 0, wn.z1), '#fff8eb')
      }
    }

    // LAYER 2: PER-TILE FLOOR SLABS (supports notched empty corners & split outdoor areas!)
    const isSolid = (gx: number, gy: number) => {
      const t = plan.tiles[gy]?.[gx]
      return t !== undefined && t !== 'empty'
    }
    const gridCol = showGrid ? (mood === 'night' ? '#584b7a' : '#856556') : rp.tileLine
    const outFloor: [string, string] = plan.outdoorKind === 'yard' ? rp.deck : ['#d6d0dc', '#b8aebf']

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
          floorC.polyRamp(quad, rp.floorB, 'diag')
        } else if (t === 'outdoor') {
          floorC.polyRamp(quad, outFloor, 'diag')
        } else {
          floorC.polyRamp(quad, rp.floorL, 'diag')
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

    const [rx0, ry0, rx1, ry1] = plan.rugRect
    floorC.polyRamp([I(rx0, ry0), I(rx1, ry0), I(rx1, ry1), I(rx0, ry1)], pal.priM, 'diag')
    floorC.strokePoly([I(rx0, ry0), I(rx1, ry0), I(rx1, ry1), I(rx0, ry1)], pal.priD[0])
    floorC.polyRamp([I(rx0 + 0.3, ry0 + 0.3), I(rx1 - 0.3, ry0 + 0.3), I(rx1 - 0.3, ry1 - 0.3), I(rx0 + 0.3, ry1 - 0.3)], pal.priT, 'diag')

    if (plan.deckRect) {
      const [dx0, dy0, dx1, dy1] = plan.deckRect
      floorC.polyRamp([I(dx0, dy0), I(dx1, dy0), I(dx1, dy1), I(dx0, dy1)], rp.deck, 'diag')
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

    const rH = 11
    if (plan.rail) {
      for (let x = plan.rail.x0; x < plan.rail.x1; x += 1) {
        nodes.push({
          id: `rx_${wallIdx++}`,
          kind: 'wall',
          style: 'railWood',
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
          style: 'railWood',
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
      const def = FIXTURE_DEFS[it.def]
      const fp = itemFootprint(it)
      const [fx, fy] = I(it.gx + fp.w * 0.5, it.gy + fp.d * 0.5, 0)
      const Iw = (u: number, v: number, z = 0): [number, number] => I(it.gx + u, it.gy + v, z)
      const rotated = fp.w !== def.w || fp.d !== def.d

      if (def.kind === 'sprite' && !rotated && def.sprKey && def.ax !== undefined && def.ay !== undefined) {
        scratch.stamp1to1(spriteCache[def.sprKey], Math.round(fx + def.ax), Math.round(fy + def.ay))
      } else if (it.def === 'sofa' && rotated) {
        // Rotated 2×3 Style B sofa matching the exact floorplan footprint
        scratch.isoBoxD(Iw, 0.1, 0.1, fp.w - 0.2, fp.d - 0.2, 8, pal.woodD, pal.woodM, pal.woodL, INK_D)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 8), 0.1, 0.1, 0.45, fp.d - 0.2, 16, pal.priD, pal.priM, pal.priT, INK_D)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 8), 0.55, 0.2, fp.w - 0.65, fp.d - 0.4, 8, pal.priD, pal.priM, pal.priT, INK_IN)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.55, 0.35, 0.4, 0.75, 5, pal.accD, pal.accM, pal.accT, INK_IN)
      } else if (it.def === 'tv' && rotated) {
        // Rotated 2×3 TV credenza matching the exact floorplan footprint
        scratch.isoBoxD(Iw, 0.15, 0.1, fp.w - 0.3, fp.d - 0.2, 15, pal.woodD, pal.woodM, pal.woodL, INK_D)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 15), 0.55, 0.35, 0.22, fp.d - 0.7, 22, '#181c2b', '#2b344d', '#4c5d80', INK_D)
        scratch.polyRamp([Iw(0.77, 0.45, 17), Iw(0.77, fp.d - 0.45, 17), Iw(0.77, fp.d - 0.45, 35), Iw(0.77, 0.45, 35)], pal.screenOn ? ['#6ee8e6', '#299ead'] : ['#313d57', '#1c2233'])
      } else if (it.def === 'bed') {
        scratch.isoBoxD(Iw, 0.1, 0.1, 2.8, 0.35, 36, pal.woodD, pal.woodM, pal.woodL, INK_D)
        scratch.isoBoxD(Iw, 0.1, 0.45, 2.8, 2.35, 16, pal.secD, pal.secM, ['#fff8eb', '#e6d5bf'], INK_D)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.2, 1.4, 2.6, 1.3, 5, pal.secD, pal.secM, pal.secT, INK_IN)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.3, 0.55, 1.0, 0.65, 5, '#d6c2a8', '#fff8eb', '#fffef7', INK_IN)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 1.6, 0.55, 1.0, 0.65, 5, '#d6c2a8', '#fff8eb', '#fffef7', INK_IN)
      } else if (it.def === 'desk') {
        scratch.isoBoxD(Iw, 0.2, 0.15, 1.5, 1.7, 19, pal.woodD, pal.woodM, pal.woodL, INK_D)
        scratch.isoBoxD((u, v, z = 0) => Iw(u, v, z + 19), 0.7, 0.45, 0.45, 1.1, 13, '#181c2b', '#313d57', '#66d9ed', INK_D)
      } else if (it.def === 'table') {
        scratch.isoBoxD(Iw, 0.3, 0.3, 1.4, 1.4, 16, pal.woodD, '#fff4e0', '#fffcf2', INK_D)
      } else if (it.def === 'kitchenCounter' && rotated) {
        scratch.isoBoxD(Iw, 0.1, 0.05, 0.85, fp.d - 0.1, 20, pal.priD, pal.priM, ['#fffaf0', '#e6dbcc'], INK_D)
        scratch.polyRamp([Iw(0.25, 0.3, 20), Iw(0.8, 0.3, 20), Iw(0.8, 1.1, 20), Iw(0.25, 1.1, 20)], ['#6e8496', '#425263'])
        scratch.strokePoly([Iw(0.25, 0.3, 20), Iw(0.8, 0.3, 20), Iw(0.8, 1.1, 20), Iw(0.25, 1.1, 20)], INK_IN)
        scratch.polyRamp([Iw(0.25, 1.7, 20), Iw(0.8, 1.7, 20), Iw(0.8, 2.6, 20), Iw(0.25, 2.6, 20)], '#2a2d3d')
        scratch.discD(...Iw(0.52, 1.95, 20), 2.8, 1.6, '#ef6351', INK_D)
        scratch.discD(...Iw(0.52, 2.38, 20), 2.4, 1.4, '#ffca3d', INK_D)
      } else if (it.def === 'kitchenCounter') {
        scratch.isoBoxD(Iw, 0.05, 0.1, 2.9, 0.85, 20, pal.priD, pal.priM, ['#fffaf0', '#e6dbcc'], INK_D)
        scratch.polyRamp([Iw(0.3, 0.25, 20), Iw(1.1, 0.25, 20), Iw(1.1, 0.8, 20), Iw(0.3, 0.8, 20)], ['#6e8496', '#425263'])
        scratch.strokePoly([Iw(0.3, 0.25, 20), Iw(1.1, 0.25, 20), Iw(1.1, 0.8, 20), Iw(0.3, 0.8, 20)], INK_IN)
        scratch.polyRamp([Iw(1.7, 0.25, 20), Iw(2.6, 0.25, 20), Iw(2.6, 0.8, 20), Iw(1.7, 0.8, 20)], '#2a2d3d')
        scratch.discD(...Iw(1.95, 0.52, 20), 2.8, 1.6, '#ef6351', INK_D)
        scratch.discD(...Iw(2.38, 0.52, 20), 2.4, 1.4, '#ffca3d', INK_D)
      } else if (it.def === 'fridge') {
        scratch.isoBoxD(Iw, 0.1, 0.1, 0.85, 0.85, 42, ['#c4e3e3', '#9bc2c9'], ['#eefaf7', '#c4e3e3'], '#ffffff', INK_D)
        scratch.line(...Iw(0.1, 0.95, 24), ...Iw(0.95, 0.95, 24), INK_IN)
        scratch.line(...Iw(0.8, 0.95, 29), ...Iw(0.8, 0.95, 35), '#8c6b54')
        scratch.line(...Iw(0.8, 0.95, 12), ...Iw(0.8, 0.95, 19), '#8c6b54')
      } else if (it.def === 'tub') {
        scratch.isoBoxD(Iw, 0.05, 0.1, 1.9, 0.85, 16, '#cfd9de', '#f2f7fa', '#ffffff', INK_D)
        scratch.polyRamp([Iw(0.2, 0.25, 16), Iw(1.8, 0.25, 16), Iw(1.8, 0.82, 16), Iw(0.2, 0.82, 16)], ['#78dbe8', '#3db3c9'], 'diag')
      } else if (it.def === 'toilet') {
        scratch.isoBoxD(Iw, 0.25, 0.12, 0.52, 0.28, 22, '#d4dde3', '#ffffff', '#ffffff', INK_D)
        scratch.isoBoxD(Iw, 0.25, 0.38, 0.52, 0.48, 12, '#cfd9de', '#f0f5f7', '#ffffff', INK_D)
      } else if (it.def === 'vanity') {
        scratch.isoBoxD(Iw, 0.1, 0.15, 0.85, 0.72, 18, pal.woodD, pal.woodM, '#ffffff', INK_D)
        scratch.polyRamp([Iw(0.25, 0.3, 18), Iw(0.8, 0.3, 18), Iw(0.8, 0.72, 18), Iw(0.25, 0.72, 18)], '#7cd9eb')
      }

      if (tctx) {
        tctx.clearRect(0, 0, WORLD_W, WORLD_H)
        blitFast(tctx, scratch.buf, WORLD_W, WORLD_H, 1)
        fuCtx.drawImage(tmpCv, 0, 0)
      }
    }

    // LAYER 4: STRING LIGHTS & GOLDEN HOUR SUNBEAM
    for (let gx = 1; gx < mx; gx += 1.5) {
      const [lx, ly] = I(gx, my - 0.1, rH + 6)
      frontW.set(lx, ly, pal.lampOn ? '#fff3ad' : '#ffe694')
      if (pal.lampOn) frontW.ditherGlow(lx, ly, 12, '#ffe899', '#ff9d42', 0.25)
    }
    if (mood === 'golden' && tctx) {
      scratch.buf.fill(null)
      scratch.ditherBeam(80, 320, 280, 760, '#ffe099', '#ffe099')
      tctx.clearRect(0, 0, WORLD_W, WORLD_H)
      blitFast(tctx, scratch.buf, WORLD_W, WORLD_H, 1)
      fuCtx.globalAlpha = 0.28
      fuCtx.drawImage(tmpCv, 0, 0)
      fuCtx.globalAlpha = 1
    }

    if (backCv.width !== WORLD_W || backCv.height !== WORLD_H) {
      backCv.width = WORLD_W
      backCv.height = WORLD_H
    }
    if (floorCv.width !== WORLD_W || floorCv.height !== WORLD_H) {
      floorCv.width = WORLD_W
      floorCv.height = WORLD_H
    }
    if (frontCv.width !== WORLD_W || frontCv.height !== WORLD_H) {
      frontCv.width = WORLD_W
      frontCv.height = WORLD_H
    }

    blitFast(bCtx, backW.buf, WORLD_W, WORLD_H, 1)
    blitFast(flCtx, floorC.buf, WORLD_W, WORLD_H, 1)
    blitFast(frCtx, frontW.buf, WORLD_W, WORLD_H, 1)
  }, [plan, homeType, mood, palette, focusedRoom, showGrid, spriteCache, fixtures])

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

  // Follow moved furniture when placing spot hit-zones & bought speaker thumbnails
  const resolveSpotCoord = (spotId: string) => {
    const base = coords[spotId]
    if (!base) return null
    const linkedId = SPOT_TO_FIXTURE[homeType][spotId]
    const linked = linkedId ? fixtures.find(it => it.id === linkedId) : undefined
    if (!linked) return base
    const fp = itemFootprint(linked)
    return { ...base, gx: linked.gx + fp.w * 0.5, gy: linked.gy + fp.d * 0.5 }
  }

  // Smooth zoom transform toward focused room
  const zoomStyle = useMemo(() => {
    if (!focusedRoom) return { transform: 'scale(1) translate(0%, 0%)' }
    const [fx, fy] = tileToScreen(plan, ...plan.rooms[focusedRoom].focus, 16)
    const scale = homeType === 'apartment' ? 1.58 : 1.72
    const tx = Math.max(-28, Math.min(28, (0.5 - fx / WORLD_W) * 100))
    const ty = Math.max(-28, Math.min(28, (0.5 - fy / WORLD_H) * 100))
    return { transform: `scale(${scale}) translate(${tx}%, ${ty}%)` }
  }, [focusedRoom, homeType, plan])

  const bgGradient =
    mood === 'night'
      ? 'radial-gradient(circle at 50% 30%, #31214a 0%, #160e24 100%)'
      : mood === 'golden'
        ? 'radial-gradient(circle at 50% 25%, #f5c99f 0%, #d48c74 100%)'
        : 'radial-gradient(circle at 50% 25%, #fff8eb 0%, #ecd6ba 100%)'

  return (
    <div
      className="px-box relative aspect-[960/560] w-full overflow-hidden select-none"
      style={{ background: bgGradient }}
      data-scene={focusedRoom ?? homeType}
    >
      <div
        className="absolute inset-0 origin-center transition-transform duration-500 ease-out"
        style={zoomStyle}
      >
        <canvas ref={backRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={floorRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={furnRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />
        <canvas ref={frontRef} width={WORLD_W} height={WORLD_H} className="px-canvas pointer-events-none absolute inset-0 h-full w-full" />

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
            className="absolute inset-0 h-full w-full"
            aria-label="แผนผังบ้าน"
          >
            {playableZones.map(([zid, zone]) => {
              const pts = zone.poly.map(([gx, gy]) => tileToScreen(plan, gx, gy).join(',')).join(' ')
              const isFocus = focusedRoom === zid
              const label = ROOM_BY_ID[zid as keyof typeof ROOM_BY_ID]?.name ?? zone.label.replace(/^\S+\s*/, '')
              return (
                <polygon
                  key={zid}
                  points={pts}
                  data-zone={zid}
                  role="button"
                  tabIndex={0}
                  aria-label={`เลือก${label}`}
                  onClick={() => onFocusRoom(zid)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onFocusRoom(zid)
                    }
                  }}
                  className="cursor-pointer transition-opacity focus-visible:stroke-[#ff6b4a] focus-visible:stroke-[4]"
                  fill={isFocus ? '#ffc845' : '#ffffff'}
                  fillOpacity={isFocus ? 0.14 : 0}
                  stroke={isFocus ? '#ffc845' : '#1f121d'}
                  strokeWidth={isFocus ? 3 : 0}
                  strokeDasharray={isFocus ? '6 4' : undefined}
                />
              )
            })}
          </svg>
        ) : null}

        {/* Room label pills on overview */}
        {!focusedRoom
          ? playableZones.map(([zid, zone]) => {
              const [fx, fy] = tileToScreen(plan, ...zone.focus, 0)
              const label = ROOM_BY_ID[zid as keyof typeof ROOM_BY_ID]?.name ?? zone.label.replace(/^\S+\s*/, '')
              return (
                <div
                  key={zid}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${(fx / WORLD_W) * 100}%`, top: `${(fy / WORLD_H) * 100}%` }}
                >
                  <span className="border-2 border-[var(--px-ink)] bg-[var(--px-panel)]/90 px-2 py-0.5 text-[10px] font-bold text-[var(--px-text)] shadow-[2px_2px_0_var(--px-ink)] sm:text-xs">
                    {label}
                  </span>
                </div>
              )
            })
          : null}

        {/* Walking player indicator (keeps data-player contract alive on the dollhouse!) */}
        {interactive && playerPos ? (() => {
          const [px, py] = tileToScreen(plan, playerPos.gx, playerPos.gy, 0)
          return (
            <div
              data-player
              className={`pointer-events-none absolute z-30 h-[14%] w-[6%] -translate-x-1/2 -translate-y-full transition-[left,top] duration-500 ease-in-out ${
                playerPos.walking ? 'anim-walk' : ''
              }`}
              style={{ left: `${(px / WORLD_W) * 100}%`, top: `${(py / WORLD_H) * 100}%` }}
            >
              <AvatarFigure
                shirt={playerPos.look?.shirt ?? '#ff6b4a'}
                hair={playerPos.look?.hair ?? '#3d2224'}
                facing={playerPos.facing ?? 1}
              />
            </div>
          )
        })() : null}

        {/* Clean interactive spot hit-zones: zero floating text labels! */}
        {interactive
          ? SPOTS.map(s => {
              const c = resolveSpotCoord(s.id)
              if (!c) return null
              const [sx, sy] = tileToScreen(plan, c.gx, c.gy, c.z)
              const item = placed[s.id] ? index[placed[s.id]] : undefined
              const spotZone = c.zone ?? s.room
              const inFocus = !focusedRoom || focusedRoom === spotZone
              return (
                <button
                  key={s.id}
                  type="button"
                  data-spot={s.id}
                  onClick={e => {
                    e.stopPropagation()
                    onSpotClick?.(s.id)
                  }}
                  aria-label={item ? `${s.name}: ${item.name} แตะเพื่อเปลี่ยน` : `${s.name}: แตะเพื่อเลือกของ`}
                  className={`group absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-opacity ${
                    moveMode ? 'pointer-events-none opacity-40' : inFocus ? 'z-20 opacity-100' : 'z-10 opacity-45 hover:opacity-90'
                  }`}
                  style={{ left: `${(sx / WORLD_W) * 100}%`, top: `${(sy / WORLD_H) * 100}%` }}
                >
                  {item ? (
                    <span
                      key={placed[s.id]}
                      className={`relative block ${speakerSizeClass(item)} ${
                        justPlaced === s.id ? 'anim-pop' : ''
                      }`}
                    >
                      {item.isSpeaker ? (
                        <span
                          className="anim-note pointer-events-none absolute -top-3 left-1/2 text-xs font-bold text-coral drop-shadow-[0_1px_0_#fff]"
                          aria-hidden="true"
                        >
                          ♪
                        </span>
                      ) : null}
                      <PixelItemBadge product={item} mood={mood} />
                    </span>
                  ) : focusedRoom && focusedRoom === (c.zone ?? s.room) ? (
                    <span
                      className="anim-glow block size-3.5 border-2 border-[var(--px-ink)] bg-sun shadow-[1px_1px_0_var(--px-ink)] transition-transform group-hover:scale-125 group-focus-visible:scale-125"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="block size-3 border border-[var(--px-ink)]/50 bg-sun/65 opacity-0 transition-all group-hover:scale-125 group-hover:opacity-100 group-focus-visible:scale-125 group-focus-visible:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })
          : SPOTS.map(s => {
              const c = resolveSpotCoord(s.id)
              const item = placed[s.id] ? index[placed[s.id]] : undefined
              if (!c || !item) return null
              const [sx, sy] = tileToScreen(plan, c.gx, c.gy, c.z)
              return (
                <div
                  key={s.id}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${(sx / WORLD_W) * 100}%`, top: `${(sy / WORLD_H) * 100}%` }}
                >
                  <span className={`block ${speakerSizeClass(item)}`}>
                    <PixelItemBadge product={item} mood={mood} />
                  </span>
                </div>
              )
            })}
      </div>
    </div>
  )
}
