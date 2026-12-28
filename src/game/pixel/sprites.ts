import { INK_D, INK_IN, createPxCore, hexRgb, rgbHex, type Mood, type PaletteName, type PxSprite } from './core'
import { getPalette } from './palettes'

export type SpriteKey = 'sofa' | 'shelf' | 'tv' | 'speakers' | 'avatar'

function normHex(h: string | undefined, fallback: string): string {
  if (!h) return fallback
  const s = h.trim()
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(s)) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase()
  return fallback
}

function shade(hex: string, amt: number): string {
  const [r, g, b] = hexRgb(normHex(hex, '#808080'))
  if (amt >= 0) return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
  const f = 1 + amt
  return rgbHex(r * f, g * f, b * f)
}

function buildSofa(palName: PaletteName, mood: Mood): PxSprite {
  const px = createPxCore(120, 96)
  const I = px.makeIso(62, 44)
  const gp = getPalette(palName, mood)
  const moodDark = mood === 'night' ? -0.2 : mood === 'golden' ? -0.05 : 0
  const pal = {
    shadow: gp.shadow,
    woodL: [shade(gp.woodL[0], moodDark), shade(gp.woodL[1], moodDark)] as [string, string],
    woodM: [shade(gp.woodM[0], moodDark), shade(gp.woodM[1], moodDark)] as [string, string],
    woodD: [shade(gp.woodD[0], moodDark), shade(gp.woodD[1], moodDark)] as [string, string],
    grain: gp.grain,
    tealHi: gp.priHi,
    tealT: gp.priT,
    tealM: gp.priM,
    tealD: gp.priD,
    seam: shade(gp.priD[1], -0.25),
    musT: gp.accT,
    musM: gp.accM,
    musD: gp.accD,
    corT: gp.secT,
    corM: gp.secM,
    corD: gp.secD,
    cream: mood === 'night' ? '#f0e6f2' : '#fff8e8',
    brass: mood === 'night' ? '#ffd670' : '#ffe67a',
  }

  for (const [lu, lv] of [
    [1.6, 1.4],
    [1.6, 22.8],
  ]) {
    px.isoBoxD(I, lu, lv, 2.2, 2.2, 6, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    px.isoBoxD(I, lu + 0.1, lv + 0.1, 2.0, 2.0, 1.6, pal.musD[0], pal.brass, pal.musT[0], INK_IN)
  }
  const Ib = (u: number, v: number, z = 0) => I(u, v, z + 6)
  px.isoBoxD(Ib, 0, 0, 18, 26, 4.2, pal.woodD, pal.woodM, pal.woodL, INK_IN, '#ffd7a1')
  for (const gz of [1.4, 2.8]) {
    px.line(...Ib(1.2, 26, gz), ...Ib(16.8, 26, gz), pal.grain)
    px.line(...Ib(18, 2.0, gz), ...Ib(18, 23.8, gz), pal.grain)
  }
  for (const [lu, lv] of [
    [14.4, 1.4],
    [14.4, 22.8],
  ]) {
    px.isoBoxD(I, lu, lv, 2.3, 2.3, 6, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    px.isoBoxD(I, lu + 0.1, lv + 0.1, 2.1, 2.1, 1.6, pal.musD[0], pal.brass, pal.musT[0], INK_IN)
  }
  px.isoBoxD(Ib, 0, 0, 4.4, 26, 21.5, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  px.isoBoxD(Ib, 0, 0, 18, 3.6, 13.5, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  px.isoBoxD(Ib, 4.4, 3.6, 13.2, 9.4, 8.6, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  px.isoBoxD(Ib, 4.4, 13.0, 13.2, 9.4, 8.6, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  for (const [v0, v1] of [
    [4.2, 12.4],
    [13.6, 21.8],
  ]) {
    px.line(...Ib(17.2, v0, 8.5), ...Ib(17.2, v1, 8.5), pal.tealHi)
    px.line(...Ib(17.6, v0, 1.5), ...Ib(17.6, v1, 1.5), pal.seam)
  }
  const Ibk = (u: number, v: number, z = 0) => Ib(u, v, z + 8.6)
  px.isoBoxD(Ibk, 2.8, 3.6, 3.4, 9.4, 13.2, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  px.isoBoxD(Ibk, 2.8, 13.0, 3.4, 9.4, 13.2, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  const [mpx, mpy] = Ibk(7.6, 6.2, 4.4)
  px.discD(mpx, mpy, 4.8, 5.2, [pal.musT[0], pal.musT[1], pal.musM[0], pal.musD[0]], INK_IN)
  px.line(mpx - 3, mpy - 1, mpx + 3, mpy - 1, pal.cream)
  const [cpx, cpy] = Ibk(8.0, 17.2, 4.0)
  px.discD(cpx, cpy, 4.6, 4.9, [pal.corT[0], pal.corT[1], pal.corM[0], pal.corD[0]], INK_IN)
  px.set(cpx, cpy, pal.brass)
  const topB = [Ib(11.6, 13.8, 8.9), Ib(18.1, 13.8, 8.9), Ib(18.1, 19.2, 8.9), Ib(11.6, 19.2, 8.9)]
  px.polyRamp(topB, [pal.musT[0], pal.musT[1]], 'diag')
  px.strokePoly(topB, INK_IN)
  const drape = [Ib(18.1, 13.8, 0.2), Ib(18.1, 19.2, 0.2), Ib(18.1, 19.2, 8.9), Ib(18.1, 13.8, 8.9)]
  px.polyRamp(drape, [pal.musT[1], pal.musM[0], pal.musD[0]], 'y')
  px.strokePoly(drape, INK_IN)
  px.line(...Ib(18.1, 14.3, 4.6), ...Ib(18.1, 18.8, 4.6), pal.cream)
  px.isoBoxD(Ib, 0, 22.4, 18, 3.6, 13.5, pal.tealD, pal.tealM, pal.tealT, INK_IN, pal.tealHi)
  px.autoOutline(INK_D)
  px.shadowUnderlay([I(-1, -1, 0), I(19.5, -1, 0), I(20.5, 28, 0), I(-1.5, 28, 0)], pal.shadow, mood === 'day' ? 0.48 : 0.72)
  return px.capture()
}

function buildShelf(palName: PaletteName, mood: Mood): PxSprite {
  const px = createPxCore(116, 128)
  const I = px.makeIso(52, 94)
  const gp = getPalette(palName, mood)
  const moodDark = mood === 'night' ? -0.18 : mood === 'golden' ? -0.04 : 0
  const pal = {
    shadow: gp.shadow,
    woodL: [shade(gp.woodL[0], moodDark), shade(gp.woodL[1], moodDark)] as [string, string],
    woodM: [shade(gp.woodM[0], moodDark), shade(gp.woodM[1], moodDark)] as [string, string],
    woodD: [shade(gp.woodD[0], moodDark), shade(gp.woodD[1], moodDark)] as [string, string],
    grain: gp.grain,
    back: (mood === 'night' ? ['#1e1430', '#2c1d42'] : mood === 'golden' ? ['#2b1a36', '#402642'] : ['#382026', '#4f2f31']) as [string, string],
    rim: mood === 'night' ? '#d99878' : mood === 'golden' ? '#ffd99e' : '#ffe3b3',
    leaf: (mood === 'night' ? ['#82f2a0', '#3ab875', '#1d6952'] : mood === 'golden' ? ['#9ef794', '#40bd6c', '#1f7047'] : ['#a6ff9e', '#3dc770', '#217849']) as [string, string, string],
    pot: [gp.secT[0], gp.secM[0], gp.secD[1]] as [string, string, string],
    lamp: gp.lamp,
    lampOn: gp.lampOn,
  }

  for (const [u, v] of [
    [0.8, 1.0],
    [14.6, 1.0],
    [0.8, 7.6],
    [14.6, 7.6],
  ]) {
    px.isoBoxD(I, u, v, 2.5, 2.0, 4, pal.woodD, pal.woodM, pal.woodL, INK_IN)
  }
  const Ib = (u: number, v: number, z = 0) => I(u, v, z + 4)
  px.isoBoxD(Ib, 0, 0, 18, 10, 56, pal.woodD, pal.back, pal.woodL, INK_IN)
  px.isoBoxD(Ib, 0, 0, 1.8, 10, 56, pal.woodD, pal.woodM, pal.woodL, INK_IN)
  for (const sz of [0, 18.5, 37]) {
    px.isoBoxD((u, v, z = 0) => Ib(u, v, z + sz), 1.6, 0.8, 15.2, 9.2, 2.8, pal.woodD, pal.woodM, pal.woodL, INK_IN, pal.rim)
  }
  const botBooks: [number, number, number, number, number, [string, string], [string, string]][] = [
    [2.4, 2.2, 1.9, 6.4, 12.6, ['#ff9f8e', '#f25c54'], ['#c2383c', '#91252e']],
    [4.4, 2.4, 1.7, 6.2, 10.8, ['#6ee8e6', '#28a2ad'], ['#1b6b7d', '#114a5c']],
    [6.2, 2.1, 2.1, 6.5, 13.8, ['#ffe67a', '#f7b22f'], ['#bd7917', '#8c5310']],
    [8.5, 2.4, 1.7, 6.1, 10.2, ['#c4b5ff', '#7e6bc4'], ['#53418f', '#392a66']],
  ]
  for (const [u, v, w, d, h, rL, rR] of botBooks) {
    px.isoBoxD(Ib, u, v, w, d, h, rR, rL, ['#fff4dc', '#d6c2a3'], INK_IN)
  }
  px.isoBoxD(Ib, 11.2, 2.6, 5.0, 6.2, 2.4, ['#185c70', '#103e52'], ['#5edbd6', '#289eb0'], ['#91f5ed', '#56cbd4'], INK_IN)
  px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 2.4), 11.3, 2.7, 4.8, 6.0, 2.4, ['#9e3438', '#70202b'], ['#ff9e8a', '#ed5b4f'], ['#ffc2b0', '#ff8c7a'], INK_IN)

  const Imid = (u: number, v: number, z = 0) => Ib(u, v, z + 21.3)
  px.isoBoxD(Imid, 2.4, 2.2, 1.9, 6.4, 13.0, ['#2e7844', '#1d5232'], ['#9be896', '#4eb065'], ['#fff4dc', '#d6c2a3'], INK_IN)
  px.isoBoxD(Imid, 4.4, 2.3, 1.7, 6.2, 11.6, ['#ad9374', '#856c54'], ['#fff6e0', '#d9c2a3'], ['#fff4dc', '#d6c2a3'], INK_IN)
  px.isoBoxD(Imid, 6.2, 2.2, 1.9, 6.4, 12.6, ['#a8364e', '#782239'], ['#ffa1b8', '#eb5b78'], ['#fff4dc', '#d6c2a3'], INK_IN)
  px.isoBoxD(Imid, 10.6, 2.8, 5.4, 5.6, 11.2, ['#262e42', '#171c2b'], ['#4c5d80', '#313d57'], ['#748bb5', '#52658a'], INK_IN, '#a8c0e8')
  const [wx, wy] = Imid(13.3, 8.4, 4.2)
  px.discD(wx, wy, 3.3, 3.3, ['#ffe57a', '#f2a829', '#b86f14'], INK_D)
  px.discD(wx, wy, 1.3, 1.3, ['#4c5870', '#1c2233'])
  px.set(...Imid(11.6, 8.4, 1.5), '#78ff9e')

  const Itop = (u: number, v: number, z = 0) => Ib(u, v, z + 39.8)
  px.isoBoxD(Itop, 2.6, 2.6, 5.6, 5.2, 2.6, ['#a33238', '#75202a'], ['#ff9c8a', '#f25c54'], ['#ffc4b5', '#ff8c7a'], INK_IN)
  const [vx, vy] = Itop(11.4, 5.2, 4.4)
  px.discD(vx, vy, 3.8, 4.4, ['#fffbf0', '#e6d2b8', '#bfa38c'], INK_IN)
  px.discD(vx - 4, vy - 10, 1.8, 1.8, ['#ffb5a3', '#f25c54'], INK_IN)
  px.discD(vx + 4, vy - 11, 1.8, 1.8, ['#fff29c', '#f7b22f'], INK_IN)

  px.isoBoxD(Ib, 16.4, 0, 1.8, 10.2, 56, pal.woodD, pal.woodM, pal.woodL, INK_IN)
  for (const gu of [3.0, 6.2]) px.line(...Ib(18.2, gu, 4), ...Ib(18.2, gu, 52), pal.grain)
  px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 56), -0.6, -0.4, 19.4, 11.0, 3.4, pal.woodD, pal.woodM, pal.woodL, INK_IN, pal.rim)

  const [lx, ly] = Ib(5.2, 5.0, 59.5)
  px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 59.4), 3.6, 3.4, 3.2, 3.2, 2.2, ['#99621d', '#6e4214'], ['#ffe580', '#e09d2b'], ['#fff4b0', '#f7c242'], INK_IN)
  px.line(lx, ly - 1, lx, ly - 8, '#3b242c')
  px.discD(lx, ly - 11.5, 7.2, 5.0, pal.lamp, INK_IN)

  const [pxX, pxY] = Ib(13.2, 5.0, 59.8)
  px.isoBoxD((u, v, z = 0) => Ib(u, v, z + 59.4), 10.9, 2.8, 4.8, 4.8, 5.8, [pal.pot[1], pal.pot[2]], [pal.pot[0], pal.pot[1]], ['#59342a', '#3b211c'], INK_IN)
  px.discD(pxX - 2, pxY - 9, 5.4, 4.2, [pal.leaf[1], pal.leaf[2]], INK_IN)
  px.discD(pxX + 3, pxY - 10, 4.8, 3.8, pal.leaf, INK_IN)
  for (const [vx2, vy2] of [
    [pxX + 7, pxY - 6],
    [pxX + 9, pxY - 1],
    [pxX + 10, pxY + 4],
    [pxX + 9, pxY + 9],
    [pxX + 10, pxY + 15],
  ]) {
    px.discD(vx2, vy2, 2.3, 1.9, [pal.leaf[0], pal.leaf[1]], INK_IN)
  }

  px.autoOutline(INK_D)
  px.shadowUnderlay([I(-1.5, -1.5, 0), I(20, -1.5, 0), I(20, 12, 0), I(-1.5, 12, 0)], pal.shadow, mood === 'day' ? 0.45 : 0.72)
  if (pal.lampOn) px.ditherGlow(lx, ly - 10.5, 22, '#ffd980', '#ff8c42', mood === 'night' ? 0.45 : 0.3)
  return px.capture()
}

function buildTvSetup(palName: PaletteName, mood: Mood): PxSprite {
  const px = createPxCore(136, 112)
  const pal = getPalette(palName, mood)
  const I = px.makeIso(52, 54)
  for (const [lu, lv] of [
    [1.4, 1.2],
    [26.0, 1.2],
    [1.4, 7.6],
    [26.0, 7.6],
  ]) {
    px.isoBoxD(I, lu, lv, 2.2, 2.0, 7, pal.woodD, pal.woodM, pal.woodL, INK_IN)
    px.isoBoxD(I, lu + 0.1, lv + 0.1, 2.0, 1.8, 1.8, pal.accD[0], pal.accT[1], pal.accT[0], INK_IN)
  }
  const Ib = (u: number, v: number, z = 0) => I(u, v, z + 7)
  px.isoBoxD(Ib, 0, 0, 30, 11, 14, pal.woodD, pal.woodM, pal.woodL, INK_IN, '#ffe3b3')
  const d1 = [Ib(1.2, 11, 1.5), Ib(9.6, 11, 1.5), Ib(9.6, 11, 12.2), Ib(1.2, 11, 12.2)]
  px.polyRamp(d1, [pal.woodM[0], pal.woodD[0]], 'y')
  px.strokePoly(d1, INK_IN)
  for (let u = 2.6; u < 9.0; u += 1.4) px.line(...Ib(u, 11, 2.0), ...Ib(u, 11, 11.7), pal.grain)
  px.set(...Ib(8.4, 11, 7.0), pal.accT[0])
  const d2 = [Ib(20.4, 11, 1.5), Ib(28.8, 11, 1.5), Ib(28.8, 11, 12.2), Ib(20.4, 11, 12.2)]
  px.polyRamp(d2, [pal.woodM[0], pal.woodD[0]], 'y')
  px.strokePoly(d2, INK_IN)
  for (let u = 21.8; u < 28.2; u += 1.4) px.line(...Ib(u, 11, 2.0), ...Ib(u, 11, 11.7), pal.grain)
  px.set(...Ib(21.6, 11, 7.0), pal.accT[0])

  const It = (u: number, v: number, z = 0) => Ib(u, v, z + 14)
  px.isoBoxD(It, 1.4, 2.4, 4.8, 5.2, 10.5, '#1e2436', ['#445270', '#2c354c'], ['#6e81a6', '#4d5d80'], INK_IN, '#a8bce0')
  const [lwX, lwY] = It(3.8, 7.6, 3.8)
  px.discD(lwX, lwY, 2.7, 2.7, [pal.accT[0], pal.accM[0], pal.accD[0]], INK_D)
  px.isoBoxD(It, 12.2, 3.6, 5.8, 3.2, 1.4, '#181c2b', '#2c334a', '#4a5575', INK_IN)
  px.isoBoxD((u, v, z = 0) => It(u, v, z + 4.0), 7.6, 3.8, 15.2, 1.8, 18.8, '#171b29', '#2b3247', '#4b5778', INK_IN)
  const scr = [It(8.5, 5.6, 5.4), It(21.9, 5.6, 5.4), It(21.9, 5.6, 21.4), It(8.5, 5.6, 21.4)]
  px.polyRamp(scr, mood === 'day' ? ['#5bcad9', '#ffd18a', '#f27979'] : ['#2d2863', '#8c4775', '#ff946b'], 'y')
  const [sx, sy] = It(15.2, 5.6, 15.5)
  px.discD(sx, sy, 3.2, 3.2, ['#fff8c4', '#ffbe55'])
  px.isoBoxD(It, 24.0, 2.4, 4.8, 5.2, 10.5, '#1e2436', ['#445270', '#2c354c'], ['#6e81a6', '#4d5d80'], INK_IN, '#a8bce0')
  const [rwX, rwY] = It(26.4, 7.6, 3.8)
  px.discD(rwX, rwY, 2.7, 2.7, [pal.accT[0], pal.accM[0], pal.accD[0]], INK_D)
  px.autoOutline(INK_D)
  px.shadowUnderlay([I(-1, -1, 0), I(31.5, -1, 0), I(32, 13, 0), I(-1.5, 13, 0)], pal.shadow, mood === 'day' ? 0.45 : 0.72)
  if (pal.screenOn) px.ditherGlow(sx, sy + 4, 22, '#ffab75', '#8f5280', mood === 'night' ? 0.38 : 0.2)
  return px.capture()
}

function buildSpeakerTrio(palName: PaletteName, mood: Mood): PxSprite {
  const px = createPxCore(144, 104)
  const pal = getPalette(palName, mood)
  const I = px.makeIso(62, 56)
  px.isoBoxD(I, 18.5, 0.5, 9.2, 8.2, 31.0, '#181c2b', ['#38425c', '#22283a'], ['#5a698c', '#3d4863'], INK_IN, '#8fa3c7')
  for (const [wz, r] of [
    [8.5, 5.0],
    [20.5, 4.6],
  ]) {
    const [cx, cy] = I(23.1, 8.7, wz)
    px.discD(cx, cy, r, r, ['#364059', '#141926'], INK_D)
    px.ring(cx, cy, r - 0.5, r - 1.4, wz > 12 ? pal.partyLed[2] : pal.partyLed[0])
    px.discD(cx, cy, 1.5, 1.5, ['#5c6b8c', '#1c2336'])
  }
  px.isoBoxD(I, 6.2, -1.0, 7.2, 6.8, 13.5, '#191e2e', ['#374059', '#212738'], ['#5c6a8a', '#3d4761'], INK_IN, '#8ea2c4')
  px.isoBoxD(I, 1.5, 9.8, 18.6, 3.8, 4.6, '#1a1f2e', ['#46516b', '#2b3347'], ['#6e7ea3', '#4c5978'], INK_IN, '#b0c2e0')
  px.line(...I(9.0, 13.6, 2.7), ...I(12.6, 13.6, 2.7), mood === 'day' ? pal.led : pal.accT[0])
  px.isoBoxD(I, -6.4, 10.6, 5.8, 4.2, 6.2, pal.priD, pal.priM, pal.priT, INK_IN, pal.priHi)
  px.autoOutline(INK_D)
  px.shadowUnderlay([I(17.5, -0.5, 0), I(29, -0.5, 0), I(29, 10, 0), I(17.5, 10, 0)], pal.shadow, 0.5)
  px.shadowUnderlay([I(0.5, 8.8, 0), I(21.5, 8.8, 0), I(21.5, 15, 0), I(0.5, 15, 0)], pal.shadow, 0.5)
  px.shadowUnderlay([I(-7.4, 9.8, 0), I(0.2, 9.8, 0), I(0.2, 16.2, 0), I(-7.4, 16.2, 0)], pal.shadow, 0.5)
  return px.capture()
}

function buildAvatar(palName: PaletteName, mood: Mood): PxSprite {
  const px = createPxCore(96, 110)
  const pal = getPalette(palName, mood)
  const cx = 48
  const fy = 81
  px.discD(cx, fy, 9.5, 4.2, ['#2b314a', '#1d1d33'])
  px.rect(cx - 8, fy - 5, 6, 5, ['#fff8eb', '#d9c5b2'], INK_D)
  px.rect(cx + 2, fy - 5, 6, 5, ['#fff8eb', '#d9c5b2'], INK_D)
  px.rect(cx - 8, fy - 21, 7, 16, ['#4e6c99', '#31466e'], INK_D)
  px.rect(cx + 1, fy - 21, 7, 16, ['#4e6c99', '#31466e'], INK_D)
  px.rect(cx - 10, fy - 41, 20, 19, [pal.secT[0], pal.secM[0], pal.secD[0]], INK_D)
  px.line(cx - 9, fy - 33, cx + 9, fy - 33, '#fff8eb')
  px.rect(cx - 14, fy - 39, 4, 15, [pal.secT[1], pal.secM[1]], INK_D)
  px.rect(cx + 10, fy - 39, 4, 15, [pal.secT[1], pal.secM[1]], INK_D)
  px.discD(cx - 6, fy - 39, 3.2, 3.8, [pal.accT[0], pal.accM[0]], INK_D)
  px.discD(cx + 6, fy - 39, 3.2, 3.8, [pal.accT[0], pal.accM[0]], INK_D)
  px.discD(cx, fy - 52, 11.5, 10.5, ['#ffe6cc', '#ffcaa3', '#e09d79'], INK_D)
  px.discD(cx, fy - 59, 12.2, 7.6, ['#5e3830', '#3d2224', '#26141a'], INK_D)
  px.rect(cx - 6, fy - 53, 2, 4, '#1f121d')
  px.rect(cx + 4, fy - 53, 2, 4, '#1f121d')
  px.set(cx - 6, fy - 53, '#ffffff')
  px.set(cx + 4, fy - 53, '#ffffff')
  px.rect(cx - 9, fy - 48, 3, 2, '#ff948a')
  px.rect(cx + 6, fy - 48, 3, 2, '#ff948a')
  px.line(cx - 2, fy - 47, cx + 2, fy - 47, '#a84f4c')
  return px.capture()
}

/** Compact 1:1 Style B pixel avatar matching the player's chosen shirt & hair colors. */
export function buildPlayerSprite(shirtHex: string, hairHex: string, mood: Mood): PxSprite {
  const px = createPxCore(40, 56)
  const cx = 20
  const fy = 49
  const mDark = mood === 'night' ? -0.18 : mood === 'golden' ? -0.04 : 0
  const shirt = normHex(shirtHex, '#ff6b4a')
  const hair = normHex(hairHex, '#3d2224')
  const skinHi = mood === 'night' ? '#f0cca8' : '#ffe6cc'
  const skinMid = mood === 'night' ? '#d9ab84' : '#ffcaa3'
  const skinLo = mood === 'night' ? '#b88363' : '#e09d79'
  // Ground shadow
  px.discD(cx, fy + 2, 9, 3.2, mood === 'night' ? '#120c26' : mood === 'golden' ? '#4a2a2e' : '#8c6d56')
  // Shoes
  px.rect(cx - 6, fy - 4, 5, 4, ['#fff8eb', '#d9c5b2'], INK_D)
  px.rect(cx + 1, fy - 4, 5, 4, ['#fff8eb', '#d9c5b2'], INK_D)
  // Jeans
  px.rect(cx - 5, fy - 14, 4, 10, [shade('#4e6c99', mDark), shade('#31466e', mDark)], INK_D)
  px.rect(cx + 1, fy - 14, 4, 10, [shade('#4e6c99', mDark), shade('#31466e', mDark)], INK_D)
  // Shirt torso + sleeves
  px.rect(cx - 7, fy - 27, 14, 13, [shade(shirt, mDark + 0.16), shade(shirt, mDark), shade(shirt, mDark - 0.18)], INK_D)
  px.line(cx - 6, fy - 22, cx + 6, fy - 22, '#fff8eb')
  px.rect(cx - 10, fy - 26, 3, 10, [shade(shirt, mDark + 0.08), shade(shirt, mDark - 0.14)], INK_D)
  px.rect(cx + 7, fy - 26, 3, 10, [shade(shirt, mDark + 0.08), shade(shirt, mDark - 0.14)], INK_D)
  // Head & hair cap (raised slightly so eyes stay crisp and unobstructed)
  px.discD(cx, fy - 35, 8.2, 7.6, [skinHi, skinMid, skinLo], INK_D)
  px.discD(cx, fy - 41.5, 8.8, 4.2, [shade(hair, mDark + 0.18), shade(hair, mDark), shade(hair, mDark - 0.22)], INK_D)
  // Eyes w/ white sparkle, blush, smile
  px.rect(cx - 4, fy - 36, 2, 3, INK_D)
  px.rect(cx + 2, fy - 36, 2, 3, INK_D)
  px.set(cx - 4, fy - 36, '#ffffff')
  px.set(cx + 2, fy - 36, '#ffffff')
  px.rect(cx - 6, fy - 32, 2, 1, '#ff948a')
  px.rect(cx + 4, fy - 32, 2, 1, '#ff948a')
  px.line(cx - 2, fy - 31, cx + 2, fy - 31, '#a84f4c')
  return px.capture()
}

export function buildSprite(key: SpriteKey, palName: PaletteName, mood: Mood): PxSprite {
  if (key === 'sofa') return buildSofa(palName, mood)
  if (key === 'shelf') return buildShelf(palName, mood)
  if (key === 'tv') return buildTvSetup(palName, mood)
  if (key === 'speakers') return buildSpeakerTrio(palName, mood)
  return buildAvatar(palName, mood)
}
