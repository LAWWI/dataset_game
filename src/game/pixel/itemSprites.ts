import type { Product } from '../catalog'
import { INK_D, INK_IN, createPxCore, hexRgb, rgbHex, type Mood, type PxSprite } from './core'

export type ItemArchetype =
  | 'spk_portable'
  | 'spk_desktop'
  | 'spk_theater'
  | 'plant_small'
  | 'plant_tall'
  | 'lamp_table'
  | 'lamp_floor'
  | 'lights'
  | 'clock'
  | 'clock_table'
  | 'vase'
  | 'scent'
  | 'chair'
  | 'rug'
  | 'art_small'
  | 'art_medium'
  | 'art_large'

/** Normalizes any CSS hex color to 6-digit `#rrggbb` (fallback if invalid). */
function normHex(h: string | undefined, fallback = '#299ead'): string {
  if (!h) return fallback
  const s = h.trim()
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase()
  }
  return fallback
}

function shift(hex: string, amt: number): string {
  const [r, g, b] = hexRgb(normHex(hex))
  if (amt >= 0) {
    return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
  }
  const f = 1 + amt
  return rgbHex(r * f, g * f, b * f)
}

function makeRamp(base: string, mood: Mood): { top: [string, string]; mid: [string, string]; dark: [string, string] } {
  const mShift = mood === 'night' ? -0.18 : mood === 'golden' ? 0.04 : 0
  const b = shift(base, mShift)
  return {
    top: [shift(b, 0.34), shift(b, 0.14)],
    mid: [b, shift(b, -0.18)],
    dark: [shift(b, -0.28), shift(b, -0.46)],
  }
}

export function itemArchetype(p: Product): ItemArchetype {
  if (p.isSpeaker) {
    if (p.kind === 'desktop') return 'spk_desktop'
    if (p.kind === 'theater') return 'spk_theater'
    return 'spk_portable'
  }
  if (p.cat === 'plant') {
    return /ตั้งพื้น|ใหญ่|มอนสเตอร่า|ไทร|สูง|ปาล์ม/.test(p.name) ? 'plant_tall' : 'plant_small'
  }
  if (p.cat === 'lamp') {
    return /ตั้งพื้น|HEKTAR|สูง/.test(p.name) ? 'lamp_floor' : 'lamp_table'
  }
  if (p.cat === 'lights') return 'lights'
  if (p.cat === 'clock') {
    return /ตั้งโต๊ะ|ปลุก|พับได้|ดิจิทัล|Flip|Nixie|Wake-up|Echo|Smart Clock|Mina|Ray|BC02|Monitor/i.test(p.name)
      ? 'clock_table'
      : 'clock'
  }
  if (p.cat === 'vase') return 'vase'
  if (p.cat === 'scent') return 'scent'
  if (p.cat === 'rug') return 'rug'
  if (p.cat === 'art') {
    if (/ใหญ่|90×140|118×78|แคนวาส|Great Wave|Starry Night|Hexa|Lines|กีตาร์/i.test(p.name)) return 'art_large'
    if (/เล็ก|กรอบรูป|อูคูเลเล่|Instant|KNOPPÄNG|RÖDALM|LOMVIKEN|SANNAHED/i.test(p.name)) return 'art_small'
    return 'art_medium'
  }
  return 'chair'
}

export type WallSide = 'left' | 'right'

/** Shears a flat wall-mounted sprite onto the 2:1 isometric wall plane with a crisp 2px frame depth edge. */
function shearToWall(spr: PxSprite, side: WallSide): PxSprite {
  const { w, h, buf } = spr
  const padY = Math.ceil(w * 0.5)
  const outW = w + 2
  const outH = h + padY + 2
  const out = new Array<string | null>(outW * outH).fill(null)

  const put = (x: number, y: number, c: string) => {
    if (x >= 0 && y >= 0 && x < outW && y < outH) out[y * outW + x] = c
  }

  // First pass: 2px extruded side/back bevel edge hugging the wall
  const ex = side === 'right' ? 0 : 2
  const edgeCol = INK_IN
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = buf[y * w + x]
      if (!c) continue
      const sy = y + Math.round((side === 'right' ? x : w - 1 - x) * 0.5) + 1
      put(x + ex, sy, edgeCol)
      put(x + ex, sy + 1, edgeCol)
    }
  }

  // Second pass: crisp painted front face shifted 1px out from the wall
  const fx = side === 'right' ? 1 : 1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = buf[y * w + x]
      if (!c) continue
      const sy = y + Math.round((side === 'right' ? x : w - 1 - x) * 0.5)
      put(x + fx, sy, c)
    }
  }

  return { w: outW, h: outH, buf: out }
}

/** Builds a compact, crisp 1:1 Style B pixel sprite tinted to the product's color (or user colorOverride). */
export function buildItemSprite(p: Product, mood: Mood, colorOverride?: string, wallSide: WallSide = 'right'): PxSprite {
  const kind = itemArchetype(p)
  const baseHex = normHex(colorOverride || p.tone)
  const r = makeRamp(baseHex, mood)
  const lampOn = mood !== 'day'
  const glowInner = '#fff3ad'
  const glowOuter = '#ff9d42'

  if (kind === 'spk_portable') {
    const px = createPxCore(44, 38)
    const I = px.makeIso(22, 24)
    // Carry strap loop peeking on top-back edge
    px.line(...I(-2.8, -1.2, 11), ...I(-1.4, -1.8, 13.5), INK_IN)
    px.line(...I(-1.4, -1.8, 13.5), ...I(1.4, -1.8, 13.5), '#523c34')
    px.line(...I(1.4, -1.8, 13.5), ...I(2.8, -1.2, 11), INK_IN)
    // Main rugged body
    px.isoBoxD(I, -3.6, -2.1, 7.2, 4.2, 10.5, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.52))
    // Woven front speaker grille recess
    const [gx, gy] = I(0, 2.1, 5.2)
    px.discD(gx, gy, 3.2, 3.0, ['#363b4d', '#1c202e'], INK_D)
    px.discD(gx, gy, 1.5, 1.4, ['#252a38', '#141722'])
    px.set(gx - 1, gy - 1, '#a8b8d4')
    px.set(gx + 1, gy - 1, '#6f81a3')
    // Top button strip & tiny power LED
    px.line(...I(-1.6, 0, 10.6), ...I(1.6, 0, 10.6), shift(baseHex, 0.65))
    const [lx, ly] = I(-2.6, 2.1, 8.2)
    px.set(lx, ly, lampOn ? '#5cf7ed' : '#ffca3d')
    // Subtle rubber foot edge
    const [fx, fy] = I(0, 2.1, 0.4)
    px.line(fx - 4, fy - 1, fx + 4, fy + 1, INK_D)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'spk_desktop') {
    const px = createPxCore(54, 46)
    const I = px.makeIso(27, 28)
    // Left & right studio monitor pair
    for (const ox of [-6.0, 1.6]) {
      px.isoBoxD(I, ox, -2.4, 4.5, 4.8, 16.5, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.42))
      // Front acoustic baffle
      const [wx, wy] = I(ox + 2.25, 2.4, 6.8)
      px.discD(wx, wy, 2.7, 2.9, ['#ffe67a', '#d99e28', '#8f5d14'], INK_D)
      px.discD(wx, wy, 1.0, 1.0, '#1f121d')
      px.set(wx - 1, wy - 2, '#fff5b8')
      const [tx, ty] = I(ox + 2.25, 2.4, 13.0)
      px.discD(tx, ty, 1.35, 1.35, ['#e8f0f8', '#7e90a8'], INK_D)
      // Thin bass-reflex slot below woofer
      px.line(...I(ox + 1.0, 2.4, 2.4), ...I(ox + 3.5, 2.4, 2.4), '#1f121d')
    }
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'spk_theater') {
    const px = createPxCore(66, 46)
    const I = px.makeIso(31, 30)
    // Sleek wide soundbar with status strip
    px.isoBoxD(I, -9.0, -1.6, 12.2, 3.0, 4.8, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.5))
    px.line(...I(-8.0, 1.4, 2.4), ...I(2.2, 1.4, 2.4), lampOn ? '#5cf7ed' : '#748bb5')
    px.set(...I(-3.0, 0, 4.9), shift(baseHex, 0.7))
    px.set(...I(-1.5, 0, 4.9), shift(baseHex, 0.7))
    // Matching wireless subwoofer cube
    px.isoBoxD(I, 4.4, -2.6, 5.4, 5.2, 14.2, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.42))
    const [sx, sy] = I(7.1, 2.6, 6.8)
    px.discD(sx, sy, 3.3, 3.4, ['#44506a', '#1f2638'], INK_D)
    px.discD(sx, sy, 1.4, 1.4, ['#283044', '#161a26'])
    px.set(sx - 1, sy - 1, '#9ab2d9')
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'plant_tall') {
    const px = createPxCore(46, 60)
    const potBase = '#c46c44'
    const pot = makeRamp(potBase, mood)
    const soil = mood === 'night' ? '#36221b' : '#4a3126'
    // Tapered terracotta floor planter + projecting rim lip
    px.polyRamp(
      [
        [15, 39],
        [31, 39],
        [28, 53],
        [18, 53],
      ],
      pot.mid,
      'x',
    )
    px.strokePoly(
      [
        [15, 39],
        [31, 39],
        [28, 53],
        [18, 53],
      ],
      INK_IN,
    )
    px.discD(23, 53, 5, 2.2, pot.dark, INK_IN)
    px.rect(14, 36, 18, 4, pot.top, INK_IN)
    px.discD(23, 36.5, 8.5, 3.2, pot.top, INK_IN)
    px.discD(23, 36.5, 6.6, 2.2, soil)
    // Sturdy angled stems
    const leafCol = makeRamp(normHex(colorOverride || p.tone, '#4e9e63'), mood)
    px.line(23, 36, 23, 18, '#285c34')
    px.line(23, 30, 15, 22, '#285c34')
    px.line(23, 28, 31, 20, '#285c34')
    px.line(23, 24, 19, 13, '#285c34')
    // Back darker leaves for depth
    px.discD(16, 22, 6.5, 4.6, leafCol.dark, INK_IN)
    px.discD(30, 21, 6.8, 4.8, leafCol.dark, INK_IN)
    // Mid & bright front monstera canopy
    px.discD(13, 25, 5.2, 3.8, leafCol.mid, INK_IN)
    px.discD(32, 24, 5.4, 3.8, leafCol.mid, INK_IN)
    px.discD(23, 19, 7.6, 5.2, leafCol.top, INK_IN)
    px.discD(19, 13, 5.6, 4.0, leafCol.top, INK_IN)
    px.discD(28, 14, 5.2, 3.8, leafCol.top, INK_IN)
    // Crisp central leaf vein highlights
    px.line(20, 19, 26, 18, shift(normHex(colorOverride || p.tone, '#4e9e63'), 0.45))
    px.line(17, 13, 21, 12, shift(normHex(colorOverride || p.tone, '#4e9e63'), 0.45))
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'plant_small') {
    const px = createPxCore(36, 36)
    const pot = makeRamp('#d4845e', mood)
    const soil = mood === 'night' ? '#36221b' : '#4a3126'
    // Tapered desktop ceramic/terracotta pot + lip
    px.polyRamp(
      [
        [11, 21],
        [25, 21],
        [22, 30],
        [14, 30],
      ],
      pot.mid,
      'x',
    )
    px.strokePoly(
      [
        [11, 21],
        [25, 21],
        [22, 30],
        [14, 30],
      ],
      INK_IN,
    )
    px.discD(18, 30, 4, 1.6, pot.dark, INK_IN)
    px.rect(10, 19, 16, 3, pot.top, INK_IN)
    px.discD(18, 19.5, 7.2, 2.5, pot.top, INK_IN)
    px.discD(18, 19.5, 5.5, 1.7, soil)
    // Lush rosette / leafy clump
    const leafCol = makeRamp(normHex(colorOverride || p.tone, '#58bd78'), mood)
    px.discD(12, 16, 4.4, 3.2, leafCol.dark, INK_IN)
    px.discD(24, 16, 4.4, 3.2, leafCol.dark, INK_IN)
    px.discD(15, 13, 4.2, 3.3, leafCol.mid, INK_IN)
    px.discD(21, 13, 4.2, 3.3, leafCol.top, INK_IN)
    px.discD(18, 10, 4.0, 3.4, leafCol.top, INK_IN)
    px.set(17, 9, shift(normHex(colorOverride || p.tone, '#58bd78'), 0.48))
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lamp_floor') {
    const px = createPxCore(46, 62)
    // Weighted circular base with rim highlight
    px.discD(23, 52, 8, 3.6, ['#63534b', '#3a2d2b'], INK_D)
    px.line(18, 50, 26, 50, '#8f7b70')
    // Brass stem with collar ring
    px.rect(22, 20, 2, 31, ['#ffe67a', '#b88628'], INK_IN)
    px.rect(21, 35, 4, 2, ['#ffe67a', '#a6741f'], INK_IN)
    // Wide flared shade
    const shadePts: [number, number][] = [
      [13, 21],
      [33, 21],
      [29, 9],
      [17, 9],
    ]
    const shade = makeRamp(normHex(colorOverride || p.tone, '#f5d293'), mood)
    px.polyRamp(shadePts, lampOn ? ['#fff6c4', '#ffbe55'] : shade.top, 'y')
    px.strokePoly(shadePts, INK_D)
    // Subtle inner rim & bulb glow under shade
    px.discD(23, 21, 9.5, 2.0, lampOn ? ['#fffdf0', '#ffd06b'] : ['#7a6860', '#4f403b'], INK_IN)
    // Tiny pull chain bead
    px.line(27, 22, 27, 26, '#d8aa4c')
    px.set(27, 27, '#ffe67a')
    if (lampOn) px.ditherGlow(23, 19, 15, glowInner, glowOuter, 0.25)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lamp_table') {
    const px = createPxCore(38, 42)
    // Sculpted ceramic/metal base + highlight
    px.discD(19, 32, 6.2, 3.0, r.mid, INK_D)
    px.discD(19, 28, 3.8, 2.4, r.top, INK_IN)
    px.set(17, 27, shift(baseHex, 0.58))
    // Brass neck
    px.rect(18, 20, 2, 7, ['#ffe67a', '#bd8628'], INK_IN)
    // Flared drum shade
    const shadePts: [number, number][] = [
      [10, 21],
      [28, 21],
      [24, 10],
      [14, 10],
    ]
    px.polyRamp(shadePts, lampOn ? ['#fff7cc', '#ffb84d'] : ['#fff8eb', '#e6d7be'], 'y')
    px.strokePoly(shadePts, INK_D)
    // Warm inner bottom rim
    px.discD(19, 21, 8.2, 1.8, lampOn ? ['#fffdf2', '#ffd166'] : ['#d9c7ad', '#a69178'], INK_IN)
    // Tiny pull chain
    px.line(23, 22, 23, 25, '#c99b3c')
    px.set(23, 26, '#ffe67a')
    if (lampOn) px.ditherGlow(19, 18, 12, glowInner, glowOuter, 0.22)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lights') {
    const px = createPxCore(48, 34)
    const pts: [number, number][] = [
      [6, 9],
      [15, 15],
      [24, 17],
      [33, 14],
      [42, 8],
    ]
    // Continuous dark cord sag
    for (let i = 0; i < pts.length - 1; i++) {
      px.line(...pts[i], ...pts[i + 1], INK_IN)
    }
    for (const [bx, by] of pts) {
      // Socket cap
      px.rect(bx - 1, by, 3, 2, '#5e4c44', INK_IN)
      // Glowing glass bulb + specular pin
      px.discD(bx, by + 4, 2.8, 3.0, lampOn ? ['#fff8bd', '#ffad33'] : r.top, INK_D)
      px.set(bx - 1, by + 3, '#fffdf5')
      if (lampOn) px.ditherGlow(bx, by + 4, 6, glowInner, glowOuter, 0.2)
    }
    return px.capture()
  }

  if (kind === 'clock') {
    const px = createPxCore(34, 34)
    // Outer beveled bezel + top highlight
    px.discD(17, 17, 10, 10, r.mid, INK_D)
    px.discD(17, 17, 7.6, 7.6, ['#fffdf7', '#e8dfd3'], INK_IN)
    // 4 cardinal hour ticks (12/3/6/9)
    px.set(17, 11, INK_D)
    px.set(23, 17, INK_D)
    px.set(17, 23, INK_D)
    px.set(11, 17, INK_D)
    // Clock hands + red second hand + brass pin
    px.line(17, 17, 17, 12, INK_D)
    px.line(17, 17, 21, 16, INK_D)
    px.line(17, 17, 20, 20, '#d9482a')
    px.set(17, 17, '#e6b83c')
    return shearToWall(px.capture(), wallSide)
  }

  if (kind === 'clock_table') {
    const px = createPxCore(40, 38)
    const I = px.makeIso(20, 27)
    // Two little brass feet underneath the clock housing
    px.isoBoxD(I, -3.9, -0.9, 1.8, 2.0, 2.8, ['#8f621c', '#634112'], ['#c99636', '#8f621c'], ['#ffe27a', '#d9a43d'], INK_IN)
    px.isoBoxD(I, 2.1, -0.9, 1.8, 2.0, 2.8, ['#8f621c', '#634112'], ['#c99636', '#8f621c'], ['#ffe27a', '#d9a43d'], INK_IN)
    // Isometric rectangular desk/alarm clock housing elevated on its feet
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 2.6), -4.8, -2.0, 9.6, 4.0, 9.4, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.48))
    // Crisp clock dial face recessed cleanly on front (+y) face
    const [fx, fy] = I(0, 2.0, 7.3)
    px.discD(fx, fy, 3.6, 3.2, lampOn ? ['#fff5c4', '#ffe08a'] : ['#fffdf7', '#e8dfd3'], INK_D)
    px.set(fx, fy - 2, INK_D)
    px.set(fx + 2, fy, INK_D)
    px.set(fx, fy + 2, INK_D)
    px.set(fx - 2, fy, INK_D)
    px.line(fx, fy, fx, fy - 2, INK_D)
    px.line(fx, fy, fx + 2, fy, '#d9482a')
    px.set(fx, fy, '#e6b83c')
    // Top brass snooze button drawn AFTER housing so it stands proud on top!
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 12.0), -1.5, -0.8, 3.0, 1.6, 2.0, ['#8f621c', '#634112'], ['#c99636', '#8f621c'], ['#ffe999', '#e3b24b'], INK_IN)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'vase') {
    const px = createPxCore(34, 40)
    // Floral stems & tiny side leaves
    px.line(17, 17, 12, 9, '#2e7d47')
    px.line(17, 17, 17, 7, '#2e7d47')
    px.line(17, 17, 22, 10, '#2e7d47')
    px.discD(13, 15, 2.4, 1.4, '#4e9e63', INK_IN)
    px.discD(21, 15, 2.4, 1.4, '#4e9e63', INK_IN)
    // 3 balanced blooms
    px.discD(11, 9, 2.7, 2.6, ['#ffb8a6', '#f26d5b'], INK_D)
    px.discD(17, 6, 2.6, 2.5, ['#fff7d4', '#f2d9b1'], INK_D)
    px.discD(23, 9, 2.6, 2.5, ['#ffef8a', '#f2bd35'], INK_D)
    // Sculpted ceramic amphora body + highlight + lip rim
    px.discD(17, 26, 6.2, 7.2, r.mid, INK_D)
    px.line(14, 23, 14, 27, shift(baseHex, 0.5))
    px.rect(14, 17, 6, 4, r.top, INK_IN)
    px.discD(17, 17, 3.6, 1.4, r.top, INK_IN)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'scent') {
    const px = createPxCore(32, 38)
    // Angled dark rattan reeds
    px.line(16, 16, 9, 6, '#875b36')
    px.line(16, 16, 13, 4, '#a6764d')
    px.line(16, 16, 18, 4, '#875b36')
    px.line(16, 16, 23, 7, '#a6764d')
    // Glass bottle body + amber liquid + crisp label
    px.rect(10, 18, 12, 13, ['#f7d08a', '#c97e38'], INK_D)
    px.rect(12, 22, 8, 5, ['#fffdf7', '#e6d5bf'])
    px.line(13, 24, 18, 24, '#a89680')
    // Subtle vertical glass sheen
    px.line(11, 19, 11, 29, '#fff7dc')
    // Bottle shoulder & dark wooden collar
    px.rect(12, 15, 8, 3, ['#f2e4cc', '#c9b496'], INK_IN)
    px.rect(13, 12, 6, 3, '#523426', INK_D)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'rug') {
    const px = createPxCore(58, 36)
    const I = px.makeIso(29, 18)
    // Thin cream end-fringe tassels flush at short ends (u = -10.5 and +10.5)
    for (let v = -5.5; v <= 5.5; v += 2.2) {
      px.line(...I(-10.5, v, 0.2), ...I(-11.8, v, 0.2), '#e8dcc8')
      px.line(...I(10.5, v, 0.2), ...I(11.8, v, 0.2), '#e8dcc8')
    }
    // Thin flat woven carpet slab (zero clipping, true rug thickness)
    px.isoBoxD(I, -10.5, -6.2, 21, 12.4, 0.9, r.dark, r.mid, r.top, INK_IN)
    // Inner woven border & warm geometric center medallion
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 0.9), -8.2, -4.6, 16.4, 9.2, 0.2, r.mid, r.dark, ['#fff4e4', '#edd8bc'], INK_IN)
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 1.1), -5.6, -2.9, 11.2, 5.8, 0.1, r.dark, r.mid, r.mid, INK_IN)
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 1.2), -2.4, -1.3, 4.8, 2.6, 0.1, r.dark, r.mid, ['#ffe8b8', '#f0cf92'])
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'art_small') {
    const px = createPxCore(28, 26)
    px.rect(3, 3, 22, 20, ['#b37949', '#754825'], INK_D)
    px.line(4, 4, 23, 4, '#d19866')
    px.rect(6, 6, 16, 14, ['#fffbf2', '#efe4d4'], INK_IN)
    px.rect(8, 8, 12, 10, r.top, INK_IN)
    px.discD(17, 11, 1.8, 1.8, ['#fff5b0', '#f7b945'])
    px.rect(8, 14, 12, 4, r.mid)
    px.set(10, 10, shift(baseHex, 0.72))
    px.autoOutline(INK_D)
    return shearToWall(px.capture(), wallSide)
  }

  if (kind === 'art_medium') {
    const px = createPxCore(38, 36)
    px.rect(4, 4, 30, 26, ['#b37949', '#754825'], INK_D)
    px.line(5, 5, 32, 5, '#d19866')
    px.rect(7, 7, 24, 20, ['#fffbf2', '#efe4d4'], INK_IN)
    px.rect(9, 9, 20, 16, r.top, INK_IN)
    px.discD(23, 13, 2.4, 2.4, ['#fff5b0', '#f7b945'])
    px.rect(9, 18, 20, 7, r.mid)
    px.rect(9, 20, 12, 5, r.dark)
    px.line(11, 11, 14, 14, shift(baseHex, 0.72))
    px.autoOutline(INK_D)
    return shearToWall(px.capture(), wallSide)
  }

  if (kind === 'art_large') {
    const px = createPxCore(56, 42)
    // Wide beveled gallery frame
    px.rect(3, 4, 50, 34, ['#b37949', '#754825'], INK_D)
    px.line(4, 5, 51, 5, '#d9a06d')
    // Crisp warm matte border
    px.rect(7, 8, 42, 26, ['#fffbf2', '#efe4d4'], INK_IN)
    // Panoramic horizon + twin peaks + rising sun
    px.rect(9, 10, 38, 22, r.top, INK_IN)
    px.discD(39, 15, 3.2, 3.2, ['#fff5b0', '#f7b945'])
    px.polyRamp(
      [
        [9, 27],
        [20, 17],
        [31, 27],
      ],
      r.mid,
      'y',
    )
    px.polyRamp(
      [
        [24, 28],
        [34, 19],
        [47, 28],
      ],
      r.dark,
      'y',
    )
    px.rect(9, 26, 38, 6, r.dark)
    // Diagonal glass reflection glint
    px.line(12, 12, 18, 18, shift(baseHex, 0.72))
    px.line(14, 12, 19, 17, shift(baseHex, 0.62))
    px.autoOutline(INK_D)
    return shearToWall(px.capture(), wallSide)
  }

  // chair (elevated 4-legged isometric wooden patio/accent chair with armrests & slatted back)
  const px = createPxCore(46, 48)
  const I = px.makeIso(23, 30)
  // Back 2 legs (behind seat, going up into backrest posts)
  px.isoBoxD(I, -3.6, -3.6, 1.1, 1.1, 17, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD(I, 2.5, -3.6, 1.1, 1.1, 17, r.dark, r.mid, r.top, INK_IN)
  // Slatted backrest between back posts
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 10.5), -2.5, -3.5, 5.0, 0.8, 2.2, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 14.0), -2.5, -3.5, 5.0, 0.8, 2.2, r.dark, r.mid, r.top, INK_IN)
  // Elevated seat frame + cozy cushion top
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 5.5), -3.6, -3.6, 7.2, 7.2, 1.8, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 7.3), -2.9, -2.9, 5.8, 5.8, 1.2, ['#d9ccb8', '#b8a993'], ['#efe4d2', '#d9ccb8'], ['#fffaf0', '#ede1ce'], INK_IN)
  // Side armrests connecting front & back posts
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 10.2), -3.6, -3.0, 1.1, 6.6, 0.9, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 10.2), 2.5, -3.0, 1.1, 6.6, 0.9, r.dark, r.mid, r.top, INK_IN)
  // Front 2 legs (under front corners, up to armrests)
  px.isoBoxD(I, -3.6, 2.5, 1.1, 1.1, 10.2, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD(I, 2.5, 2.5, 1.1, 1.1, 10.2, r.dark, r.mid, r.top, INK_IN)
  px.autoOutline(INK_D)
  return px.capture()
}
