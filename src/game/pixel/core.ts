export type Mood = 'day' | 'golden' | 'night'
export type ThemeStyle = 'japandi' | 'retro' | 'lofi'
export type PaletteName = 'teal' | 'matcha' | 'plum' | 'pink' | 'black'
export type Pt = [number, number]
export type ColorRamp = string | readonly string[]
export type IsoProjector = (u: number, v: number, z?: number) => Pt

export interface PxSprite {
  w: number
  h: number
  buf: (string | null)[]
}

export interface SortBox {
  id: string
  kind: 'wall' | 'item'
  gx: number
  gy: number
  w: number
  d: number
}

export const INK_D = '#1f121d'
export const INK_IN = '#361e30'

export const BAYER4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

export const bayer = (x: number, y: number): number =>
  BAYER4[Math.abs(Math.round(y)) & 3][Math.abs(Math.round(x)) & 3] / 16

export const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
]

export const rgbHex = (r: number, g: number, b: number): string =>
  '#' +
  [r, g, b]
    .map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')

export interface PxCore {
  w: number
  h: number
  buf: (string | null)[]
  idx: (x: number, y: number) => number
  set: (x: number, y: number, c: string | null) => void
  get: (x: number, y: number) => string | null
  line: (x0: number, y0: number, x1: number, y1: number, c: string) => void
  polyRamp: (pts: Pt[], ramp: ColorRamp, dir?: 'x' | 'y' | 'diag', strength?: number) => void
  strokePoly: (pts: Pt[], c: string) => void
  isoBoxD: (
    I: IsoProjector,
    u: number,
    v: number,
    bw: number,
    bd: number,
    bh: number,
    rRight: ColorRamp,
    rLeft: ColorRamp,
    rTop: ColorRamp,
    edge?: string | null,
    topHi?: string | null,
    dirL?: 'x' | 'y' | 'diag',
    dirR?: 'x' | 'y' | 'diag',
  ) => void
  discD: (cx: number, cy: number, rx: number, ry: number, ramp: ColorRamp, outline?: string | null) => void
  ring: (cx: number, cy: number, rOuter: number, rInner: number, c: string) => void
  rect: (x: number, y: number, rw: number, rh: number, ramp: ColorRamp, outline?: string | null) => void
  autoOutline: (c?: string) => void
  shadowUnderlay: (pts: Pt[], color: string, density?: number) => void
  shadowBand: (pts: Pt[], color: string, amt?: number) => void
  ditherGlow: (cx: number, cy: number, radius: number, inner: string, outer: string, airDensity?: number) => void
  ditherBeam: (topL: number, topR: number, botL: number, botR: number, colorHex: string, airHex?: string | null) => void
  stamp1to1: (spr: PxSprite, dx: number, dy: number) => void
  makeIso: (ox: number, oy: number) => IsoProjector
  capture: () => PxSprite
  blitTo: (ctx: CanvasRenderingContext2D, alpha?: number, smooth?: boolean) => void
}

export function createPxCore(w: number, h: number): PxCore {
  const buf = new Array<string | null>(w * h).fill(null)
  const idx = (x: number, y: number) => y * w + x

  const set = (x: number, y: number, c: string | null) => {
    const rx = Math.round(x)
    const ry = Math.round(y)
    if (rx >= 0 && rx < w && ry >= 0 && ry < h) buf[idx(rx, ry)] = c
  }

  const get = (x: number, y: number): string | null => {
    const rx = Math.round(x)
    const ry = Math.round(y)
    return rx >= 0 && rx < w && ry >= 0 && ry < h ? buf[idx(rx, ry)] : null
  }

  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    let ax = Math.round(x0)
    let ay = Math.round(y0)
    const bx = Math.round(x1)
    const by = Math.round(y1)
    const dx = Math.abs(bx - ax)
    const sx = ax < bx ? 1 : -1
    const dy = -Math.abs(by - ay)
    const sy = ay < by ? 1 : -1
    let err = dx + dy
    while (true) {
      set(ax, ay, c)
      if (ax === bx && ay === by) break
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        ax += sx
      }
      if (e2 <= dx) {
        err += dx
        ay += sy
      }
    }
  }

  const polyRamp = (pts: Pt[], ramp: ColorRamp, dir: 'x' | 'y' | 'diag' = 'y', strength = 1) => {
    const r = Array.isArray(ramp) ? ramp : [ramp]
    let minX = w
    let maxX = 0
    let minY = h
    let maxY = 0
    for (const [x, y] of pts) {
      if (x < minX) minX = Math.floor(x)
      if (x > maxX) maxX = Math.ceil(x)
      if (y < minY) minY = Math.floor(y)
      if (y > maxY) maxY = Math.ceil(y)
    }
    minX = Math.max(0, minX)
    maxX = Math.min(w - 1, maxX)
    minY = Math.max(0, minY)
    maxY = Math.min(h - 1, maxY)
    const sx = Math.max(1, maxX - minX)
    const sy = Math.max(1, maxY - minY)
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false
        const px = x + 0.5
        const py = y + 0.5
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i]
          const [xj, yj] = pts[j]
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
            inside = !inside
          }
        }
        if (!inside) continue;
        let t =
          dir === 'x'
            ? (x - minX) / sx
            : dir === 'diag'
              ? ((x - minX) / sx + (y - minY) / sy) * 0.5
              : (y - minY) / sy
        t = Math.max(0, Math.min(1, t)) * (r.length - 1)
        const i0 = Math.floor(t)
        const i1 = Math.min(r.length - 1, i0 + 1)
        set(x, y, (t - i0) * strength > bayer(x, y) ? r[i1] : r[i0])
      }
    }
  }

  const strokePoly = (pts: Pt[], c: string) => {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      line(a[0], a[1], b[0], b[1], c)
    }
  }

  const isoBoxD = (
    I: IsoProjector,
    u: number,
    v: number,
    bw: number,
    bd: number,
    bh: number,
    rRight: ColorRamp,
    rLeft: ColorRamp,
    rTop: ColorRamp,
    edge: string | null = INK_IN,
    topHi: string | null = null,
    dirL: 'x' | 'y' | 'diag' = 'y',
    dirR: 'x' | 'y' | 'diag' = 'y',
  ) => {
    const fL: Pt[] = [I(u, v + bd, 0), I(u + bw, v + bd, 0), I(u + bw, v + bd, bh), I(u, v + bd, bh)]
    const fR: Pt[] = [I(u + bw, v, 0), I(u + bw, v + bd, 0), I(u + bw, v + bd, bh), I(u + bw, v, bh)]
    const fT: Pt[] = [I(u, v, bh), I(u + bw, v, bh), I(u + bw, v + bd, bh), I(u, v + bd, bh)]
    polyRamp(fL, rLeft, dirL)
    polyRamp(fR, rRight, dirR)
    polyRamp(fT, rTop, 'diag')
    if (edge) {
      strokePoly(fL, edge)
      strokePoly(fR, edge)
      strokePoly(fT, edge)
    }
    if (topHi) {
      const a = I(u + 0.4, v + 0.4, bh)
      const b = I(u + bw - 0.4, v + 0.4, bh)
      line(a[0], a[1], b[0], b[1], topHi)
    }
  }

  const discD = (cx: number, cy: number, rx: number, ry: number, ramp: ColorRamp, outline: string | null = null) => {
    const r = Array.isArray(ramp) ? ramp : [ramp]
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / rx
        const dy = (y - cy) / ry
        if (dx * dx + dy * dy <= 1.0) {
          const t = Math.max(0, Math.min(1, ((dx + 0.9) * 0.45 + (dy + 0.9) * 0.55) / 1.8)) * (r.length - 1)
          const i0 = Math.floor(t)
          const i1 = Math.min(r.length - 1, i0 + 1)
          set(x, y, t - i0 > bayer(x, y) ? r[i1] : r[i0])
        }
      }
    }
    if (outline) {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = (x - cx) / rx
          const dy = (y - cy) / ry
          if (
            dx * dx + dy * dy > 1.0 &&
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ].some(([ox, oy]) => ((x + ox - cx) / rx) ** 2 + ((y + oy - cy) / ry) ** 2 <= 1.0)
          ) {
            set(x, y, outline)
          }
        }
      }
    }
  }

  const ring = (cx: number, cy: number, rOuter: number, rInner: number, c: string) => {
    for (let y = Math.floor(cy - rOuter - 1); y <= Math.ceil(cy + rOuter + 1); y++) {
      for (let x = Math.floor(cx - rOuter - 1); x <= Math.ceil(cx + rOuter + 1); x++) {
        const d = Math.hypot(x - cx, y - cy)
        if (d <= rOuter && d >= rInner) set(x, y, c)
      }
    }
  }

  const rect = (x: number, y: number, rw: number, rh: number, ramp: ColorRamp, outline: string | null = null) => {
    const pts: Pt[] = [
      [x, y],
      [x + rw, y],
      [x + rw, y + rh],
      [x, y + rh],
    ]
    polyRamp(pts, ramp, 'y')
    if (outline) strokePoly(pts, outline)
  }

  const autoOutline = (c: string = INK_D) => {
    const copy = buf.slice()
    const op = (x: number, y: number) => x >= 0 && x < w && y >= 0 && y < h && copy[idx(x, y)] !== null
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (copy[idx(x, y)] !== null) continue
        if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) buf[idx(x, y)] = c
      }
    }
  }

  const shadowUnderlay = (pts: Pt[], color: string, density = 0.55) => {
    let minX = w
    let maxX = 0
    let minY = h
    let maxY = 0
    for (const [x, y] of pts) {
      minX = Math.min(minX, Math.floor(x))
      maxX = Math.max(maxX, Math.ceil(x))
      minY = Math.min(minY, Math.floor(y))
      maxY = Math.max(maxY, Math.ceil(y))
    }
    for (let y = Math.max(0, minY); y <= Math.min(h - 1, maxY); y++) {
      for (let x = Math.max(0, minX); x <= Math.min(w - 1, maxX); x++) {
        if (get(x, y) !== null) continue
        let inside = false
        const px = x + 0.5
        const py = y + 0.5
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i]
          const [xj, yj] = pts[j]
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
        }
        if (inside && bayer(x, y) < density) set(x, y, color)
      }
    }
  }

  const shadowBand = (pts: Pt[], color: string, amt = 0.24) => {
    const [r2, g2, b2] = hexRgb(color)
    let minX = w
    let maxX = 0
    let minY = h
    let maxY = 0
    for (const [x, y] of pts) {
      minX = Math.min(minX, Math.floor(x))
      maxX = Math.max(maxX, Math.ceil(x))
      minY = Math.min(minY, Math.floor(y))
      maxY = Math.max(maxY, Math.ceil(y))
    }
    for (let y = Math.max(0, minY); y <= Math.min(h - 1, maxY); y++) {
      for (let x = Math.max(0, minX); x <= Math.min(w - 1, maxX); x++) {
        const b = get(x, y)
        if (!b) continue
        let inside = false
        const px = x + 0.5
        const py = y + 0.5
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i]
          const [xj, yj] = pts[j]
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
        }
        if (inside && amt > bayer(x, y) * 0.75) {
          const [r1, g1, b1] = hexRgb(b)
          set(x, y, rgbHex(r1 + (r2 - r1) * amt, g1 + (g2 - g1) * amt, b1 + (b2 - b1) * amt))
        }
      }
    }
  }

  const blendOver = (x: number, y: number, hex: string, amt: number) => {
    const b = get(x, y)
    if (!b) return
    const [r1, g1, b1] = hexRgb(b)
    const [r2, g2, b2] = hexRgb(hex)
    set(x, y, rgbHex(r1 + (r2 - r1) * amt, g1 + (g2 - g1) * amt, b1 + (b2 - b1) * amt))
  }

  const ditherGlow = (cx: number, cy: number, radius: number, inner: string, outer: string, airDensity = 0.36) => {
    for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y++) {
      for (let x = Math.floor(cx - radius); x <= Math.ceil(cx + radius); x++) {
        if (x < 0 || x >= w || y < 0 || y >= h) continue
        const d = Math.hypot(x - cx, y - cy)
        if (d > radius) continue
        const f = 1 - d / radius
        const step = f > 0.62 ? 0.45 : f > 0.34 ? 0.24 : 0.12
        if (get(x, y) !== null) {
          if (f > bayer(x, y) * 1.15) blendOver(x, y, f > 0.5 ? inner : outer, step)
        } else if (f * airDensity > bayer(x, y)) {
          set(x, y, f > 0.55 ? inner : outer)
        }
      }
    }
  }

  const ditherBeam = (topL: number, topR: number, botL: number, botR: number, colorHex: string, airHex: string | null = null) => {
    for (let y = 0; y < h; y++) {
      const ty = y / Math.max(1, h - 1)
      const xL = topL + (botL - topL) * ty
      const xR = topR + (botR - topR) * ty
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        if (x < 0 || x >= w) continue
        const mid = (xL + xR) * 0.5
        const f = Math.max(0, 1 - Math.abs(x - mid) / Math.max(1, (xR - xL) * 0.52)) * (1 - ty * 0.42)
        if (get(x, y) !== null) {
          if (f > bayer(x, y) * 0.95) blendOver(x, y, colorHex, f > 0.45 ? 0.26 : 0.13)
        } else if (airHex && f * 0.18 > bayer(x, y)) {
          set(x, y, airHex)
        }
      }
    }
  }

  const stamp1to1 = (spr: PxSprite, dx: number, dy: number) => {
    for (let y = 0; y < spr.h; y++) {
      const row = y * spr.w
      for (let x = 0; x < spr.w; x++) {
        const c = spr.buf[row + x]
        if (c) set(dx + x, dy + y, c)
      }
    }
  }

  const makeIso = (ox: number, oy: number): IsoProjector => (u, v, z = 0) => [
    ox + 2 * (u - v),
    oy + (u + v) - z,
  ]

  const capture = (): PxSprite => ({ w, h, buf: buf.slice() })

  const blitTo = (ctx: CanvasRenderingContext2D, alpha = 1, smooth = false) => {
    ctx.imageSmoothingEnabled = smooth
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
  }

  return {
    w,
    h,
    buf,
    idx,
    set,
    get,
    line,
    polyRamp,
    strokePoly,
    isoBoxD,
    discD,
    ring,
    rect,
    autoOutline,
    shadowUnderlay,
    shadowBand,
    ditherGlow,
    ditherBeam,
    stamp1to1,
    makeIso,
    capture,
    blitTo,
  }
}

/** Exact isometric painter's order via Kahn's topological sort over overlapping X spans. */
export function topoSortBoxes<T extends SortBox>(
  list: T[],
  toScreen: (gx: number, gy: number, z?: number) => Pt,
): T[] {
  const n = list.length
  const before: number[][] = Array.from({ length: n }, () => [])
  const indeg = new Array<number>(n).fill(0)
  const span = (b: SortBox): [number, number] => [
    toScreen(b.gx, b.gy + b.d)[0],
    toScreen(b.gx + b.w, b.gy)[0],
  ]

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = list[i]
      const b = list[j]
      const [ax0, ax1] = span(a)
      const [bx0, bx1] = span(b)
      if (ax1 <= bx0 + 0.5 || bx1 <= ax0 + 0.5) continue
      const tol = a.kind !== b.kind ? 0.13 : 0.05
      const aBX = a.gx + a.w <= b.gx + tol
      const bBX = b.gx + b.w <= a.gx + tol
      const aBY = a.gy + a.d <= b.gy + tol
      const bBY = b.gy + b.d <= a.gy + tol
      if ((aBX && !bBY) || (aBY && !bBX)) {
        before[i].push(j)
        indeg[j]++
      } else if ((bBX && !aBY) || (bBY && !aBX)) {
        before[j].push(i)
        indeg[i]++
      }
    }
  }

  const out: T[] = []
  const used = new Array<boolean>(n).fill(false)
  const depthKey = (it: SortBox) => it.gx + it.w * 0.5 + it.gy + it.d * 0.5
  for (let step = 0; step < n; step++) {
    let pick = -1
    let best = Number.POSITIVE_INFINITY
    for (let i = 0; i < n; i++) {
      if (!used[i] && indeg[i] === 0 && depthKey(list[i]) < best) {
        best = depthKey(list[i])
        pick = i
      }
    }
    if (pick === -1) {
      for (let i = 0; i < n; i++) {
        if (!used[i] && depthKey(list[i]) < best) {
          best = depthKey(list[i])
          pick = i
        }
      }
    }
    used[pick] = true
    out.push(list[pick])
    for (const nxt of before[pick]) indeg[nxt]--
  }
  return out
}
