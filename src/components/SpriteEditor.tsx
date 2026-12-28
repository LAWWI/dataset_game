import { useEffect, useMemo, useRef, useState } from 'react'
import { buildShops, productIndex, type Product } from '../game/catalog'
import { INK_D, INK_IN, createPxCore, hexRgb, rgbHex, type Mood, type PaletteName, type PxSprite } from '../game/pixel/core'
import { drawFixtureToPx } from '../game/pixel/fixtures'
import { buildItemSprite, itemArchetype, type ItemArchetype } from '../game/pixel/itemSprites'
import { getPalette, roomPal } from '../game/pixel/palettes'
import { FIXTURE_DEFS, defaultFixtures, type Facing, type FixtureDefKey, type GridItem } from '../game/pixel/plans'
import { buildPlayerSprite, buildSprite, type SpriteKey } from '../game/pixel/sprites'

type Tool = 'brush' | 'eraser' | 'picker' | 'fill' | 'line'
type SourceKind = 'room_sprite' | 'player' | 'item' | 'fixture'

interface SpritePreset {
  id: string
  group: SourceKind
  label: string
  spriteKey?: SpriteKey
  archetype?: ItemArchetype
  fixtureKey?: FixtureDefKey
}

interface SpriteLayer {
  id: string
  name: string
  visible: boolean
  opacity: number
  buf: (string | null)[]
}

interface EditorDoc {
  w: number
  h: number
  layers: SpriteLayer[]
  activeId: string
}

const ROOM_SPRITES: SpritePreset[] = (['sofa', 'shelf', 'tv', 'speakers', 'avatar'] as SpriteKey[]).map(k => ({
  id: `spr_${k}`,
  group: 'room_sprite',
  label: k,
  spriteKey: k,
}))

const PLAYER_PRESETS: SpritePreset[] = [{ id: 'player_avatar', group: 'player', label: 'Player Avatar' }]

const ITEM_ARCHETYPES: ItemArchetype[] = [
  'spk_portable',
  'spk_desktop',
  'spk_theater',
  'plant_small',
  'plant_tall',
  'lamp_table',
  'lamp_floor',
  'lights',
  'clock',
  'clock_table',
  'vase',
  'scent',
  'chair',
  'rug',
  'art_small',
  'art_medium',
  'art_large',
]
const ITEM_PRESETS: SpritePreset[] = ITEM_ARCHETYPES.map(a => ({
  id: `item_${a}`,
  group: 'item',
  label: a,
  archetype: a,
}))

const FIXTURE_KEYS = Object.keys(FIXTURE_DEFS) as FixtureDefKey[]
const FIXTURE_PRESETS: SpritePreset[] = FIXTURE_KEYS.map(k => ({
  id: `fx_${k}`,
  group: 'fixture',
  label: k,
  fixtureKey: k,
}))

const ALL_PRESETS: SpritePreset[] = [...ROOM_SPRITES, ...PLAYER_PRESETS, ...ITEM_PRESETS, ...FIXTURE_PRESETS]
const QUICK_INKS = [INK_D, INK_IN, '#fff8eb', '#ffc845', '#ff6b4a', '#299ead', '#58bd78', '#8c624a']

let layerSeq = 1
const nextLayerId = () => `layer_${layerSeq++}_${Date.now().toString(36)}`

function cropSprite(src: PxSprite, pad = 3): PxSprite {
  let minX = src.w
  let minY = src.h
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      if (src.buf[y * src.w + x]) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < minX || maxY < minY) return src
  const x0 = Math.max(0, minX - pad)
  const y0 = Math.max(0, minY - pad)
  const x1 = Math.min(src.w - 1, maxX + pad)
  const y1 = Math.min(src.h - 1, maxY + pad)
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const buf = new Array<string | null>(w * h).fill(null)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      buf[y * w + x] = src.buf[(y0 + y) * src.w + (x0 + x)]
    }
  }
  return { w, h, buf }
}

function generateSprite(
  preset: SpritePreset,
  opts: {
    mood: Mood
    palette: PaletteName
    facing: Facing
    itemColor: string
    shirtColor: string
    hairColor: string
    sampleProducts: Partial<Record<ItemArchetype, Product>>
  },
): PxSprite {
  if (preset.group === 'room_sprite' && preset.spriteKey) {
    return buildSprite(preset.spriteKey, opts.palette, opts.mood)
  }
  if (preset.group === 'player') {
    return buildPlayerSprite(opts.shirtColor, opts.hairColor, opts.mood)
  }
  if (preset.group === 'item' && preset.archetype) {
    const prod = opts.sampleProducts[preset.archetype]
    if (prod) return buildItemSprite(prod, opts.mood, opts.itemColor)
    return createPxCore(40, 40).capture()
  }
  if (preset.group === 'fixture' && preset.fixtureKey) {
    const def = FIXTURE_DEFS[preset.fixtureKey]
    const match =
      defaultFixtures('house').find(f => f.def === preset.fixtureKey) ??
      defaultFixtures('apartment').find(f => f.def === preset.fixtureKey)
    const it: GridItem = {
      id: `ed_${preset.fixtureKey}`,
      def: preset.fixtureKey,
      gx: 6,
      gy: 6,
      w: match?.w ?? def.w,
      d: match?.d ?? def.d,
      facing: opts.facing,
      variant: match?.variant,
    }
    const px = createPxCore(320, 260)
    const I = (gx: number, gy: number, z = 0): [number, number] => [160 + (gx - gy - (it.gx - it.gy)) * 24, 150 + (gx + gy - (it.gx + it.gy)) * 12 - z]
    const pal = getPalette(opts.palette, opts.mood)
    const rp = roomPal(opts.mood, 'japandi', opts.palette)
    const cache = {
      sofa: buildSprite('sofa', opts.palette, opts.mood),
      shelf: buildSprite('shelf', opts.palette, opts.mood),
      tv: buildSprite('tv', opts.palette, opts.mood),
      speakers: buildSprite('speakers', opts.palette, opts.mood),
      avatar: buildSprite('avatar', opts.palette, opts.mood),
    }
    drawFixtureToPx(px, I, it, pal, rp, opts.mood, cache)
    return cropSprite(px.capture(), 4)
  }
  return createPxCore(32, 32).capture()
}

function makeDocFromSprite(spr: PxSprite): EditorDoc {
  const baseId = nextLayerId()
  const topId = nextLayerId()
  return {
    w: spr.w,
    h: spr.h,
    layers: [
      { id: baseId, name: 'Base', visible: true, opacity: 1, buf: spr.buf.slice() },
      { id: topId, name: 'Details', visible: true, opacity: 1, buf: new Array<string | null>(spr.w * spr.h).fill(null) },
    ],
    activeId: baseId,
  }
}

function compositeRgba(doc: EditorDoc): Uint8ClampedArray {
  const len = doc.w * doc.h
  const out = new Uint8ClampedArray(len * 4)
  for (const layer of doc.layers) {
    if (!layer.visible || layer.opacity <= 0.001) continue
    const sa = Math.max(0, Math.min(1, layer.opacity))
    for (let i = 0; i < len; i++) {
      const c = layer.buf[i]
      if (!c) continue
      const [sr, sg, sb] = hexRgb(c)
      const o = i * 4
      const da = out[o + 3] / 255
      const outA = sa + da * (1 - sa)
      if (outA <= 0) continue
      out[o] = Math.round((sr * sa + out[o] * da * (1 - sa)) / outA)
      out[o + 1] = Math.round((sg * sa + out[o + 1] * da * (1 - sa)) / outA)
      out[o + 2] = Math.round((sb * sa + out[o + 2] * da * (1 - sa)) / outA)
      out[o + 3] = Math.round(outA * 255)
    }
  }
  return out
}

function compositeHexAt(doc: EditorDoc, x: number, y: number): string | null {
  const i = y * doc.w + x
  for (let li = doc.layers.length - 1; li >= 0; li--) {
    const l = doc.layers[li]
    if (!l.visible || l.opacity <= 0.01) continue
    if (l.buf[i]) return l.buf[i]
  }
  return null
}

function mergeTwoBuffers(bottom: SpriteLayer, top: SpriteLayer): (string | null)[] {
  const len = bottom.buf.length
  const out = bottom.buf.slice()
  const sa = top.visible ? Math.max(0, Math.min(1, top.opacity)) : 0
  if (sa <= 0.001) return out
  for (let i = 0; i < len; i++) {
    const tc = top.buf[i]
    if (!tc) continue
    const bc = out[i]
    if (!bc || sa >= 0.999) {
      out[i] = tc
      continue
    }
    const [r1, g1, b1] = hexRgb(bc)
    const [r2, g2, b2] = hexRgb(tc)
    out[i] = rgbHex(r1 + (r2 - r1) * sa, g1 + (g2 - g1) * sa, b1 + (b2 - b1) * sa)
  }
  return out
}

function floodFill(buf: (string | null)[], w: number, h: number, sx: number, sy: number, nextColor: string | null) {
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return buf
  const target = buf[sy * w + sx]
  if (target === nextColor) return buf
  const out = buf.slice()
  const stack: [number, number][] = [[sx, sy]]
  while (stack.length > 0) {
    const [x, y] = stack.pop()!
    if (x < 0 || y < 0 || x >= w || y >= h) continue
    const idx = y * w + x
    if (out[idx] !== target) continue
    out[idx] = nextColor
    stack.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1])
  }
  return out
}

function bresenhamLine(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const pts: [number, number][] = []
  const dx = Math.abs(x1 - x0)
  const dy = Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  let err = dx - dy
  let cx = x0
  let cy = y0
  while (true) {
    pts.push([cx, cy])
    if (cx === x1 && cy === y1) break
    const e2 = err * 2
    if (e2 > -dy) {
      err -= dy
      cx += sx
    }
    if (e2 < dx) {
      err += dx
      cy += sy
    }
  }
  return pts
}

function autoOutlineBuf(buf: (string | null)[], w: number, h: number, ink: string): (string | null)[] {
  const out = buf.slice()
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[y * w + x] !== null) continue
      const hasNeighbor =
        (x > 0 && buf[y * w + x - 1] !== null) ||
        (x < w - 1 && buf[y * w + x + 1] !== null) ||
        (y > 0 && buf[(y - 1) * w + x] !== null) ||
        (y < h - 1 && buf[(y + 1) * w + x] !== null)
      if (hasNeighbor) out[y * w + x] = ink
    }
  }
  return out
}

function drawCompositeToCanvas(cv: HTMLCanvasElement, w: number, h: number, rgba: Uint8ClampedArray) {
  if (cv.width !== w || cv.height !== h) {
    cv.width = w
    cv.height = h
  }
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, w, h)
  if (typeof ImageData === 'undefined') return
  const img = new ImageData(w, h)
  img.data.set(rgba)
  ctx.putImageData(img, 0, 0)
}

function encodeSparsePixels(buf: (string | null)[], w: number, h: number, pal: string[], pIdx: Map<string, number>) {
  const pixels: [number, number, number][] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = buf[y * w + x]
      if (!c) continue
      const norm = c.toLowerCase()
      let i = pIdx.get(norm)
      if (i === undefined) {
        i = pal.length
        pIdx.set(norm, i)
        pal.push(norm)
      }
      pixels.push([x, y, i])
    }
  }
  return pixels
}

export function SpriteEditor() {
  const sampleProducts = useMemo(() => {
    const idx = productIndex(buildShops())
    const out: Partial<Record<ItemArchetype, Product>> = {}
    for (const p of Object.values(idx)) {
      const arch = itemArchetype(p)
      if (!out[arch]) out[arch] = p
    }
    return out
  }, [])

  const [presetId, setPresetId] = useState<string>('spr_sofa')
  const [mood, setMood] = useState<Mood>('day')
  const [palette, setPalette] = useState<PaletteName>('teal')
  const [facing, setFacing] = useState<Facing>('px')
  const [itemColor, setItemColor] = useState<string>('#299ead')
  const [shirtColor, setShirtColor] = useState<string>('#ff6b4a')
  const [hairColor, setHairColor] = useState<string>('#3d2224')

  const [tool, setTool] = useState<Tool>('brush')
  const [color, setColor] = useState<string>('#ff6b4a')
  const [zoom, setZoom] = useState<number>(6)
  const [showGrid, setShowGrid] = useState<boolean>(true)
  const [mirrorX, setMirrorX] = useState<boolean>(false)
  const [statusMsg, setStatusMsg] = useState('')

  const preset = ALL_PRESETS.find(p => p.id === presetId) ?? ALL_PRESETS[0]

  const [doc, setDoc] = useState<EditorDoc>(() =>
    makeDocFromSprite(
      generateSprite(ALL_PRESETS[0], {
        mood: 'day',
        palette: 'teal',
        facing: 'px',
        itemColor: '#299ead',
        shirtColor: '#ff6b4a',
        hairColor: '#3d2224',
        sampleProducts,
      }),
    ),
  )
  const [undoStack, setUndoStack] = useState<EditorDoc[]>([])
  const [redoStack, setRedoStack] = useState<EditorDoc[]>([])
  const [lineStart, setLineStart] = useState<[number, number] | null>(null)
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null)

  const paintingRef = useRef(false)
  const mainCvRef = useRef<HTMLCanvasElement>(null)
  const previewCvRef = useRef<HTMLCanvasElement>(null)
  const preview2xCvRef = useRef<HTMLCanvasElement>(null)

  const activeLayerIdx = Math.max(
    0,
    doc.layers.findIndex(l => l.id === doc.activeId),
  )
  const activeLayer = doc.layers[activeLayerIdx] ?? doc.layers[0]

  const flash = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg(prev => (prev === msg ? '' : prev)), 2200)
  }

  const pushHistory = (prev: EditorDoc) => {
    setUndoStack(s => [...s.slice(-39), prev])
    setRedoStack([])
  }

  const mutateActiveLayer = (fn: (buf: (string | null)[], w: number, h: number) => (string | null)[]) => {
    setDoc(prev => ({
      ...prev,
      layers: prev.layers.map(l => (l.id === prev.activeId ? { ...l, buf: fn(l.buf, prev.w, prev.h) } : l)),
    }))
  }

  const reloadPreset = (
    nextPreset: SpritePreset,
    nextMood = mood,
    nextPal = palette,
    nextFacing = facing,
    nextItemCol = itemColor,
    nextShirt = shirtColor,
    nextHair = hairColor,
  ) => {
    const fresh = generateSprite(nextPreset, {
      mood: nextMood,
      palette: nextPal,
      facing: nextFacing,
      itemColor: nextItemCol,
      shirtColor: nextShirt,
      hairColor: nextHair,
      sampleProducts,
    })
    setDoc(makeDocFromSprite(fresh))
    setUndoStack([])
    setRedoStack([])
    setLineStart(null)
    setZoom(fresh.w > 90 ? 5 : fresh.w > 55 ? 7 : 10)
  }

  const compositeBytes = useMemo(() => compositeRgba(doc), [doc])

  const spriteColors = useMemo(() => {
    const seen = new Set<string>()
    for (const l of doc.layers) {
      if (!l.visible) continue
      for (const c of l.buf) if (c) seen.add(c.toLowerCase())
    }
    return [...seen].slice(0, 48)
  }, [doc])

  useEffect(() => {
    if (mainCvRef.current) drawCompositeToCanvas(mainCvRef.current, doc.w, doc.h, compositeBytes)
    if (previewCvRef.current) drawCompositeToCanvas(previewCvRef.current, doc.w, doc.h, compositeBytes)
    if (preview2xCvRef.current) drawCompositeToCanvas(preview2xCvRef.current, doc.w, doc.h, compositeBytes)
  }, [doc.w, doc.h, compositeBytes])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          setRedoStack(r => {
            if (!r.length) return r
            const next = r[r.length - 1]
            setUndoStack(u => [...u, doc])
            setDoc(next)
            return r.slice(0, -1)
          })
        } else {
          setUndoStack(u => {
            if (!u.length) return u
            const prev = u[u.length - 1]
            setRedoStack(r => [...r, doc])
            setDoc(prev)
            return u.slice(0, -1)
          })
        }
        return
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      const k = e.key.toLowerCase()
      if (k === 'b') setTool('brush')
      else if (k === 'e') setTool('eraser')
      else if (k === 'i') setTool('picker')
      else if (k === 'g') setTool('fill')
      else if (k === 'l') setTool('line')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc])

  const cellFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * doc.w)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * doc.h)
    if (x < 0 || y < 0 || x >= doc.w || y >= doc.h) return null
    return [x, y]
  }

  const paintCell = (x: number, y: number, val: string | null) => {
    mutateActiveLayer((buf, w) => {
      const next = buf.slice()
      next[y * w + x] = val
      if (mirrorX) next[y * w + (w - 1 - x)] = val
      return next
    })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = cellFromEvent(e)
    if (!cell) return
    const [x, y] = cell
    if (e.altKey || tool === 'picker') {
      const picked = compositeHexAt(doc, x, y)
      if (picked) {
        setColor(picked)
        flash(`Picked ${picked}`)
      }
      return
    }
    if (!activeLayer.visible) {
      flash(`Layer "${activeLayer.name}" is hidden`)
      return
    }
    if (tool === 'fill') {
      pushHistory(doc)
      mutateActiveLayer((buf, w, h) => floodFill(buf, w, h, x, y, color))
      return
    }
    if (tool === 'line') {
      if (!lineStart) {
        setLineStart([x, y])
        return
      }
      pushHistory(doc)
      const pts = bresenhamLine(lineStart[0], lineStart[1], x, y)
      mutateActiveLayer((buf, w, h) => {
        const next = buf.slice()
        for (const [lx, ly] of pts) {
          if (lx >= 0 && ly >= 0 && lx < w && ly < h) {
            next[ly * w + lx] = color
            if (mirrorX) next[ly * w + (w - 1 - lx)] = color
          }
        }
        return next
      })
      setLineStart(null)
      return
    }
    pushHistory(doc)
    paintingRef.current = true
    e.currentTarget.setPointerCapture?.(e.pointerId)
    paintCell(x, y, tool === 'eraser' ? null : color)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = cellFromEvent(e)
    setHoverCell(cell)
    if (!paintingRef.current || !cell) return
    if (tool === 'brush' || tool === 'eraser') {
      paintCell(cell[0], cell[1], tool === 'eraser' ? null : color)
    }
  }

  const onPointerUp = () => {
    paintingRef.current = false
  }

  // Layer actions
  const addLayer = () => {
    pushHistory(doc)
    const id = nextLayerId()
    const layer: SpriteLayer = {
      id,
      name: `Layer ${doc.layers.length + 1}`,
      visible: true,
      opacity: 1,
      buf: new Array<string | null>(doc.w * doc.h).fill(null),
    }
    setDoc(prev => {
      const idx = prev.layers.findIndex(l => l.id === prev.activeId)
      const insertAt = idx >= 0 ? idx + 1 : prev.layers.length
      return {
        ...prev,
        layers: [...prev.layers.slice(0, insertAt), layer, ...prev.layers.slice(insertAt)],
        activeId: id,
      }
    })
  }

  const duplicateLayer = (id: string) => {
    const src = doc.layers.find(l => l.id === id)
    if (!src) return
    pushHistory(doc)
    const copyId = nextLayerId()
    const copy: SpriteLayer = { ...src, id: copyId, name: `${src.name} Copy`, buf: src.buf.slice() }
    setDoc(prev => {
      const idx = prev.layers.findIndex(l => l.id === id)
      return {
        ...prev,
        layers: [...prev.layers.slice(0, idx + 1), copy, ...prev.layers.slice(idx + 1)],
        activeId: copyId,
      }
    })
  }

  const deleteLayer = (id: string) => {
    if (doc.layers.length <= 1) {
      flash('Keep at least 1 layer')
      return
    }
    pushHistory(doc)
    setDoc(prev => {
      const next = prev.layers.filter(l => l.id !== id)
      return {
        ...prev,
        layers: next,
        activeId: prev.activeId === id ? next[Math.max(0, activeLayerIdx - 1)].id : prev.activeId,
      }
    })
  }

  const moveLayer = (id: string, dir: 1 | -1) => {
    const idx = doc.layers.findIndex(l => l.id === id)
    const target = idx + dir
    if (idx < 0 || target < 0 || target >= doc.layers.length) return
    pushHistory(doc)
    setDoc(prev => {
      const next = prev.layers.slice()
      const [item] = next.splice(idx, 1)
      next.splice(target, 0, item)
      return { ...prev, layers: next }
    })
  }

  const mergeDown = (id: string) => {
    const idx = doc.layers.findIndex(l => l.id === id)
    if (idx <= 0) {
      flash('No layer below to merge into')
      return
    }
    pushHistory(doc)
    setDoc(prev => {
      const bot = prev.layers[idx - 1]
      const top = prev.layers[idx]
      const merged: SpriteLayer = { ...bot, buf: mergeTwoBuffers(bot, top) }
      const next = prev.layers.slice()
      next.splice(idx - 1, 2, merged)
      return { ...prev, layers: next, activeId: merged.id }
    })
    flash('Merged layer down')
  }

  const splitOutlineLayer = () => {
    pushHistory(doc)
    const inkSet = new Set([INK_D.toLowerCase(), INK_IN.toLowerCase()])
    const inkBuf = new Array<string | null>(doc.w * doc.h).fill(null)
    let count = 0
    const nextBuf = activeLayer.buf.map((c, i) => {
      if (c && inkSet.has(c.toLowerCase())) {
        inkBuf[i] = c
        count++
        return null
      }
      return c
    })
    if (count === 0) {
      flash('No outline ink pixels found on active layer')
      return
    }
    const outlineId = nextLayerId()
    setDoc(prev => {
      const idx = prev.layers.findIndex(l => l.id === prev.activeId)
      const updated = prev.layers.map(l => (l.id === prev.activeId ? { ...l, buf: nextBuf } : l))
      const outlineLayer: SpriteLayer = { id: outlineId, name: 'Outline', visible: true, opacity: 1, buf: inkBuf }
      return {
        ...prev,
        layers: [...updated.slice(0, idx + 1), outlineLayer, ...updated.slice(idx + 1)],
        activeId: outlineId,
      }
    })
    flash(`Split ${count} outline pixels to new layer`)
  }

  const nudge = (dx: number, dy: number) => {
    pushHistory(doc)
    mutateActiveLayer((buf, w, h) => {
      const out = new Array<string | null>(w * h).fill(null)
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && ny >= 0 && nx < w && ny < h) out[ny * w + nx] = buf[y * w + x]
        }
      }
      return out
    })
  }

  const flipH = () => {
    pushHistory(doc)
    mutateActiveLayer((buf, w, h) => {
      const out = new Array<string | null>(w * h).fill(null)
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          out[y * w + (w - 1 - x)] = buf[y * w + x]
        }
      }
      return out
    })
  }

  const serializeJson = () => {
    const pal: string[] = []
    const pIdx = new Map<string, number>()
    const layers = doc.layers.map(l => ({
      name: l.name,
      visible: l.visible,
      opacity: l.opacity,
      pixels: encodeSparsePixels(l.buf, doc.w, doc.h, pal, pIdx),
    }))
    return JSON.stringify({ name: preset.id, w: doc.w, h: doc.h, palette: pal, layers }, null, 2)
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializeJson())
      flash(`Copied ${preset.id} layered JSON!`)
    } catch {
      flash('Clipboard blocked — use Download JSON')
    }
  }

  const downloadJson = () => {
    const blob = new Blob([serializeJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sprite-${preset.id}.json`
    a.click()
    URL.revokeObjectURL(url)
    flash(`Downloaded sprite-${preset.id}.json`)
  }

  const exportPng = () => {
    const cv = previewCvRef.current
    if (!cv) return
    const url = cv.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `sprite-${preset.id}.png`
    a.click()
    flash(`Exported sprite-${preset.id}.png`)
  }

  const importJson = (file: File | undefined) => {
    if (!file) return
    file.text().then(raw => {
      try {
        const parsed = JSON.parse(raw) as {
          w: number
          h: number
          palette: string[]
          pixels?: [number, number, number][]
          layers?: { name: string; visible?: boolean; opacity?: number; pixels: [number, number, number][] }[]
        }
        if (!parsed.w || !parsed.h || !Array.isArray(parsed.palette)) {
          flash('Invalid sprite JSON')
          return
        }
        const decode = (pix: [number, number, number][]) => {
          const buf = new Array<string | null>(parsed.w * parsed.h).fill(null)
          for (const [x, y, pi] of pix) {
            const hex = parsed.palette[pi]
            if (hex && x >= 0 && y >= 0 && x < parsed.w && y < parsed.h) buf[y * parsed.w + x] = hex
          }
          return buf
        }
        pushHistory(doc)
        if (Array.isArray(parsed.layers) && parsed.layers.length > 0) {
          const layers: SpriteLayer[] = parsed.layers.map((l, idx) => ({
            id: nextLayerId(),
            name: l.name || `Layer ${idx + 1}`,
            visible: l.visible !== false,
            opacity: typeof l.opacity === 'number' ? l.opacity : 1,
            buf: decode(l.pixels ?? []),
          }))
          setDoc({ w: parsed.w, h: parsed.h, layers, activeId: layers[0].id })
        } else if (Array.isArray(parsed.pixels)) {
          const id = nextLayerId()
          setDoc({ w: parsed.w, h: parsed.h, layers: [{ id, name: 'Imported', visible: true, opacity: 1, buf: decode(parsed.pixels) }], activeId: id })
        }
        flash('Imported sprite JSON!')
      } catch {
        flash('Invalid JSON file')
      }
    })
  }

  const undo = () => {
    if (!undoStack.length) return
    const prev = undoStack[undoStack.length - 1]
    setRedoStack(r => [...r, doc])
    setUndoStack(u => u.slice(0, -1))
    setDoc(prev)
  }

  const redo = () => {
    if (!redoStack.length) return
    const next = redoStack[redoStack.length - 1]
    setUndoStack(u => [...u, doc])
    setRedoStack(r => r.slice(0, -1))
    setDoc(next)
  }

  const canvasW = doc.w * zoom
  const canvasH = doc.h * zoom
  // Display top layer first in the Photoshop-style stack panel
  const stackTopFirst = [...doc.layers].reverse()

  return (
    <div className="min-h-screen p-3 sm:p-4" data-mood={mood} style={{ background: 'var(--px-bg)', color: 'var(--px-text)' }}>
      <div className="mx-auto max-w-[1440px] space-y-3">
        {/* Top bar */}
        <header className="px-box flex flex-wrap items-center justify-between gap-2 p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-lg font-bold">🎨 Sprite Editor</h1>
            <a href="#" className="px-btn px-2.5 py-1 text-xs font-semibold">
              ← กลับเกม
            </a>
            <a href="#lighting" className="px-btn px-2.5 py-1 text-xs font-semibold">
              💡 Lighting Editor
            </a>
            <a href="#spots" className="px-btn px-2.5 py-1 text-xs font-semibold">
              📍 Spot Editor
            </a>
            {statusMsg ? <span className="border border-[var(--px-ink)] bg-sun px-2 py-0.5 text-xs font-bold text-ink">{statusMsg}</span> : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button type="button" onClick={exportPng} className="px-btn px-2.5 py-1.5 font-semibold">
              Export PNG
            </button>
            <button type="button" onClick={copyJson} className="px-btn px-2.5 py-1.5 font-semibold">
              Copy JSON
            </button>
            <button type="button" onClick={downloadJson} className="px-btn px-2.5 py-1.5 font-semibold">
              Download JSON
            </button>
            <label className="px-btn cursor-pointer px-2.5 py-1.5 font-semibold">
              Import JSON
              <input type="file" accept="application/json,.json" className="hidden" onChange={e => importJson(e.target.files?.[0])} />
            </label>
          </div>
        </header>

        {/* Source & context controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="px-box flex items-center gap-2 px-2 py-1 font-semibold">
            Sprite
            <select
              value={presetId}
              onChange={e => {
                const next = ALL_PRESETS.find(p => p.id === e.target.value)
                if (!next) return
                setPresetId(next.id)
                reloadPreset(next)
              }}
              className="bg-transparent font-mono text-xs outline-none"
            >
              <optgroup label="Room Sprites">
                {ROOM_SPRITES.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Player Avatar">
                {PLAYER_PRESETS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Buyable Item Archetypes">
                {ITEM_PRESETS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="House & Apt Fixtures">
                {FIXTURE_PRESETS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div className="px-group">
            {(['day', 'golden', 'night'] as Mood[]).map(m => (
              <button
                key={m}
                type="button"
                data-active={mood === m ? 'true' : 'false'}
                onClick={() => {
                  setMood(m)
                  reloadPreset(preset, m)
                }}
                className="px-2 py-1.5 font-semibold"
              >
                {m === 'day' ? '☀️ Noon' : m === 'golden' ? '🌅 Dusk' : '🌙 Night'}
              </button>
            ))}
          </div>

          <div className="px-group">
            {(['teal', 'matcha', 'plum', 'pink', 'black'] as PaletteName[]).map(p => (
              <button
                key={p}
                type="button"
                data-active={palette === p ? 'true' : 'false'}
                onClick={() => {
                  setPalette(p)
                  reloadPreset(preset, mood, p)
                }}
                className="px-2 py-1.5 font-semibold"
              >
                {p}
              </button>
            ))}
          </div>

          {preset.group === 'fixture' ? (
            <div className="px-group">
              {(['px', 'nx', 'py', 'ny'] as Facing[]).map(f => (
                <button
                  key={f}
                  type="button"
                  data-active={facing === f ? 'true' : 'false'}
                  onClick={() => {
                    setFacing(f)
                    reloadPreset(preset, mood, palette, f)
                  }}
                  className="px-2 py-1.5 font-mono font-semibold"
                >
                  {f}
                </button>
              ))}
            </div>
          ) : null}

          {preset.group === 'item' ? (
            <label className="px-box flex items-center gap-1.5 px-2 py-1 font-semibold">
              Tint
              <input
                type="color"
                value={itemColor}
                onChange={e => {
                  setItemColor(e.target.value)
                  reloadPreset(preset, mood, palette, facing, e.target.value)
                }}
                className="h-5 w-7 cursor-pointer border border-[var(--px-ink)]"
              />
            </label>
          ) : null}

          {preset.group === 'player' ? (
            <div className="px-box flex items-center gap-2 px-2 py-1 font-semibold">
              <label className="flex items-center gap-1">
                Shirt
                <input
                  type="color"
                  value={shirtColor}
                  onChange={e => {
                    setShirtColor(e.target.value)
                    reloadPreset(preset, mood, palette, facing, itemColor, e.target.value, hairColor)
                  }}
                  className="h-5 w-6 cursor-pointer border border-[var(--px-ink)]"
                />
              </label>
              <label className="flex items-center gap-1">
                Hair
                <input
                  type="color"
                  value={hairColor}
                  onChange={e => {
                    setHairColor(e.target.value)
                    reloadPreset(preset, mood, palette, facing, itemColor, shirtColor, e.target.value)
                  }}
                  className="h-5 w-6 cursor-pointer border border-[var(--px-ink)]"
                />
              </label>
            </div>
          ) : null}

          <button type="button" onClick={() => reloadPreset(preset)} className="px-btn px-2.5 py-1.5 font-semibold">
            ↺ Reload
          </button>
        </div>

        {/* Workspace */}
        <div className="grid gap-3 lg:grid-cols-[1fr_340px]">
          <div className="space-y-2">
            {/* Toolbar */}
            <div className="px-box flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 text-xs">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    ['brush', '✎ Brush (B)'],
                    ['eraser', '⌫ Erase (E)'],
                    ['picker', '💧 Pick (I)'],
                    ['fill', '🪣 Fill (G)'],
                    ['line', '╱ Line (L)'],
                  ] as const
                ).map(([t, label]) => (
                  <button key={t} type="button" data-active={tool === t ? 'true' : 'false'} onClick={() => setTool(t)} className="px-btn px-2 py-1 font-semibold">
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={undo} disabled={!undoStack.length} className="px-btn px-2 py-1 font-semibold disabled:opacity-40">
                  ↶ Undo
                </button>
                <button type="button" onClick={redo} disabled={!redoStack.length} className="px-btn px-2 py-1 font-semibold disabled:opacity-40">
                  ↷ Redo
                </button>
                <button type="button" data-active={mirrorX ? 'true' : 'false'} onClick={() => setMirrorX(m => !m)} className="px-btn px-2 py-1 font-semibold">
                  ⇄ Mirror X
                </button>
                <button type="button" data-active={showGrid ? 'true' : 'false'} onClick={() => setShowGrid(g => !g)} className="px-btn px-2 py-1 font-semibold">
                  # Grid
                </button>
              </div>
            </div>

            {/* Canvas area */}
            <div className="px-box flex min-h-[420px] items-center justify-center overflow-auto bg-[#2a2433] p-4">
              <div
                className="relative shrink-0 border-2 border-[var(--px-ink)]"
                style={{
                  width: canvasW,
                  height: canvasH,
                  backgroundImage:
                    'linear-gradient(45deg, #d8d4de 25%, transparent 25%), linear-gradient(-45deg, #d8d4de 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d8d4de 75%), linear-gradient(-45deg, transparent 75%, #d8d4de 75%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                  backgroundColor: '#f2eff6',
                }}
              >
                <canvas
                  ref={mainCvRef}
                  width={doc.w}
                  height={doc.h}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerLeave={() => {
                    onPointerUp()
                    setHoverCell(null)
                  }}
                  className="px-canvas block h-full w-full cursor-crosshair touch-none"
                />
                {showGrid && zoom >= 4 ? (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(31,18,29,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(31,18,29,0.18) 1px, transparent 1px)',
                      backgroundSize: `${zoom}px ${zoom}px`,
                    }}
                  />
                ) : null}
                {lineStart ? (
                  <div
                    className="pointer-events-none absolute border border-[#ffe066] bg-[#ffe066]/40"
                    style={{ left: lineStart[0] * zoom, top: lineStart[1] * zoom, width: zoom, height: zoom }}
                  />
                ) : null}
              </div>
            </div>

            {/* Bottom info & zoom */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs opacity-80">
              <span className="font-mono">
                {doc.w}×{doc.h} px · Active: <strong>{activeLayer.name}</strong>
                {hoverCell ? ` · (${hoverCell[0]}, ${hoverCell[1]})` : ''} · Alt+click to eyedrop
              </span>
              <label className="flex items-center gap-2 font-semibold">
                Zoom {zoom}×
                <input type="range" min={3} max={18} step={1} value={zoom} onChange={e => setZoom(Number(e.target.value))} className="w-28 accent-[#ff6b4a]" />
              </label>
            </div>
          </div>

          <aside className="space-y-3">
            {/* Layers panel */}
            <section className="px-box space-y-2 p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h2 className="font-display text-sm font-bold">Layers ({doc.layers.length})</h2>
                <div className="flex gap-1">
                  <button type="button" onClick={addLayer} className="px-btn px-2 py-0.5 text-[11px] font-bold">
                    + Layer
                  </button>
                  <button type="button" onClick={splitOutlineLayer} className="px-btn px-2 py-0.5 text-[11px] font-semibold">
                    Split Ink
                  </button>
                </div>
              </div>

              <div className="max-h-48 space-y-1 overflow-y-auto">
                {stackTopFirst.map(layer => {
                  const realIdx = doc.layers.findIndex(l => l.id === layer.id)
                  const isActive = layer.id === doc.activeId
                  return (
                    <div
                      key={layer.id}
                      onClick={() => setDoc(prev => ({ ...prev, activeId: layer.id }))}
                      className={`flex cursor-pointer items-center gap-1 border border-[var(--px-ink)] px-1.5 py-1 text-xs ${
                        isActive ? 'bg-sun/80 font-bold text-ink' : 'bg-black/5'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                        onClick={e => {
                          e.stopPropagation()
                          setDoc(prev => ({
                            ...prev,
                            layers: prev.layers.map(l => (l.id === layer.id ? { ...l, visible: !l.visible } : l)),
                          }))
                        }}
                        className="px-1 text-xs"
                      >
                        {layer.visible ? '👁' : '◌'}
                      </button>
                      <input
                        type="text"
                        value={layer.name}
                        aria-label={`Layer name ${layer.name}`}
                        onClick={e => e.stopPropagation()}
                        onChange={e =>
                          setDoc(prev => ({
                            ...prev,
                            layers: prev.layers.map(l => (l.id === layer.id ? { ...l, name: e.target.value } : l)),
                          }))
                        }
                        className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                      />
                      <span className="font-mono text-[10px] opacity-70">{Math.round(layer.opacity * 100)}%</span>
                      <button
                        type="button"
                        aria-label={`Move ${layer.name} up`}
                        disabled={realIdx >= doc.layers.length - 1}
                        onClick={e => {
                          e.stopPropagation()
                          moveLayer(layer.id, 1)
                        }}
                        className="px-0.5 text-[11px] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${layer.name} down`}
                        disabled={realIdx <= 0}
                        onClick={e => {
                          e.stopPropagation()
                          moveLayer(layer.id, -1)
                        }}
                        className="px-0.5 text-[11px] disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Active layer opacity & actions */}
              <div className="space-y-1.5 border-t border-[var(--px-ink)]/20 pt-2 text-xs">
                <label className="flex items-center justify-between gap-2">
                  <span className="font-semibold opacity-80">Opacity</span>
                  <span className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={activeLayer.opacity}
                      onChange={e => {
                        const val = Number(e.target.value)
                        setDoc(prev => ({
                          ...prev,
                          layers: prev.layers.map(l => (l.id === prev.activeId ? { ...l, opacity: val } : l)),
                        }))
                      }}
                      className="w-28 accent-[#ff6b4a]"
                    />
                    <span className="w-10 text-right font-mono tabular-nums">{Math.round(activeLayer.opacity * 100)}%</span>
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-1">
                  <button type="button" onClick={() => duplicateLayer(activeLayer.id)} className="px-btn py-1 text-[11px] font-semibold">
                    Duplicate
                  </button>
                  <button
                    type="button"
                    disabled={activeLayerIdx <= 0}
                    onClick={() => mergeDown(activeLayer.id)}
                    className="px-btn py-1 text-[11px] font-semibold disabled:opacity-40"
                  >
                    Merge ↓
                  </button>
                  <button
                    type="button"
                    disabled={doc.layers.length <= 1}
                    onClick={() => deleteLayer(activeLayer.id)}
                    className="px-btn py-1 text-[11px] font-semibold text-coral disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </section>

            {/* Live preview */}
            <section className="px-box space-y-2 p-3">
              <h2 className="font-display text-sm font-bold">Live Preview</h2>
              <div className="flex items-end justify-around gap-3 border border-[var(--px-ink)]/20 bg-[#2a2433] p-3">
                <div className="text-center">
                  <canvas ref={previewCvRef} width={doc.w} height={doc.h} className="px-canvas mx-auto block" />
                  <span className="mt-1 block font-mono text-[10px] text-white/75">1×</span>
                </div>
                <div className="text-center">
                  <canvas
                    ref={preview2xCvRef}
                    width={doc.w}
                    height={doc.h}
                    className="px-canvas mx-auto block"
                    style={{ width: doc.w * 2, height: doc.h * 2 }}
                  />
                  <span className="mt-1 block font-mono text-[10px] text-white/75">2×</span>
                </div>
              </div>
            </section>

            {/* Color & palette */}
            <section className="px-box space-y-2 p-3">
              <h2 className="font-display text-sm font-bold">Color</h2>
              <div className="flex items-center gap-2">
                <input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-9 w-12 cursor-pointer border-2 border-[var(--px-ink)]" />
                <span className="font-mono text-xs font-bold">{color}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {QUICK_INKS.map(h => (
                  <button
                    key={h}
                    type="button"
                    aria-label={`Color ${h}`}
                    onClick={() => setColor(h)}
                    className={`size-5 border border-[var(--px-ink)] ${color.toLowerCase() === h.toLowerCase() ? 'ring-2 ring-[#ffc845]' : ''}`}
                    style={{ background: h }}
                  />
                ))}
              </div>
              <p className="pt-1 text-[11px] font-semibold opacity-75">Used in sprite ({spriteColors.length})</p>
              <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto">
                {spriteColors.map(h => (
                  <button
                    key={h}
                    type="button"
                    title={h}
                    aria-label={`Color ${h}`}
                    onClick={() => setColor(h)}
                    className={`size-5 border border-[var(--px-ink)] ${color.toLowerCase() === h.toLowerCase() ? 'ring-2 ring-[#ffc845]' : ''}`}
                    style={{ background: h }}
                  />
                ))}
              </div>
            </section>

            {/* Transform actions */}
            <section className="px-box space-y-2 p-3">
              <h2 className="font-display text-sm font-bold">Active Layer Transform</h2>
              <div className="grid grid-cols-4 gap-1 text-xs">
                <button type="button" onClick={() => nudge(-1, 0)} className="px-btn py-1 font-bold">
                  ←
                </button>
                <button type="button" onClick={() => nudge(0, -1)} className="px-btn py-1 font-bold">
                  ↑
                </button>
                <button type="button" onClick={() => nudge(0, 1)} className="px-btn py-1 font-bold">
                  ↓
                </button>
                <button type="button" onClick={() => nudge(1, 0)} className="px-btn py-1 font-bold">
                  →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button type="button" onClick={flipH} className="px-btn py-1.5 font-semibold">
                  ⇄ Flip H
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pushHistory(doc)
                    mutateActiveLayer((buf, w, h) => autoOutlineBuf(buf, w, h, INK_D))
                    flash('Added Style B outline')
                  }}
                  className="px-btn py-1.5 font-semibold"
                >
                  □ Auto Outline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pushHistory(doc)
                    mutateActiveLayer((_buf, w, h) => new Array<string | null>(w * h).fill(null))
                  }}
                  className="px-btn col-span-2 py-1.5 font-semibold text-coral"
                >
                  Clear Active Layer
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
