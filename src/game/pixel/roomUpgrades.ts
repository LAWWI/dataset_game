import type { Product } from '../catalog'
import { INK_D, INK_IN, createPxCore, hexRgb, rgbHex, type Mood, type PxSprite } from './core'
import { WORLD_H, WORLD_W, tileToScreen, type HomeType, type HousePlan } from './plans'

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
  const rawTone = normHex(colorOverride || product.tone, '#ffc845')
  const lit = lightsOn
  const bulbCore = lit ? shift(rawTone, 0.72) : shift(rawTone, mood === 'night' ? -0.35 : -0.1)
  const bulbEdge = lit ? shift(rawTone, 0.1) : shift(rawTone, mood === 'night' ? -0.52 : -0.25)
  const glowOuter = lit ? rawTone : '#6e6478'

  // Optional backyard pergola wood posts (drawn behind swags)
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
      // Tiny dark socket cap hanging off the wire
      px.rect(cx - 1, cy, 2, 2, '#4a3a36')
      // Crisp glowing festoon bulb
      px.discD(cx, cy + 3, 2.2, 2.4, [bulbCore, bulbEdge], INK_D)
      if (lit) {
        px.set(cx - 1, cy + 2, '#fffdf5')
        const glowR = mood === 'night' ? 9 : mood === 'golden' ? 7 : 4
        const air = mood === 'night' ? 0.24 : mood === 'golden' ? 0.16 : 0.08
        px.ditherGlow(cx, cy + 3, glowR, bulbCore, glowOuter, air)
      }
    }
  }

  return px.capture()
}
