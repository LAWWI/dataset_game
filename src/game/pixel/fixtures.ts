import { INK_D, INK_IN, type IsoProjector, type Mood, type PxCore, type PxSprite } from './core'
import type { PixelPalette, RoomPalette } from './palettes'
import { FIXTURE_DEFS, itemFootprint, type GridItem } from './plans'
import type { SpriteKey } from './sprites'

export type FixtureSpriteCache = Record<SpriteKey, PxSprite>

function drawMiniChair(
  px: PxCore,
  I: IsoProjector,
  u: number,
  v: number,
  facing: 'px' | 'nx' | 'py' | 'ny',
  pal: PixelPalette,
) {
  const s = 0.56
  // 4 slender chair legs
  for (const [lu, lv] of [
    [u + 0.05, v + 0.05],
    [u + s - 0.14, v + 0.05],
    [u + 0.05, v + s - 0.14],
    [u + s - 0.14, v + s - 0.14],
  ]) {
    px.isoBoxD(I, lu, lv, 0.09, 0.09, 7, pal.woodD, pal.woodM, pal.woodL, INK_IN)
  }
  // Cushion seat
  px.isoBoxD((a, b, z = 0) => I(a, b, z + 7), u, v, s, s, 2.5, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
  // Backrest opposite facing direction
  const Ib = (a: number, b: number, z = 0) => I(a, b, z + 9.5)
  if (facing === 'py') px.isoBoxD(Ib, u, v, s, 0.12, 9.5, pal.woodD, pal.woodM, pal.woodL, INK_D)
  else if (facing === 'ny') px.isoBoxD(Ib, u, v + s - 0.12, s, 0.12, 9.5, pal.woodD, pal.woodM, pal.woodL, INK_D)
  else if (facing === 'px') px.isoBoxD(Ib, u, v, 0.12, s, 9.5, pal.woodD, pal.woodM, pal.woodL, INK_D)
  else px.isoBoxD(Ib, u + s - 0.12, v, 0.12, s, 9.5, pal.woodD, pal.woodM, pal.woodL, INK_D)
}

/**
 * Renders any House/Apartment fixture in crisp Style B 1:1 pixel art honoring `it.facing`
 * and leaving generous flat/clear surfaces for buyable items.
 */
export function drawFixtureToPx(
  px: PxCore,
  I: IsoProjector,
  it: GridItem,
  pal: PixelPalette,
  rp: RoomPalette,
  mood: Mood,
  spriteCache: FixtureSpriteCache,
) {
  const def = FIXTURE_DEFS[it.def]
  const fp = itemFootprint(it)
  const [fx, fy] = I(it.gx + fp.w * 0.5, it.gy + fp.d * 0.5, 0)
  const Iw = (u: number, v: number, z = 0): [number, number] => I(it.gx + u, it.gy + v, z)
  const facing = it.facing ?? 'py'
  const rotated = fp.w !== def.w || fp.d !== def.d
  const brass = mood === 'night' ? '#ffd670' : '#ffe67a'
  const cream = mood === 'night' ? '#ebe0ec' : '#fffaf0'
  const creamD = mood === 'night' ? '#bfb0c4' : '#e6d8c5'

  // Pre-rendered Style B sprite for speaker trio (already faces +y cleanly)
  if (it.def === 'speakers' && !rotated && def.ax !== undefined && def.ay !== undefined) {
    px.stamp1to1(spriteCache.speakers, Math.round(fx + def.ax), Math.round(fy + def.ay))
    return
  }

  // ---- AQUARIUM (replaces h_spk on House back wall; lush planted tank w/ glowing LED & tropical fish!) ----
  if (it.def === 'aquarium') {
    const Ib = (u: number, v: number, z = 0) => Iw(u, v, z + 2.5)
    // Short recessed plinth legs
    for (const [lu, lv] of [
      [0.2, 0.2],
      [fp.w - 0.42, 0.2],
      [0.2, fp.d - 0.72],
      [fp.w - 0.42, fp.d - 0.72],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.22, 0.22, 2.5, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    }
    // Walnut cabinet stand w/ 3 recessed doors & brass pulls
    px.isoBoxD(Ib, 0.14, 0.12, fp.w - 0.28, fp.d - 0.56, 17.5, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    const fY = fp.d - 0.44
    px.line(...Ib(1.05, fY, 1.8), ...Ib(1.05, fY, 16), INK_IN)
    px.line(...Ib(1.95, fY, 1.8), ...Ib(1.95, fY, 16), INK_IN)
    px.set(...Ib(0.88, fY, 11.5), brass)
    px.set(...Ib(1.22, fY, 11.5), brass)
    px.set(...Ib(2.12, fY, 11.5), brass)

    // Framed glass tank sitting on cabinet
    const It = (u: number, v: number, z = 0) => Ib(u, v, z + 17.5)
    const tankW = fp.w - 0.42
    const tankD = fp.d - 0.7
    const tH = 26
    // Bottom black trim + deep-teal-to-aqua water volume
    px.isoBoxD(It, 0.21, 0.18, tankW, tankD, 1.6, '#141a24', '#1f2836', '#334257', INK_D)
    px.isoBoxD((u, v, z = 0) => It(u, v, z + 1.6), 0.24, 0.21, tankW - 0.06, tankD - 0.06, tH - 3.6, ['#16667d', '#0f4659'], ['#5bd9eb', '#1e7f99'], ['#b8f7ff', '#6de0f2'], INK_IN)
    // Sandy gravel bed across the bottom front
    px.polyRamp([It(0.24, tankD + 0.15, 1.6), It(tankW + 0.18, tankD + 0.15, 1.6), It(tankW + 0.18, tankD + 0.15, 5.2), It(0.24, tankD + 0.15, 5.2)], ['#f0d3a3', '#bd9462'], 'y')
    // Mossy aquascape rocks + swaying green aquatic plants
    px.discD(...It(0.8, tankD + 0.15, 6.2), 5.2, 3.2, ['#6b737d', '#3e444d'], INK_IN)
    for (const [pu, pz, ph, col] of [
      [0.46, 5.2, 13, '#58bd78'],
      [0.62, 5.4, 10, '#aef2b5'],
      [1.82, 5.2, 14, '#3ea669'],
      [2.02, 5.2, 16, '#87ed9c'],
      [2.2, 5.2, 11, '#58bd78'],
    ] as const) {
      px.line(...It(pu, tankD + 0.15, pz), ...It(pu + 0.04, tankD + 0.15, pz + ph), col)
      px.line(...It(pu + 0.04, tankD + 0.15, pz + ph * 0.5), ...It(pu - 0.08, tankD + 0.15, pz + ph * 0.8), '#aef2b5')
    }
    // Colorful pixel tropical fish (orange clownfish, yellow tang, neon tetra!)
    const [f1x, f1y] = It(1.05, tankD + 0.15, 14.5)
    px.rect(f1x, f1y, 5, 3, '#ff7b47')
    px.set(f1x + 2, f1y + 1, '#fff8eb')
    px.rect(f1x - 2, f1y + 1, 2, 2, '#ff7b47')
    const [f2x, f2y] = It(1.62, tankD + 0.15, 18.2)
    px.rect(f2x, f2y, 4, 3, '#ffe052')
    px.set(f2x + 4, f2y + 1, '#ffbc33')
    const [f3x, f3y] = It(1.28, tankD + 0.15, 9.8)
    px.rect(f3x, f3y, 4, 2, '#5cf7ed')
    px.set(f3x + 3, f3y + 1, '#ff5c7a')
    // Rising air bubbles + diagonal glass sheen highlight
    for (const [bu, bz] of [[0.52, 15], [0.58, 19], [0.5, 22], [2.1, 14], [2.16, 18]]) {
      px.set(...It(bu, tankD + 0.15, bz), '#e8fcff')
    }
    px.line(...It(0.42, tankD + 0.15, 6), ...It(0.92, tankD + 0.15, 22), '#c9f8ff')
    px.line(...It(1.52, tankD + 0.15, 8), ...It(1.88, tankD + 0.15, 20), '#e0fbff')
    // Canopy rim + glowing overhead aquarium LED bar
    px.isoBoxD((u, v, z = 0) => It(u, v, z + tH - 2), 0.18, 0.15, tankW + 0.06, tankD + 0.06, 2.8, '#141a24', '#263142', '#445369', INK_D)
    px.line(...It(0.32, tankD + 0.18, tH - 2), ...It(tankW + 0.08, tankD + 0.18, tH - 2), mood === 'day' ? '#c9f8ff' : '#80fff5')
    if (pal.lampOn) {
      const [gx, gy] = It(tankW * 0.5 + 0.2, tankD * 0.5 + 0.2, 14)
      px.ditherGlow(gx, gy, 24, '#80f5ff', '#28a8c7', mood === 'night' ? 0.34 : 0.2)
    }
    return
  }

  // ---- TV CREDENZA (faces +x toward House sofa, or -x toward Apartment sofa, or +y sprite) ----
  if (it.def === 'tv') {
    if (!rotated && facing === 'py' && def.ax !== undefined && def.ay !== undefined) {
      px.stamp1to1(spriteCache.tv, Math.round(fx + def.ax), Math.round(fy + def.ay))
      return
    }
    const faceNegX = facing === 'nx'
    // Tapered walnut legs w/ brass tips
    for (const [lu, lv] of [
      [0.2, 0.22],
      [fp.w - 0.52, 0.22],
      [0.2, fp.d - 0.42],
      [fp.w - 0.52, fp.d - 0.42],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.2, 0.2, 4.5, pal.woodD, pal.woodM, pal.woodL, INK_IN)
      px.isoBoxD(Iw, lu, lv, 0.2, 0.2, 1.2, pal.accD, brass, pal.accT, INK_IN)
    }
    const Ib = (u: number, v: number, z = 0) => Iw(u, v, z + 4.5)
    if (faceNegX) {
      // Back flat against outer right wall (x=8); screen & soundbar face -x toward a_sofa!
      px.isoBoxD(Ib, 0.26, 0.1, fp.w - 0.4, fp.d - 0.2, 12.5, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
      // Clean solid paneled back edge facing viewer (+x)
      px.line(...Ib(fp.w - 0.14, 0.95, 1.6), ...Ib(fp.w - 0.14, 0.95, 11), pal.grain)
      px.line(...Ib(fp.w - 0.14, fp.d - 0.95, 1.6), ...Ib(fp.w - 0.14, fp.d - 0.95, 11), pal.grain)
      const It = (u: number, v: number, z = 0) => Ib(u, v, z + 12.5)
      // Soundbar closer to sofa (-x edge)
      px.isoBoxD(It, 0.52, 0.65, 0.24, fp.d - 1.3, 2.8, '#1a1f2e', '#38425c', '#5a698c', INK_IN)
      // Pedestal stand + sleek framed TV facing -x (rear bezel faces +x!)
      px.isoBoxD(It, 1.12, fp.d * 0.5 - 0.35, 0.28, 0.7, 2.6, '#1a1f2e', '#323c54', '#566485', INK_IN)
      px.isoBoxD((u, v, z = 0) => It(u, v, z + 2.6), 1.18, 0.45, 0.2, fp.d - 0.9, 21, '#181c2b', '#2b344d', '#4c5d80', INK_D)
      // Subtle glowing rim peeking along -x edge of screen
      px.line(...It(1.17, 0.55, 5), ...It(1.17, 0.55, 21), pal.screenOn ? '#ff9e6b' : '#6ee8e6')
      return
    }
    // Low walnut credenza facing +x (keeps front/side ledges clean for buyable speakers!)
    px.isoBoxD(Ib, 0.14, 0.1, fp.w - 0.42, fp.d - 0.2, 12.5, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    const frontX = fp.w - 0.28
    px.line(...Ib(frontX, 0.95, 1.2), ...Ib(frontX, 0.95, 11.4), INK_IN)
    px.line(...Ib(frontX, fp.d - 0.95, 1.2), ...Ib(frontX, fp.d - 0.95, 11.4), INK_IN)
    for (let v = 0.28; v < 0.88; v += 0.2) px.line(...Ib(frontX, v, 1.6), ...Ib(frontX, v, 11), pal.grain)
    for (let v = fp.d - 0.88; v < fp.d - 0.24; v += 0.2) px.line(...Ib(frontX, v, 1.6), ...Ib(frontX, v, 11), pal.grain)
    px.polyRamp([Ib(frontX, 1.02, 2.2), Ib(frontX, fp.d - 1.02, 2.2), Ib(frontX, fp.d - 1.02, 6.2), Ib(frontX, 1.02, 6.2)], '#1e2230')
    px.set(...Ib(frontX, 1.35, 4.2), pal.lampOn ? pal.led : pal.accT[0])
    px.set(...Ib(frontX, 0.82, 6.5), brass)
    px.set(...Ib(frontX, fp.d - 0.82, 6.5), brass)

    const It = (u: number, v: number, z = 0) => Ib(u, v, z + 12.5)
    px.isoBoxD(It, 0.42, fp.d * 0.5 - 0.35, 0.28, 0.7, 2.6, '#1a1f2e', '#323c54', '#566485', INK_IN)
    px.isoBoxD((u, v, z = 0) => It(u, v, z + 2.6), 0.48, 0.45, 0.2, fp.d - 0.9, 21, '#181c2b', '#2b344d', '#4c5d80', INK_D)
    const scr: [number, number][] = [
      It(0.68, 0.58, 4.2),
      It(0.68, fp.d - 0.58, 4.2),
      It(0.68, fp.d - 0.58, 22),
      It(0.68, 0.58, 22),
    ]
    px.polyRamp(scr, pal.screenOn ? ['#2d2863', '#8c4775', '#ff9e6b'] : ['#6ee8e6', '#299ead'], 'y')
    if (pal.screenOn) {
      const [sx, sy] = It(0.68, fp.d * 0.5, 13.5)
      px.discD(sx, sy, 3.0, 3.0, ['#fff8c4', '#ffbe55'])
    }
    // Slim soundbar bar on front ledge
    px.isoBoxD(It, 0.88, 0.65, 0.24, fp.d - 1.3, 2.8, '#1a1f2e', '#38425c', '#5a698c', INK_IN)
    px.set(...It(1.12, fp.d * 0.5, 1.4), pal.lampOn ? pal.led : pal.accT[0])
    return
  }

  // ---- SOFA (true facing: 'nx' faces TV at x=0; 'px' faces +x; 'py' uses Style B sprite) ----
  if (it.def === 'sofa') {
    if (!rotated && facing === 'py' && def.ax !== undefined && def.ay !== undefined) {
      px.stamp1to1(spriteCache.sofa, Math.round(fx + def.ax), Math.round(fy + def.ay))
      return
    }
    const faceNegX = facing === 'nx'
    // 4 tapered legs w/ brass caps (seated solidly beneath plinth, zero floating gap)
    for (const [lu, lv] of [
      [0.16, 0.16],
      [fp.w - 0.38, 0.16],
      [0.16, fp.d - 0.38],
      [fp.w - 0.38, fp.d - 0.38],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.22, 0.22, 4.6, pal.woodD, pal.woodM, pal.woodL, INK_IN)
      px.isoBoxD(Iw, lu, lv, 0.22, 0.22, 1.2, pal.accD, brass, pal.accT, INK_IN)
    }
    const Ib = (u: number, v: number, z = 0) => Iw(u, v, z + 4.4)
    // Solid wood plinth
    px.isoBoxD(Ib, 0.08, 0.08, fp.w - 0.16, fp.d - 0.16, 4.2, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')

    const Is = (u: number, v: number, z = 0) => Ib(u, v, z + 4.2)
    const midV = fp.d * 0.5
    if (faceNegX) {
      // Backrest sits on +x (near-right side); seat cushions open toward -x (toward h_tv!)
      const seatW = fp.w - 0.62
      // Far armrest stops flush at backrest inner edge (no jagged corner notch!)
      px.isoBoxD(Is, 0.08, 0.08, fp.w - 0.6, 0.28, 10.5, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
      // 2 plump seat cushions facing -x
      px.isoBoxD(Is, 0.08, 0.36, seatW, midV - 0.36, 7.2, pal.priD, pal.priM, pal.priT, INK_IN, pal.priHi)
      px.isoBoxD(Is, 0.08, midV, seatW, midV - 0.36, 7.2, pal.priD, pal.priM, pal.priT, INK_IN, pal.priHi)
      // Two cozy throw pillows tucked cleanly against +x backrest
      px.isoBoxD((u, v, z = 0) => Is(u, v, z + 7.2), seatW - 0.42, 0.46, 0.4, 0.62, 4.6, pal.accD, pal.accM, pal.accT, INK_IN, cream)
      px.isoBoxD((u, v, z = 0) => Is(u, v, z + 7.2), seatW - 0.42, fp.d - 1.1, 0.4, 0.62, 4.6, pal.secD, pal.secM, pal.secT, INK_IN, cream)
      // Folded throw blanket draped gently along far seat edge
      px.isoBoxD((u, v, z = 0) => Is(u, v, z + 7.2), 0.12, 0.55, 0.55, 0.58, 1.4, pal.accD, pal.accM, pal.accT, INK_IN)
      // Tall continuous backrest on +x side (facing -x!)
      px.isoBoxD(Is, fp.w - 0.52, 0.08, 0.44, fp.d - 0.16, 17, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
      px.line(...Is(fp.w - 0.08, 0.35, 11.5), ...Is(fp.w - 0.08, fp.d - 0.35, 11.5), pal.priHi)
      px.line(...Is(fp.w - 0.08, 0.35, 3.5), ...Is(fp.w - 0.08, fp.d - 0.35, 3.5), pal.grain)
      // Near armrest stops flush at backrest inner edge
      px.isoBoxD(Is, 0.08, fp.d - 0.36, fp.w - 0.6, 0.28, 10.5, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
      return
    }
    // Facing +x: continuous tall backrest at x=0.08..0.52; armrests start cleanly at x=0.52 (no overlapping seam/notch!)
    px.isoBoxD(Is, 0.08, 0.08, 0.44, fp.d - 0.16, 17, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
    px.isoBoxD(Is, 0.52, 0.08, fp.w - 0.6, 0.28, 10.5, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
    px.isoBoxD(Is, 0.52, 0.36, fp.w - 0.62, midV - 0.36, 7.2, pal.priD, pal.priM, pal.priT, INK_IN, pal.priHi)
    px.isoBoxD(Is, 0.52, midV, fp.w - 0.62, midV - 0.36, 7.2, pal.priD, pal.priM, pal.priT, INK_IN, pal.priHi)
    // Cozy lower throw pillows tucked snug against backrest
    px.isoBoxD((u, v, z = 0) => Is(u, v, z + 7.2), 0.53, 0.46, 0.38, 0.6, 4.6, pal.accD, pal.accM, pal.accT, INK_IN, cream)
    px.isoBoxD((u, v, z = 0) => Is(u, v, z + 7.2), 0.53, fp.d - 1.08, 0.38, 0.6, 4.6, pal.secD, pal.secM, pal.secT, INK_IN, cream)
    px.isoBoxD(Is, 0.52, fp.d - 0.36, fp.w - 0.6, 0.28, 10.5, pal.priD, pal.priM, pal.priT, INK_D, pal.priHi)
    return
  }

  // ---- BOOKSHELF (facing +x flat against left wall x=0; strict bottom-to-top painter order!) ----
  if (it.def === 'shelf') {
    if (facing === 'py' && def.ax !== undefined && def.ay !== undefined) {
      px.stamp1to1(spriteCache.shelf, Math.round(fx + def.ax), Math.round(fy + def.ay))
      return
    }
    const backD = 0.96
    // 4 short wooden feet seated cleanly below the bottom frame
    for (const [lu, lv] of [
      [0.14, 0.14],
      [backD - 0.2, 0.14],
      [0.14, fp.d - 0.34],
      [backD - 0.2, fp.d - 0.34],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.18, 0.2, 3.2, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    }
    const Ib = (u: number, v: number, z = 0) => Iw(u, v, z + 3.2)
    // 1) Dark recessed back panel + far side panel
    px.isoBoxD(Ib, 0.08, 0.1, 0.16, fp.d - 0.2, 43, pal.woodD, ['#2a1d2e', '#1c1221'], pal.woodL, INK_D)
    px.isoBoxD(Ib, 0.08, 0.1, backD, 0.16, 43, pal.woodD, pal.woodM, pal.woodL, INK_D)

    // 2) Bottom shelf plank (z=0..2.2) → bottom books (strictly inside cubby, u=0.28..0.76, h<=9.2)
    px.isoBoxD(Ib, 0.22, 0.22, backD - 0.2, fp.d - 0.44, 2.2, pal.woodD, pal.woodM, pal.woodL, INK_IN, '#ffe3b3')
    const bCols: [number, string, string, number][] = [
      [0.34, '#f25c54', '#a83438', 8.8],
      [0.54, '#299ead', '#1a6175', 8.0],
      [0.74, '#ffca3d', '#ba7e14', 9.2],
      [0.94, '#9b7ed9', '#5a418f', 7.8],
      [1.22, '#58bd78', '#2a7046', 8.6],
      [1.42, '#fff4dc', '#bfb09a', 7.6],
    ]
    for (const [bv, cL, cR, bh] of bCols) {
      px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 2.2), 0.28, bv, 0.48, 0.16, bh, cR, cL, cream, INK_IN)
    }

    // 3) Middle shelf plank (z=14..16.2) → stacked books + crisp visible ceramic vase
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 14), 0.22, 0.22, backD - 0.2, fp.d - 0.44, 2.2, pal.woodD, pal.woodM, pal.woodL, INK_IN, '#ffe3b3')
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 16.2), 0.28, 0.36, 0.48, 0.56, 2.3, pal.secD, pal.secM, pal.secT, INK_IN)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 18.5), 0.3, 0.38, 0.44, 0.52, 2.2, pal.priD, pal.priM, pal.priT, INK_IN)
    const [vx, vy] = Ib(0.56, 1.24, 20.4)
    px.discD(vx, vy, 3.0, 4.0, ['#fffbf0', '#d9c5ae'], INK_IN)
    px.discD(vx, vy - 3.6, 1.5, 1.2, ['#d9c5ae', '#9c8670'], INK_IN)

    // 4) Upper shelf plank (z=28..30.2) → upright colorful books + small accent box
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 28), 0.22, 0.22, backD - 0.2, fp.d - 0.44, 2.2, pal.woodD, pal.woodM, pal.woodL, INK_IN, '#ffe3b3')
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 30.2), 0.28, 0.34, 0.46, 0.16, 8.6, '#a83438', '#f28cab', cream, INK_IN)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 30.2), 0.28, 0.52, 0.46, 0.16, 7.8, '#1a6175', '#6ee8e6', cream, INK_IN)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 30.2), 0.28, 0.7, 0.46, 0.16, 9.0, '#8a5e18', '#ffca3d', cream, INK_IN)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 30.2), 0.32, 1.12, 0.36, 0.36, 4.2, pal.priD, pal.priM, pal.priT, INK_IN)

    // 5) Near side panel + flat open top deck (clear for buyable l_shelf items!)
    px.isoBoxD(Ib, 0.08, fp.d - 0.26, backD, 0.16, 43, pal.woodD, pal.woodM, pal.woodL, INK_D)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 43), 0.04, 0.04, backD + 0.12, fp.d - 0.08, 2.6, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')

    // 6) Tiny potted trailing vine on far top corner (keeps center/near top clear for l_shelf!)
    const [pxX, pxY] = Ib(0.55, 0.38, 49.5)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 45.6), 0.35, 0.22, 0.4, 0.36, 4, '#9c523b', '#d97a58', '#f0a078', INK_IN)
    px.discD(pxX, pxY - 2, 4.2, 3.2, ['#9ef794', '#3dc770', '#1d6945'], INK_IN)
    px.discD(pxX + 4, pxY + 3, 2.2, 1.8, ['#82f2a0', '#3ab875'], INK_IN)
    return
  }

  // ---- DINING TABLE (4-seat for 2×2 Apartment; 6-seat extended upper-right for 2×3 House!) ----
  if (it.def === 'table') {
    const isLong = fp.d >= 3
    if (isLong) {
      // Far head chair (-y) + 2 left side chairs (-x) draw FIRST
      drawMiniChair(px, Iw, 0.72, 0.02, 'py', pal)
      drawMiniChair(px, Iw, 0.02, 0.68, 'px', pal)
      drawMiniChair(px, Iw, 0.02, 1.72, 'px', pal)
      // 4 real table legs
      for (const [lu, lv] of [
        [0.46, 0.48],
        [fp.w - 0.64, 0.48],
        [0.46, fp.d - 0.68],
        [fp.w - 0.64, fp.d - 0.68],
      ]) {
        px.isoBoxD(Iw, lu, lv, 0.16, 0.16, 13.5, pal.woodD, pal.woodM, pal.woodL, INK_IN)
      }
      // Beveled long oak tabletop
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 13.5), 0.34, 0.34, fp.w - 0.68, fp.d - 0.68, 3, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
      // Long woven runner + center bowl + 4 side place settings
      const It = (u: number, v: number, z = 0) => Iw(u, v, z + 16.5)
      px.polyRamp([It(0.84, 0.38), It(1.18, 0.38), It(1.18, fp.d - 0.38), It(0.84, fp.d - 0.38)], pal.priT, 'diag')
      const [bx, by] = It(1.0, 1.5, 1.5)
      px.discD(bx, by, 4.8, 3.0, [cream, creamD], INK_IN)
      px.set(bx - 1, by - 1, '#ff7566')
      px.set(bx + 1, by - 1, '#ffca3d')
      for (const [pu, pv] of [[0.58, 0.96], [1.42, 0.96], [0.58, 2.04], [1.42, 2.04]]) {
        px.discD(...It(pu, pv), 2.8, 1.6, cream, INK_IN)
      }
      // Near right side chairs (+x) + near head chair (+y) draw LAST
      drawMiniChair(px, Iw, fp.w - 0.58, 0.68, 'nx', pal)
      drawMiniChair(px, Iw, fp.w - 0.58, 1.72, 'nx', pal)
      drawMiniChair(px, Iw, 0.72, fp.d - 0.58, 'ny', pal)
      return
    }
    // Compact 2-seat (top-right + bottom-right) or 4-seat table
    const twoSeat = it.variant === 'twoSeat'
    drawMiniChair(px, Iw, 0.72, 0.04, 'py', pal)
    if (!twoSeat) drawMiniChair(px, Iw, 0.04, 0.72, 'px', pal)
    for (const [lu, lv] of [
      [0.44, 0.44],
      [fp.w - 0.62, 0.44],
      [0.44, fp.d - 0.62],
      [fp.w - 0.62, fp.d - 0.62],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.16, 0.16, 13.5, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    }
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 13.5), 0.32, 0.32, fp.w - 0.64, fp.d - 0.64, 3, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    const It = (u: number, v: number, z = 0) => Iw(u, v, z + 16.5)
    px.polyRamp([It(0.84, 0.36), It(1.18, 0.36), It(1.18, fp.d - 0.36), It(0.84, fp.d - 0.36)], pal.priT, 'diag')
    const [bx, by] = It(1.0, 1.0, 1.5)
    px.discD(bx, by, 4.5, 2.8, [cream, creamD], INK_IN)
    px.set(bx - 1, by - 1, '#ff7566')
    px.set(bx + 1, by - 1, '#ffca3d')
    if (twoSeat) {
      px.discD(...It(1.0, 0.62), 2.8, 1.6, cream, INK_IN)
      px.discD(...It(1.42, 1.0), 2.8, 1.6, cream, INK_IN)
    } else {
      px.discD(...It(0.56, 1.0), 3.0, 1.7, cream, INK_IN)
      px.discD(...It(1.44, 1.0), 3.0, 1.7, cream, INK_IN)
    }
    drawMiniChair(px, Iw, fp.w - 0.6, 0.72, 'nx', pal)
    if (!twoSeat) drawMiniChair(px, Iw, 0.72, fp.d - 0.6, 'ny', pal)
    return
  }

  // ---- RETRO FRIDGE (faces +x into kitchen in House; +y fallback in Apartment!) ----
  if (it.def === 'fridge') {
    const fTop: [string, string] = ['#ffffff', '#eaf5f2']
    const fLeft: [string, string] = ['#eaf5f2', '#c8e0de']
    const fRight: [string, string] = ['#b8d4d6', '#91b3b8']
    px.isoBoxD(Iw, 0.1, 0.1, 0.84, 0.84, 2.2, pal.woodD, '#2f2936', '#4a4354', INK_D)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 2.2), 0.08, 0.08, 0.86, 0.86, 38, fRight, fLeft, fTop, INK_D, '#ffffff')
    if (facing === 'px') {
      // Doors, handles & magnets on +x (down-right) face opening cleanly into the kitchen!
      px.line(...Iw(0.94, 0.08, 26), ...Iw(0.94, 0.94, 26), INK_IN)
      px.line(...Iw(0.94, 0.8, 30), ...Iw(0.94, 0.8, 36.5), brass)
      px.line(...Iw(0.94, 0.8, 12), ...Iw(0.94, 0.8, 22), brass)
      px.set(...Iw(0.94, 0.34, 32), '#ff7566')
      px.set(...Iw(0.94, 0.48, 29), '#ffca3d')
      px.set(...Iw(0.94, 0.32, 19), '#299ead')
    } else if (facing === 'ny') {
      // Back against bath wall (y=12), doors open toward -y kitchen walkway!
      px.line(...Iw(0.08, 0.94, 24), ...Iw(0.94, 0.94, 24), '#a8c2c4')
      // Subtle top door-gap notch & side brass handle lip visible from front
      px.line(...Iw(0.94, 0.14, 26), ...Iw(0.94, 0.14, 36), brass)
      px.line(...Iw(0.94, 0.14, 12), ...Iw(0.94, 0.14, 22), brass)
      px.line(...Iw(0.1, 0.08, 40.2), ...Iw(0.92, 0.08, 40.2), INK_IN)
    } else {
      px.line(...Iw(0.08, 0.94, 26), ...Iw(0.94, 0.94, 26), INK_IN)
      px.line(...Iw(0.8, 0.94, 30), ...Iw(0.8, 0.94, 36.5), brass)
      px.line(...Iw(0.8, 0.94, 12), ...Iw(0.8, 0.94, 22), brass)
      px.set(...Iw(0.32, 0.94, 32), '#ff7566')
      px.set(...Iw(0.46, 0.94, 29), '#ffca3d')
      px.set(...Iw(0.3, 0.94, 19), '#299ead')
    }
    const [bx, by] = Iw(0.36, 0.36, 41)
    px.discD(bx, by, 3.6, 2.2, pal.accT, INK_IN)
    return
  }

  // ---- KITCHEN COUNTER (main: sink+stove; island: prep/coffee bar!) ----
  if (it.def === 'kitchenCounter') {
    const isIsland = it.variant === 'island' || facing === 'nx' || facing === 'ny'
    const alongY = fp.d > fp.w
    if (isIsland && !alongY) {
      // Horizontal prep / coffee bar facing -y into Apartment kitchen walkway (NO duplicate sink or stove!)
      px.isoBoxD(Iw, 0.06, 0.14, fp.w - 0.12, 0.72, 3, '#2e2630', '#3d3340', pal.priD, INK_D)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 3), 0.06, 0.1, fp.w - 0.12, 0.78, 16, pal.priD, pal.priM, pal.woodL, INK_D)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 19), 0.02, 0.04, fp.w - 0.04, 0.92, 2.4, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
      px.line(...Iw(1.0, 0.88, 5), ...Iw(1.0, 0.88, 18), INK_IN)
      px.line(...Iw(2.0, 0.88, 5), ...Iw(2.0, 0.88, 18), INK_IN)
      const It = (u: number, v: number, z = 0) => Iw(u, v, z + 21.4)
      // Espresso / coffee maker + mugs on tray + canisters
      px.isoBoxD(It, 0.28, 0.26, 0.56, 0.48, 9, '#2b2833', '#423d4d', '#6e687a', INK_D)
      px.set(...It(0.42, 0.26, 7.2), pal.lampOn ? '#58f2e8' : '#ff7566')
      px.polyRamp([It(1.06, 0.24), It(1.58, 0.24), It(1.58, 0.72), It(1.06, 0.72)], pal.woodM)
      px.isoBoxD(It, 1.14, 0.34, 0.18, 0.18, 2.8, creamD, cream, '#ffffff', INK_IN)
      px.isoBoxD(It, 1.36, 0.34, 0.18, 0.18, 2.8, pal.accD, pal.accT, '#ffffff', INK_IN)
      px.isoBoxD(It, 2.24, 0.34, 0.24, 0.24, 4.8, creamD, cream, pal.woodL, INK_IN)
      px.isoBoxD(It, 2.52, 0.36, 0.22, 0.22, 3.8, pal.secD, pal.secT, pal.woodL, INK_IN)
      return
    }
    if (isIsland) {
      // Prep / Coffee Bar Island facing -x into kitchen (NO duplicate sink or stove!)
      px.isoBoxD(Iw, 0.14, 0.06, 0.72, fp.d - 0.12, 3, '#2e2630', '#3d3340', pal.priD, INK_D)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 3), 0.1, 0.06, 0.78, fp.d - 0.12, 16, pal.priD, pal.priM, pal.woodL, INK_D)
      // Beveled butcher-block top overhanging gently toward dining side
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 19), 0.04, 0.02, 0.94, fp.d - 0.04, 2.4, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
      // Subtle paneled vertical trim on dining-facing +x side
      px.line(...Iw(0.88, 1.0, 5), ...Iw(0.88, 1.0, 18), INK_IN)
      px.line(...Iw(0.88, 2.0, 5), ...Iw(0.88, 2.0, 18), INK_IN)
      const It = (u: number, v: number, z = 0) => Iw(u, v, z + 21.4)
      // Espresso / coffee maker (far end)
      px.isoBoxD(It, 0.25, 0.28, 0.48, 0.56, 9, '#2b2833', '#423d4d', '#6e687a', INK_D)
      px.isoBoxD((u, v, z = 0) => It(u, v, z + 2), 0.16, 0.4, 0.14, 0.3, 4.5, '#1b1821', '#2c2936', '#585266', INK_IN)
      px.set(...It(0.24, 0.38, 7.2), pal.lampOn ? '#58f2e8' : '#ff7566')
      // Two tiny coffee mugs on a tray
      px.polyRamp([It(0.22, 1.05), It(0.7, 1.05), It(0.7, 1.56), It(0.22, 1.56)], pal.woodM)
      px.isoBoxD(It, 0.3, 1.12, 0.18, 0.18, 2.8, creamD, cream, '#ffffff', INK_IN)
      px.isoBoxD(It, 0.3, 1.34, 0.18, 0.18, 2.8, pal.accD, pal.accT, '#ffffff', INK_IN)
      // Wooden-lid canisters (leaves open prep corner at v=2.1..2.8!)
      px.isoBoxD(It, 0.32, 2.38, 0.24, 0.24, 4.8, creamD, cream, pal.woodL, INK_IN)
      px.isoBoxD(It, 0.34, 2.66, 0.22, 0.22, 3.8, pal.secD, pal.secT, pal.woodL, INK_IN)
      return
    }

    // Main Sink + Stove Counter (vertical along Y in House; horizontal along X in Apartment!)
    if (alongY) {
      px.isoBoxD(Iw, 0.08, 0.05, 0.82, fp.d - 0.1, 3, '#2e2630', '#3d3340', pal.priD, INK_D)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 3), 0.06, 0.05, 0.86, fp.d - 0.1, 17, pal.priD, pal.priM, [cream, creamD], INK_D)
      // 3 paneled cabinet doors + brass knobs on +x face
      for (const dv of [1.0, 2.0]) px.line(...Iw(0.92, dv, 5), ...Iw(0.92, dv, 18.5), INK_IN)
      px.set(...Iw(0.92, 0.78, 14), brass)
      px.set(...Iw(0.92, 1.18, 14), brass)
      px.set(...Iw(0.92, 2.18, 14), brass)
      // Stainless sink basin + gooseneck chrome faucet
      px.polyRamp([Iw(0.2, 0.24, 20), Iw(0.8, 0.24, 20), Iw(0.8, 1.0, 20), Iw(0.2, 1.0, 20)], ['#7c92a3', '#425263'])
      px.strokePoly([Iw(0.2, 0.24, 20), Iw(0.8, 0.24, 20), Iw(0.8, 1.0, 20), Iw(0.2, 1.0, 20)], INK_IN)
      px.set(...Iw(0.5, 0.62, 20), '#1f2833')
      px.line(...Iw(0.18, 0.62, 20), ...Iw(0.18, 0.62, 26), '#d9e3eb')
      px.line(...Iw(0.18, 0.62, 26), ...Iw(0.36, 0.62, 26), '#ffffff')
      // Small wooden cutting board in middle prep space
      px.polyRamp([Iw(0.26, 1.18, 20.1), Iw(0.76, 1.18, 20.1), Iw(0.76, 1.62, 20.1), Iw(0.26, 1.62, 20.1)], pal.woodL)
      px.strokePoly([Iw(0.26, 1.18, 20.1), Iw(0.76, 1.18, 20.1), Iw(0.76, 1.62, 20.1), Iw(0.26, 1.62, 20.1)], INK_IN)
      // Dark glass stove + glowing burners + saucepan
      px.polyRamp([Iw(0.2, 1.78, 20), Iw(0.82, 1.78, 20), Iw(0.82, 2.74, 20), Iw(0.2, 2.74, 20)], '#2a2d3d')
      px.discD(...Iw(0.46, 2.02, 20), 2.8, 1.6, pal.lampOn ? '#ff7566' : '#ef6351', INK_D)
      px.discD(...Iw(0.46, 2.48, 20), 2.4, 1.4, pal.lampOn ? '#ffca3d' : '#c98a38', INK_D)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 20), 0.34, 1.9, 0.3, 0.28, 3.6, pal.secD, pal.secT, '#3d3340', INK_IN)
      return
    }
    // Upgraded horizontal Sink + Stove Counter (Apartment facing +y)
    px.isoBoxD(Iw, 0.05, 0.08, fp.w - 0.1, 0.82, 3, '#2e2630', '#3d3340', pal.priD, INK_D)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 3), 0.05, 0.06, fp.w - 0.1, 0.86, 17, pal.priD, pal.priM, [cream, creamD], INK_D)
    for (const du of [1.0, 2.0]) px.line(...Iw(du, 0.92, 5), ...Iw(du, 0.92, 18.5), INK_IN)
    px.set(...Iw(0.78, 0.92, 14), brass)
    px.set(...Iw(1.18, 0.92, 14), brass)
    px.set(...Iw(2.18, 0.92, 14), brass)
    px.polyRamp([Iw(0.24, 0.2, 20), Iw(1.0, 0.2, 20), Iw(1.0, 0.78, 20), Iw(0.24, 0.78, 20)], ['#7c92a3', '#425263'])
    px.strokePoly([Iw(0.24, 0.2, 20), Iw(1.0, 0.2, 20), Iw(1.0, 0.78, 20), Iw(0.24, 0.78, 20)], INK_IN)
    px.set(...Iw(0.62, 0.5, 20), '#1f2833')
    px.line(...Iw(0.62, 0.18, 20), ...Iw(0.62, 0.18, 26), '#d9e3eb')
    px.line(...Iw(0.62, 0.18, 26), ...Iw(0.62, 0.36, 26), '#ffffff')
    px.polyRamp([Iw(1.18, 0.26, 20.1), Iw(1.62, 0.26, 20.1), Iw(1.62, 0.74, 20.1), Iw(1.18, 0.74, 20.1)], pal.woodL)
    px.strokePoly([Iw(1.18, 0.26, 20.1), Iw(1.62, 0.26, 20.1), Iw(1.62, 0.74, 20.1), Iw(1.18, 0.74, 20.1)], INK_IN)
    px.polyRamp([Iw(1.76, 0.2, 20), Iw(2.74, 0.2, 20), Iw(2.74, 0.78, 20), Iw(1.76, 0.78, 20)], '#2a2d3d')
    px.discD(...Iw(2.0, 0.46, 20), 2.8, 1.6, pal.lampOn ? '#ff7566' : '#ef6351', INK_D)
    px.discD(...Iw(2.46, 0.46, 20), 2.4, 1.4, pal.lampOn ? '#ffca3d' : '#c98a38', INK_D)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 20), 1.9, 0.32, 0.28, 0.3, 3.6, pal.secD, pal.secT, '#3d3340', INK_IN)
    return
  }

  // ---- BATHTUB (aligned on y=4 wall w/ water sheen, chrome riser, bottles & folded towel) ----
  if (it.def === 'tub') {
    px.isoBoxD(Iw, 0.05, 0.08, 1.9, 0.86, 15.5, '#cbd6de', '#eef4f7', '#ffffff', INK_D)
    // Recessed aqua water basin + wave highlights
    px.polyRamp([Iw(0.18, 0.22, 15.5), Iw(1.76, 0.22, 15.5), Iw(1.76, 0.8, 15.5), Iw(0.18, 0.8, 15.5)], ['#9aeaf7', '#38acc4'], 'diag')
    px.line(...Iw(0.3, 0.34, 15.5), ...Iw(0.85, 0.34, 15.5), '#ffffff')
    px.line(...Iw(1.05, 0.52, 15.5), ...Iw(1.52, 0.52, 15.5), '#d4f8ff')
    // Corner chrome faucet + showerhead riser
    px.line(...Iw(1.72, 0.48, 15.5), ...Iw(1.72, 0.48, 30), '#a8b7c2')
    px.line(...Iw(1.72, 0.48, 30), ...Iw(1.54, 0.48, 30), '#eef5fa')
    px.discD(...Iw(1.52, 0.48, 29), 2.4, 1.4, '#d4dde3', INK_IN)
    // Tiny shampoo bottles + neatly folded accent towel on front rim
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 15.5), 0.14, 0.1, 0.14, 0.12, 4.5, pal.accD, pal.accT, '#ffffff', INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 15.5), 0.32, 0.1, 0.14, 0.12, 3.6, pal.priD, pal.priT, '#ffffff', INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 15.5), 0.65, 0.78, 0.42, 0.2, 2.5, pal.secD, pal.secM, pal.secT, INK_IN)
    return
  }

  // ---- TOILET (sculpted tank + silver flush + rounded bowl + TP holder) ----
  if (it.def === 'toilet') {
    // Pedestal base
    px.isoBoxD(Iw, 0.3, 0.42, 0.42, 0.36, 6, '#cfd8de', '#edf2f5', '#ffffff', INK_IN)
    // Back porcelain tank + dual-flush button
    px.isoBoxD(Iw, 0.24, 0.1, 0.54, 0.28, 22, '#cfd8de', '#f5f9fb', '#ffffff', INK_D)
    px.rect(...Iw(0.46, 0.22, 22), 3, 2, '#9aaab5')
    // Sculpted seat & recessed bowl
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 6), 0.24, 0.36, 0.54, 0.48, 6.5, '#d4dde3', '#f2f6f8', '#ffffff', INK_D)
    const [bx, by] = Iw(0.5, 0.6, 12.6)
    px.discD(bx, by, 4.6, 2.7, ['#b8dbe3', '#e8f4f7'], INK_IN)
    // Tiny wall-mounted TP roll
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 12), 0.84, 0.16, 0.12, 0.14, 3.2, creamD, cream, '#ffffff', INK_IN)
    return
  }

  // ---- SINK VANITY (faces +x into bathroom when facing === 'px'!) ----
  if (it.def === 'vanity') {
    const facePx = facing === 'px'
    if (facePx) {
      px.isoBoxD(Iw, 0.08, 0.14, 0.78, 0.74, 17, pal.woodD, pal.woodM, pal.woodL, INK_D)
      // Double doors + brass knobs on +x face
      px.line(...Iw(0.86, 0.51, 2.5), ...Iw(0.86, 0.51, 14.5), INK_IN)
      px.set(...Iw(0.86, 0.4, 11.5), brass)
      px.set(...Iw(0.86, 0.62, 11.5), brass)
      // Marble countertop + recessed basin + chrome faucet on wall side (-x)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 17), 0.06, 0.1, 0.84, 0.82, 2.2, '#cfd8de', '#edf2f5', '#ffffff', INK_D)
      px.polyRamp([Iw(0.28, 0.24, 19.2), Iw(0.78, 0.24, 19.2), Iw(0.78, 0.76, 19.2), Iw(0.28, 0.76, 19.2)], ['#9ae4f2', '#52b4c9'], 'diag')
      px.set(...Iw(0.54, 0.5, 19.2), '#334d5c')
      px.line(...Iw(0.18, 0.5, 19.2), ...Iw(0.18, 0.5, 24), '#a8b7c2')
      px.line(...Iw(0.18, 0.5, 24), ...Iw(0.32, 0.5, 24), '#ffffff')
      // Tiny soap pump bottle
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 19.2), 0.16, 0.76, 0.14, 0.12, 3.8, pal.accD, pal.accT, '#ffffff', INK_IN)
      return
    }
    // Upgraded Sink Vanity facing +y into Apartment bath!
    px.isoBoxD(Iw, 0.12, 0.08, 0.76, 0.76, 17, pal.woodD, pal.woodM, pal.woodL, INK_D)
    px.line(...Iw(0.5, 0.84, 2.5), ...Iw(0.5, 0.84, 14.5), INK_IN)
    px.set(...Iw(0.39, 0.84, 11.5), brass)
    px.set(...Iw(0.61, 0.84, 11.5), brass)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 17), 0.08, 0.06, 0.84, 0.82, 2.2, '#cfd8de', '#edf2f5', '#ffffff', INK_D)
    px.polyRamp([Iw(0.24, 0.26, 19.2), Iw(0.76, 0.26, 19.2), Iw(0.76, 0.76, 19.2), Iw(0.24, 0.76, 19.2)], ['#9ae4f2', '#52b4c9'], 'diag')
    px.set(...Iw(0.5, 0.52, 19.2), '#334d5c')
    px.line(...Iw(0.5, 0.18, 19.2), ...Iw(0.5, 0.18, 24), '#a8b7c2')
    px.line(...Iw(0.5, 0.18, 24), ...Iw(0.5, 0.32, 24), '#ffffff')
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 19.2), 0.76, 0.14, 0.14, 0.12, 3.8, pal.accD, pal.accT, '#ffffff', INK_IN)
    return
  }

  // ---- QUEEN BED (compact slatted headboard so buyable b_wall stays visible; clean left edge for b_bedside!) ----
  if (it.def === 'bed') {
    // 4 short wooden frame legs
    for (const [lu, lv] of [
      [0.14, 0.38],
      [2.68, 0.38],
      [0.14, 2.58],
      [2.68, 2.58],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.18, 0.2, 4, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    }
    // Lower slatted oak headboard (h: 28 so buyable clock/decor on y=7 wall stays clearly visible!)
    px.isoBoxD(Iw, 0.1, 0.1, 2.8, 0.32, 28, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    for (let u = 0.45; u < 2.65; u += 0.38) {
      px.line(...Iw(u, 0.42, 16), ...Iw(u, 0.42, 26), pal.grain)
    }
    // Base frame + layered cream mattress
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 4), 0.1, 0.42, 2.8, 2.38, 4, pal.woodD, pal.woodM, pal.woodL, INK_D)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 8), 0.12, 0.44, 2.76, 2.34, 8, '#d4c3b0', cream, '#fffef7', INK_D)
    // Quilted duvet + turned-down white sheet lip + cozy accent throw blanket at foot
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.14, 1.32, 2.72, 1.44, 4.5, pal.secD, pal.secM, pal.secT, INK_IN, pal.secT[0])
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.16, 1.2, 2.68, 0.26, 3.2, creamD, cream, '#fffef7', INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16.2), 0.13, 2.24, 2.74, 0.48, 4.8, pal.accD, pal.accM, pal.accT, INK_IN)
    // 2 plump shaded pillows + 1 accent center cushion
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 0.26, 0.5, 1.04, 0.62, 5, creamD, cream, '#fffef7', INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16), 1.66, 0.5, 1.04, 0.62, 5, creamD, cream, '#fffef7', INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 18), 1.18, 0.68, 0.64, 0.46, 4.2, pal.priD, pal.priM, pal.priT, INK_IN)
    return
  }

  // ---- SMALL 3-DRAWER DRESSER (natural light-oak IKEA-style chest beside bed; flat top for b_bedside!) ----
  if (it.def === 'dresser') {
    const oakT: [string, string] = mood === 'night' ? ['#c4ad8b', '#9e896e'] : ['#f5e3c1', '#e0c69a']
    const oakF: [string, string] = mood === 'night' ? ['#ab9475', '#877259'] : ['#ebd4ab', '#cfa876']
    const oakS: [string, string] = mood === 'night' ? ['#877259', '#665442'] : ['#cfb080', '#ad8a5c']
    const knob = mood === 'night' ? '#8c7458' : '#b89464'
    // Subtle recessed base rail
    px.isoBoxD(Iw, 0.08, 0.14, 0.84, 0.72, 2.2, oakS, oakF, oakT, INK_IN)
    // Main chest body w/ crisp wood side rails
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 2.2), 0.06, 0.12, 0.88, 0.76, 17.6, oakS, oakF, oakT, INK_D, '#fff6e0')
    // 3 equal horizontal drawer fronts + centered round wooden knobs on +y face
    for (const dz of [7.8, 13.6]) {
      px.line(...Iw(0.1, 0.88, dz), ...Iw(0.9, 0.88, dz), INK_IN)
    }
    px.line(...Iw(0.1, 0.88, 2.6), ...Iw(0.1, 0.88, 19.2), INK_IN)
    px.line(...Iw(0.9, 0.88, 2.6), ...Iw(0.9, 0.88, 19.2), INK_IN)
    for (const kz of [5.0, 10.7, 16.5]) {
      const [kx, ky] = Iw(0.5, 0.88, kz)
      px.discD(kx, ky, 1.5, 1.5, [oakT[0], knob], INK_IN)
    }
    return
  }

  // ---- TWO-DOOR DRESSER / WARDROBE CABINET (replaces right bookshelf in Apartment, facing +x!) ----
  if (it.def === 'twoDoorDresser') {
    const backD = 0.96
    for (const [lu, lv] of [
      [0.14, 0.16],
      [backD - 0.24, 0.16],
      [0.14, fp.d - 0.36],
      [backD - 0.24, fp.d - 0.36],
    ]) {
      px.isoBoxD(Iw, lu, lv, 0.18, 0.2, 4, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    }
    const Ib = (u: number, v: number, z = 0) => Iw(u, v, z + 4)
    // Solid oak/walnut two-door chest flat against x=0 wall
    px.isoBoxD(Ib, 0.08, 0.08, backD, fp.d - 0.16, 40, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    // Beveled overhanging top cap (keeps top clean for decor!)
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 40), 0.04, 0.04, backD + 0.12, fp.d - 0.08, 2.6, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    const fX = backD + 0.08
    const midV = fp.d * 0.5
    // Center split seam + two subtle recessed door panels on +x face
    px.line(...Ib(fX, midV, 2.2), ...Ib(fX, midV, 38), INK_IN)
    px.line(...Ib(fX, 0.22, 4), ...Ib(fX, 0.22, 36.5), pal.grain)
    px.line(...Ib(fX, fp.d - 0.22, 4), ...Ib(fX, fp.d - 0.22, 36.5), pal.grain)
    px.line(...Ib(fX, 0.22, 36.5), ...Ib(fX, midV - 0.1, 36.5), pal.grain)
    px.line(...Ib(fX, midV + 0.1, 36.5), ...Ib(fX, fp.d - 0.22, 36.5), pal.grain)
    // Two vertical brass door handles
    px.line(...Ib(fX, midV - 0.18, 17), ...Ib(fX, midV - 0.18, 25), brass)
    px.line(...Ib(fX, midV + 0.18, 17), ...Ib(fX, midV + 0.18, 25), brass)
    return
  }

  // ---- SMALL TRASH CAN WITH LID (tucked beside upper Apartment kitchen counter!) ----
  if (it.def === 'trashCan') {
    const canT: [string, string] = mood === 'night' ? ['#cfc7d6', '#9e95a8'] : ['#e8eef2', '#c2ccd4']
    const canL: [string, string] = mood === 'night' ? ['#a69db0', '#7c7387'] : ['#c9d3db', '#9ba8b3']
    const canR: [string, string] = mood === 'night' ? ['#736a7d', '#544c5e'] : ['#919fa8', '#6e7c85']
    // Foot pedal bar + matte step-bin body
    px.isoBoxD(Iw, 0.14, 0.68, 0.22, 0.12, 1.5, '#302c38', '#4a4654', '#7a7585', INK_IN)
    px.isoBoxD(Iw, 0.08, 0.22, 0.5, 0.48, 15, canR, canL, canT, INK_D)
    // Domed beveled lid + top rim highlight & tiny tab
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 15), 0.06, 0.2, 0.54, 0.52, 2.8, canR, canT, ['#ffffff', canT[0]], INK_D, '#ffffff')
    px.line(...Iw(0.24, 0.46, 17.9), ...Iw(0.42, 0.46, 17.9), '#545b66')
    return
  }

  // ---- CLOSET CLOTHES RACK (sleek wood/metal hanging bar w/ colorful shirts & shoe box) ----
  if (it.def === 'clothesRack') {
    // Low base shoe box tucked beneath hanging clothes
    px.isoBoxD(Iw, 0.28, 0.26, 0.62, 0.42, 4.2, ['#b88d65', '#8c6546'], ['#dec09a', '#b88d65'], ['#ebd4b5', '#cfa982'], INK_IN)
    px.line(...Iw(0.28, 0.68, 3.2), ...Iw(0.9, 0.68, 3.2), INK_IN)
    // Two A-frame metal uprights + top hanging bar
    px.line(...Iw(0.16, 0.46, 0), ...Iw(0.16, 0.46, 30), '#4a4654')
    px.line(...Iw(1.84, 0.46, 0), ...Iw(1.84, 0.46, 30), '#4a4654')
    px.line(...Iw(0.16, 0.46, 30), ...Iw(1.84, 0.46, 30), '#c9d2db')
    // 5 colorful hanging garments (shirt, hoodie, jacket, tee, dress)
    const garments: [number, [string, string], [string, string], number][] = [
      [0.3, pal.priT, pal.priM, 14],
      [0.6, ['#ffe6a8', '#e0b86b'], ['#c99c4d', '#a37b35'], 12],
      [0.9, pal.secT, pal.secM, 16],
      [1.2, ['#94c2ed', '#5685ba'], ['#406999', '#2b4b73'], 13],
      [1.5, [cream, creamD], [creamD, '#a8998a'], 15],
    ]
    for (const [gu, gTop, gSide, gh] of garments) {
      px.line(...Iw(gu + 0.12, 0.46, 29.5), ...Iw(gu + 0.12, 0.46, 26), '#d9e0e6')
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + (26 - gh)), gu, 0.34, 0.24, 0.28, gh, gSide, gTop, gTop, INK_IN)
    }
    return
  }

  // ---- CLOSET STORAGE BOXES & FOLDED CLOTHES (compact 1×1 for Apartment alcove; 2×1 for House closet) ----
  if (it.def === 'storageBoxes') {
    const kTop: [string, string] = mood === 'night' ? ['#ab835c', '#856244'] : ['#e3bf94', '#c99f72']
    const kLeft: [string, string] = mood === 'night' ? ['#8f6a49', '#6e4f38'] : ['#c99f72', '#a87d56']
    const kRight: [string, string] = mood === 'night' ? ['#6b4d38', '#4f382a'] : ['#a37852', '#825c3f']
    if (fp.w <= 1) {
      // Compact stacked moving box + colorful folded clothes right inside the 1×1 alcove!
      px.isoBoxD(Iw, 0.1, 0.12, 0.78, 0.76, 10, kRight, kLeft, kTop, INK_D)
      px.line(...Iw(0.1, 0.5, 10), ...Iw(0.88, 0.5, 10), '#f2e8cf')
      px.line(...Iw(0.1, 0.5, 10), ...Iw(0.1, 0.5, 7.6), '#f2e8cf')
      px.rect(...Iw(0.32, 0.88, 5.5), 4, 2, '#fff9eb')
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 10), 0.18, 0.2, 0.62, 0.58, 3.2, ['#406999', '#2b4b73'], ['#73a4d9', '#4a7cb5'], ['#a6ccf2', '#73a4d9'], INK_IN)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 13.2), 0.2, 0.22, 0.58, 0.54, 3.0, pal.secD, pal.secM, pal.secT, INK_IN)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 16.2), 0.22, 0.24, 0.54, 0.5, 2.8, pal.accD, pal.accM, pal.accT, INK_IN)
      return
    }
    // Bottom large cardboard moving box + packing tape & label
    px.isoBoxD(Iw, 0.12, 0.12, 0.78, 0.76, 11, kRight, kLeft, kTop, INK_D)
    px.line(...Iw(0.12, 0.5, 11), ...Iw(0.9, 0.5, 11), '#f2e8cf')
    px.line(...Iw(0.12, 0.5, 11), ...Iw(0.12, 0.5, 8.5), '#f2e8cf')
    px.rect(...Iw(0.32, 0.88, 6.2), 5, 3, '#fff9eb')
    // Smaller stacked box angled neatly on top
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 11), 0.2, 0.2, 0.62, 0.6, 8, kRight, kLeft, kTop, INK_D)
    px.line(...Iw(0.2, 0.5, 19), ...Iw(0.82, 0.5, 19), '#f2e8cf')
    // Neat folded clothes stack right next to the boxes!
    px.isoBoxD(Iw, 1.06, 0.18, 0.72, 0.64, 3.6, ['#406999', '#2b4b73'], ['#73a4d9', '#4a7cb5'], ['#a6ccf2', '#73a4d9'], INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 3.6), 1.08, 0.2, 0.68, 0.6, 3.4, pal.secD, pal.secM, pal.secT, INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 7.0), 1.1, 0.22, 0.64, 0.56, 3.2, pal.accD, pal.accM, pal.accT, INK_IN)
    return
  }

  // ---- BALCONY PLANTER BOX (slim wood trough w/ lush herbs & blossoms along glass railing!) ----
  if (it.def === 'planterBox') {
    px.isoBoxD(Iw, 0.18, 0.1, 0.64, fp.d - 0.2, 2, pal.woodD, '#2f2936', pal.woodM, INK_IN)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 2), 0.14, 0.08, 0.72, fp.d - 0.16, 11, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    // Dark soil bed across top
    px.polyRamp([Iw(0.22, 0.16, 13), Iw(0.78, 0.16, 13), Iw(0.78, fp.d - 0.16, 13), Iw(0.22, fp.d - 0.16, 13)], ['#4f3428', '#332018'])
    // Lush leafy herb tufts & colorful pixel blossoms
    const leafA: [string, string] = mood === 'night' ? ['#52bd78', '#255c42'] : ['#9ef794', '#3dc770']
    const leafB: [string, string] = mood === 'night' ? ['#3da369', '#1d4a36'] : ['#78db83', '#29704c']
    for (const [lu, lv, r] of [
      [0.48, 0.42, 5.2],
      [0.52, 0.94, 5.8],
      [0.46, 1.46, 5.0],
    ]) {
      const [lx, ly] = Iw(lu, lv, 17)
      px.discD(lx - 2, ly + 1, r, r * 0.68, leafB, INK_IN)
      px.discD(lx + 2, ly - 2, r * 0.85, r * 0.62, leafA, INK_IN)
    }
    px.set(...Iw(0.42, 0.42, 20), '#ff8fb8')
    px.set(...Iw(0.56, 0.9, 21), '#ffe66d')
    px.set(...Iw(0.44, 1.48, 20), '#fff8eb')
    return
  }

  // ---- STUDIO DESK (House: -x against right wall; Apartment: +y against back wall y=0!) ----
  if (it.def === 'desk') {
    if (facing === 'nx') {
      // Pull chair slightly further out from desk edge so cushion & backrest read cleanly with zero clipping
      drawMiniChair(px, Iw, 0.12, 0.48, 'px', pal)
      px.isoBoxD(Iw, 0.94, 0.14, 0.14, 0.14, 17, pal.woodD, pal.woodM, pal.woodL, INK_IN)
      px.isoBoxD(Iw, 1.76, 0.14, 0.14, 0.14, 17, pal.woodD, pal.woodM, pal.woodL, INK_IN)
      // Drawer pedestal facing +y (clean visible front seam & brass pulls)
      px.isoBoxD(Iw, 0.92, 1.44, 0.98, 0.44, 17, pal.woodD, pal.woodM, pal.woodL, INK_D)
      px.line(...Iw(0.92, 1.88, 8.5), ...Iw(1.9, 1.88, 8.5), INK_IN)
      px.set(...Iw(1.41, 1.88, 12.5), brass)
      px.set(...Iw(1.41, 1.88, 4.5), brass)
      px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 17), 0.86, 0.1, 1.08, 1.82, 2.5, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
      const It = (u: number, v: number, z = 0) => Iw(u, v, z + 19.5)
      // Sleek monitor pedestal + panel facing -x; clean subtle horizontal vents on visible +x back face
      px.isoBoxD(It, 1.5, 0.52, 0.24, 0.42, 2.2, '#181c2b', '#2b344d', '#4c5d80', INK_IN)
      px.isoBoxD((u, v, z = 0) => It(u, v, z + 2.2), 1.58, 0.28, 0.16, 0.96, 12, '#181c2b', '#2b344d', '#4c5d80', INK_D)
      px.line(...It(1.74, 0.46, 8.6), ...It(1.74, 1.06, 8.6), '#6b7fa6')
      px.line(...It(1.74, 0.46, 6.2), ...It(1.74, 1.06, 6.2), '#3c4866')
      // Keyboard, mouse pad & coffee mug seated cleanly inward from the near desk edge
      px.polyRamp([It(1.04, 0.42), It(1.32, 0.42), It(1.32, 1.04), It(1.04, 1.04)], '#2c334a')
      px.line(...It(1.12, 0.48), ...It(1.12, 0.98), '#8a99b8')
      px.polyRamp([It(1.08, 1.12), It(1.3, 1.12), It(1.3, 1.32), It(1.08, 1.32)], rp.curt[0])
      px.isoBoxD(It, 1.14, 1.46, 0.2, 0.2, 2.8, creamD, cream, '#ffffff', INK_IN)
      return
    }
    // Apartment desk against y=0 back wall facing +y down-left into bedroom!
    px.isoBoxD(Iw, 0.14, 0.14, 0.14, 0.14, 17, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    px.isoBoxD(Iw, 0.14, 0.94, 0.14, 0.14, 17, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    px.isoBoxD(Iw, 1.44, 0.12, 0.44, 0.98, 17, pal.woodD, pal.woodM, pal.woodL, INK_D)
    px.line(...Iw(1.44, 1.1, 8.5), ...Iw(1.88, 1.1, 8.5), INK_IN)
    px.set(...Iw(1.66, 1.1, 12.5), brass)
    px.set(...Iw(1.66, 1.1, 4.5), brass)
    px.isoBoxD((u, v, z = 0) => Iw(u, v, z + 17), 0.1, 0.08, 1.82, 1.08, 2.5, pal.woodD, pal.woodM, pal.woodL, INK_D, '#ffe3b3')
    const It = (u: number, v: number, z = 0) => Iw(u, v, z + 19.5)
    // Widescreen monitor facing +y into bedroom!
    px.isoBoxD(It, 0.56, 0.22, 0.4, 0.22, 2.2, '#181c2b', '#2b344d', '#4c5d80', INK_IN)
    px.isoBoxD((u, v, z = 0) => It(u, v, z + 2.2), 0.3, 0.24, 0.94, 0.16, 12, '#181c2b', '#2b344d', '#4c5d80', INK_D)
    px.polyRamp([It(0.36, 0.4, 4), It(1.18, 0.4, 4), It(1.18, 0.4, 12.6), It(0.36, 0.4, 12.6)], pal.screenOn ? ['#2d2863', '#8c4775', '#ff9e6b'] : ['#70f5e8', '#299ead'], 'y')
    // Keyboard, mouse pad & coffee mug
    px.polyRamp([It(0.42, 0.62), It(1.04, 0.62), It(1.04, 0.88), It(0.42, 0.88)], '#2c334a')
    px.line(...It(0.48, 0.72), ...It(0.98, 0.72), '#8a99b8')
    px.polyRamp([It(1.14, 0.64), It(1.36, 0.64), It(1.36, 0.86), It(1.14, 0.86)], rp.curt[0])
    px.isoBoxD(It, 1.56, 0.74, 0.2, 0.2, 2.8, creamD, cream, '#ffffff', INK_IN)
    // Tucked swivel office chair on +y side facing -y into desk!
    drawMiniChair(px, Iw, 0.64, 1.24, 'ny', pal)
  }
}
