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
  | 'vase'
  | 'scent'
  | 'chair'
  | 'rug'
  | 'art'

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
  if (p.cat === 'clock') return 'clock'
  if (p.cat === 'vase') return 'vase'
  if (p.cat === 'scent') return 'scent'
  if (p.cat === 'rug') return 'rug'
  if (p.cat === 'art') return 'art'
  return 'chair'
}

/** Builds a compact, crisp 1:1 Style B pixel sprite tinted to the product's color (or user colorOverride). */
export function buildItemSprite(p: Product, mood: Mood, colorOverride?: string): PxSprite {
  const kind = itemArchetype(p)
  const baseHex = normHex(colorOverride || p.tone)
  const r = makeRamp(baseHex, mood)
  const lampOn = mood !== 'day'
  const glowInner = '#fff3ad'
  const glowOuter = '#ff9d42'

  if (kind === 'spk_portable') {
    const px = createPxCore(40, 36)
    const I = px.makeIso(20, 22)
    px.isoBoxD(I, -3, -2, 6, 4, 11, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.55))
    // Woven front speaker grille & passive button accent
    const [cx, cy] = I(0, 2, 5.5)
    px.discD(cx, cy, 2.8, 2.8, ['#363b4d', '#1c202e'], INK_D)
    px.set(cx - 1, cy - 1, '#a8b8d4')
    px.set(cx - 4, cy + 2, lampOn ? '#5cf7ed' : '#ffca3d')
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'spk_desktop') {
    const px = createPxCore(52, 44)
    const I = px.makeIso(26, 26)
    // Left & right bookshelf monitor pair
    for (const ox of [-5.8, 1.4]) {
      px.isoBoxD(I, ox, -2.2, 4.4, 4.4, 16, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.42))
      const [wx, wy] = I(ox + 2.2, 2.2, 6)
      px.discD(wx, wy, 2.6, 2.8, ['#ffe67a', '#d99e28', '#8f5d14'], INK_D)
      px.discD(wx, wy, 1.0, 1.0, '#1f121d')
      const [tx, ty] = I(ox + 2.2, 2.2, 12.2)
      px.discD(tx, ty, 1.3, 1.3, ['#e8f0f8', '#7e90a8'], INK_D)
    }
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'spk_theater') {
    const px = createPxCore(64, 44)
    const I = px.makeIso(30, 28)
    // Sleek soundbar + subwoofer box
    px.isoBoxD(I, -8.5, -1.5, 11.5, 2.8, 5, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.5))
    px.line(...I(-7.5, 1.3, 2.5), ...I(2.0, 1.3, 2.5), lampOn ? '#5cf7ed' : '#748bb5')
    px.isoBoxD(I, 4.2, -2.5, 5.2, 5.0, 14, r.dark, r.mid, r.top, INK_IN, shift(baseHex, 0.42))
    const [sx, sy] = I(6.8, 2.5, 6.5)
    px.discD(sx, sy, 3.1, 3.2, ['#3a4459', '#1c2233'], INK_D)
    px.set(sx - 1, sy - 1, '#9ab2d9')
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'plant_tall') {
    const px = createPxCore(44, 58)
    const I = px.makeIso(22, 42)
    // Tall ceramic/terracotta pot + lush monstera leaves
    const pot = makeRamp('#bf7241', mood)
    px.isoBoxD(I, -2.6, -2.6, 5.2, 5.2, 13, pot.dark, pot.mid, ['#6e4d3a', '#4a3026'], INK_IN)
    const leafCol = makeRamp(normHex(colorOverride || p.tone, '#4e9e63'), mood)
    px.line(...I(0, 0, 13), ...I(0, 0, 27), '#2d6338')
    px.line(...I(0, 0, 18), ...I(-4, 0, 26), '#2d6338')
    px.line(...I(0, 0, 18), ...I(4, 0, 28), '#2d6338')
    px.discD(22, 17, 7, 5, leafCol.top, INK_IN)
    px.discD(15, 22, 6, 4.5, leafCol.mid, INK_IN)
    px.discD(29, 20, 6.5, 4.5, leafCol.top, INK_IN)
    px.discD(21, 11, 5.5, 4, leafCol.top, INK_IN)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'plant_small') {
    const px = createPxCore(34, 34)
    const I = px.makeIso(17, 24)
    const pot = makeRamp('#d48c6a', mood)
    px.isoBoxD(I, -2, -2, 4, 4, 7, pot.dark, pot.mid, ['#5e4235', '#3d2820'], INK_IN)
    const leafCol = makeRamp(normHex(colorOverride || p.tone, '#58bd78'), mood)
    px.discD(13, 14, 4, 3.2, leafCol.mid, INK_IN)
    px.discD(21, 14, 4, 3.2, leafCol.top, INK_IN)
    px.discD(17, 10, 4.2, 3.6, leafCol.top, INK_IN)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lamp_floor') {
    const px = createPxCore(44, 62)
    const I = px.makeIso(22, 50)
    // Weighted base + brass pole + glowing shade
    px.discD(22, 50, 7, 3.5, ['#5c4c44', '#382c2a'], INK_D)
    px.rect(21, 20, 2, 29, ['#ffe67a', '#b88628'], INK_IN)
    const shade = makeRamp(normHex(colorOverride || p.tone, '#f5d293'), mood)
    px.polyRamp(
      [
        [14, 21],
        [30, 21],
        [27, 10],
        [17, 10],
      ],
      lampOn ? ['#fff6c4', '#ffbe55'] : shade.top,
      'y',
    )
    px.strokePoly(
      [
        [14, 21],
        [30, 21],
        [27, 10],
        [17, 10],
      ],
      INK_D,
    )
    if (lampOn) px.ditherGlow(22, 19, 14, glowInner, glowOuter, 0.25)
    void I
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lamp_table') {
    const px = createPxCore(36, 40)
    px.discD(18, 30, 5.5, 2.8, r.dark, INK_D)
    px.rect(17, 20, 2, 9, ['#ffe67a', '#bd8628'], INK_IN)
    px.polyRamp(
      [
        [10, 20],
        [26, 20],
        [23, 10],
        [13, 10],
      ],
      lampOn ? ['#fff7cc', '#ffb84d'] : r.top,
      'y',
    )
    px.strokePoly(
      [
        [10, 20],
        [26, 20],
        [23, 10],
        [13, 10],
      ],
      INK_D,
    )
    if (lampOn) px.ditherGlow(18, 17, 11, glowInner, glowOuter, 0.22)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'lights') {
    const px = createPxCore(46, 32)
    const pts: [number, number][] = [
      [6, 10],
      [15, 16],
      [23, 18],
      [31, 15],
      [40, 9],
    ]
    for (let i = 0; i < pts.length - 1; i++) {
      px.line(...pts[i], ...pts[i + 1], INK_IN)
    }
    for (const [bx, by] of pts) {
      px.discD(bx, by + 3, 2.6, 2.8, lampOn ? ['#fff8bd', '#ffad33'] : r.top, INK_D)
      if (lampOn) px.ditherGlow(bx, by + 3, 6, glowInner, glowOuter, 0.2)
    }
    return px.capture()
  }

  if (kind === 'clock') {
    const px = createPxCore(32, 32)
    px.discD(16, 16, 9, 9, r.mid, INK_D)
    px.discD(16, 16, 6.8, 6.8, ['#fffdf7', '#e8dfd3'], INK_IN)
    px.line(16, 16, 16, 11, INK_D)
    px.line(16, 16, 20, 17, '#d9482a')
    px.set(16, 16, INK_D)
    return px.capture()
  }

  if (kind === 'vase') {
    const px = createPxCore(32, 38)
    px.line(16, 18, 12, 9, '#2e7d47')
    px.line(16, 18, 19, 8, '#2e7d47')
    px.discD(12, 8, 2.6, 2.6, ['#ffb8a6', '#f26d5b'], INK_D)
    px.discD(20, 7, 2.4, 2.4, ['#ffef8a', '#f2bd35'], INK_D)
    px.discD(16, 24, 5.5, 6.8, r.mid, INK_D)
    px.rect(14, 15, 4, 4, r.top, INK_IN)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'scent') {
    const px = createPxCore(30, 36)
    px.line(15, 16, 10, 6, '#9c6e46')
    px.line(15, 16, 15, 5, '#9c6e46')
    px.line(15, 16, 20, 7, '#9c6e46')
    px.rect(10, 17, 10, 11, ['#f7d08a', '#c97e38'], INK_D)
    px.rect(12, 20, 6, 4, ['#fffdf7', '#e6d5bf'])
    px.rect(13, 14, 4, 3, '#523426', INK_D)
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'rug') {
    const px = createPxCore(48, 30)
    const I = px.makeIso(24, 15)
    px.isoBoxD(I, -11, -7, 22, 14, 1.5, r.dark, r.mid, r.top, INK_IN)
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 1.5), -8, -4.5, 16, 9, 0.4, r.mid, r.dark, [shift(baseHex, 0.45), shift(baseHex, 0.24)], INK_IN)
    px.isoBoxD((u, v, z = 0) => I(u, v, z + 1.9), -4.5, -2.5, 9, 5, 0.2, r.dark, r.mid, ['#fff6e8', '#f2dfc4'], INK_IN)
    // subtle corner tassels
    for (const u of [-10, -5, 0, 5, 9]) {
      px.isoBoxD(I, u, -8.2, 1, 1.2, 0.8, r.dark, r.mid, ['#f5e7d0', '#dfd0b8'])
      px.isoBoxD(I, u, 7, 1, 1.2, 0.8, r.dark, r.mid, ['#f5e7d0', '#dfd0b8'])
    }
    px.autoOutline(INK_D)
    return px.capture()
  }

  if (kind === 'art') {
    const px = createPxCore(36, 34)
    // wooden outer frame
    px.rect(4, 4, 28, 24, ['#a87042', '#7a4d2a'], INK_D)
    // warm matte border
    px.rect(7, 7, 22, 18, ['#fffbf2', '#efe4d4'], INK_IN)
    // painted interior art (sky, sun, hills tinted by product color)
    px.rect(9, 9, 18, 14, r.top, INK_IN)
    px.discD(21, 13, 2.2, 2.2, ['#fff2a6', '#f7b945'])
    px.rect(9, 17, 18, 6, r.mid)
    px.rect(9, 19, 10, 4, r.dark)
    px.autoOutline(INK_D)
    return px.capture()
  }

  // chair (cozy wooden outdoor/accent chair)
  const px = createPxCore(44, 44)
  const I = px.makeIso(22, 28)
  px.isoBoxD(I, -3.5, -3.5, 7, 7, 4, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD((u, v, z = 0) => I(u, v, z + 4), -3.5, -3.5, 7, 1.4, 11, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD(I, -3.5, 2.2, 1.2, 1.2, 4, r.dark, r.mid, r.top, INK_IN)
  px.isoBoxD(I, 2.3, 2.2, 1.2, 1.2, 4, r.dark, r.mid, r.top, INK_IN)
  px.autoOutline(INK_D)
  return px.capture()
}
