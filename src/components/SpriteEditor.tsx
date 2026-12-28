import { useEffect, useMemo, useRef, useState } from 'react'
import { buildShops, productIndex, type Product } from '../game/catalog'
import { INK_D, INK_IN, createPxCore, hexRgb, type Mood, type PaletteName, type PxSprite } from '../game/pixel/core'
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
  'vase',
  'scent',
  'chair',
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

function drawSpriteToCanvas(cv: HTMLCanvasElement, spr: PxSprite) {
  if (cv.width !== spr.w || cv.height !== spr.h) {
    cv.width = spr.w
    cv.height = spr.h
  }
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, spr.w, spr.h)
  if (typeof ImageData === 'undefined') return
  const img = new ImageData(spr.w, spr.h)
  const d = img.data
  for (let i = 0; i < spr.w * spr.h; i++) {
    const c = spr.buf[i]
    if (!c) continue
    const [r, g, b] = hexRgb(c)
    const o = i * 4
    d[o] = r
    d[o + 1] = g
    d[o + 2] = b
    d[o + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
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

  const [sprite, setSprite] = useState<PxSprite>(() =>
    generateSprite(ALL_PRESETS[0], { mood: 'day', palette: 'teal', facing: 'px', itemColor: '#299ead', shirtColor: '#ff6b4a', hairColor: '#3d2224', sampleProducts }),
  )
  const [undoStack, setUndoStack] = useState<PxSprite[]>([])
  const [redoStack, setRedoStack] = useState<PxSprite[]>([])
  const [lineStart, setLineStart] = useState<[number, number] | null>(null)
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null)

  const paintingRef = useRef(false)
  const mainCvRef = useRef<HTMLCanvasElement>(null)
  const previewCvRef = useRef<HTMLCanvasElement>(null)
  const preview2xCvRef = useRef<HTMLCanvasElement>(null)

  const flash = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg(prev => (prev === msg ? '' : prev)), 2200)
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
    setSprite(fresh)
    setUndoStack([])
    setRedoStack([])
    setLineStart(null)
    // Pick a comfortable default zoom based on sprite size
    setZoom(fresh.w > 90 ? 5 : fresh.w > 55 ? 7 : 10)
  }

  const pushHistory = (prev: PxSprite) => {
    setUndoStack(s => [...s.slice(-39), prev])
    setRedoStack([])
  }

  const spriteColors = useMemo(() => {
    const seen = new Set<string>()
    for (const c of sprite.buf) if (c) seen.add(c.toLowerCase())
    return [...seen].slice(0, 48)
  }, [sprite])

  useEffect(() => {
    if (mainCvRef.current) drawSpriteToCanvas(mainCvRef.current, sprite)
    if (previewCvRef.current) drawSpriteToCanvas(previewCvRef.current, sprite)
    if (preview2xCvRef.current) drawSpriteToCanvas(preview2xCvRef.current, sprite)
  }, [sprite])

  // Keyboard shortcuts (B/E/I/G/L tools + Ctrl+Z / Ctrl+Y undo/redo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          setRedoStack(r => {
            if (!r.length) return r
            const next = r[r.length - 1]
            setUndoStack(u => [...u, sprite])
            setSprite(next)
            return r.slice(0, -1)
          })
        } else {
          setUndoStack(u => {
            if (!u.length) return u
            const prev = u[u.length - 1]
            setRedoStack(r => [...r, sprite])
            setSprite(prev)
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
  }, [sprite])

  const cellFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * sprite.w)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * sprite.h)
    if (x < 0 || y < 0 || x >= sprite.w || y >= sprite.h) return null
    return [x, y]
  }

  const paintCell = (x: number, y: number, val: string | null) => {
    setSprite(prev => {
      const next = prev.buf.slice()
      next[y * prev.w + x] = val
      if (mirrorX) {
        const mx = prev.w - 1 - x
        next[y * prev.w + mx] = val
      }
      return { ...prev, buf: next }
    })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = cellFromEvent(e)
    if (!cell) return
    const [x, y] = cell
    if (e.altKey || tool === 'picker') {
      const picked = sprite.buf[y * sprite.w + x]
      if (picked) {
        setColor(picked)
        flash(`Picked ${picked}`)
      }
      return
    }
    if (tool === 'fill') {
      pushHistory(sprite)
      setSprite(prev => ({ ...prev, buf: floodFill(prev.buf, prev.w, prev.h, x, y, color) }))
      return
    }
    if (tool === 'line') {
      if (!lineStart) {
        setLineStart([x, y])
        return
      }
      pushHistory(sprite)
      const pts = bresenhamLine(lineStart[0], lineStart[1], x, y)
      setSprite(prev => {
        const next = prev.buf.slice()
        for (const [lx, ly] of pts) {
          if (lx >= 0 && ly >= 0 && lx < prev.w && ly < prev.h) {
            next[ly * prev.w + lx] = color
            if (mirrorX) next[ly * prev.w + (prev.w - 1 - lx)] = color
          }
        }
        return { ...prev, buf: next }
      })
      setLineStart(null)
      return
    }
    pushHistory(sprite)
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

  const nudge = (dx: number, dy: number) => {
    pushHistory(sprite)
    setSprite(prev => {
      const buf = new Array<string | null>(prev.w * prev.h).fill(null)
      for (let y = 0; y < prev.h; y++) {
        for (let x = 0; x < prev.w; x++) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && ny >= 0 && nx < prev.w && ny < prev.h) {
            buf[ny * prev.w + nx] = prev.buf[y * prev.w + x]
          }
        }
      }
      return { ...prev, buf }
    })
  }

  const flipH = () => {
    pushHistory(sprite)
    setSprite(prev => {
      const buf = new Array<string | null>(prev.w * prev.h).fill(null)
      for (let y = 0; y < prev.h; y++) {
        for (let x = 0; x < prev.w; x++) {
          buf[y * prev.w + (prev.w - 1 - x)] = prev.buf[y * prev.w + x]
        }
      }
      return { ...prev, buf }
    })
  }

  const serializeJson = () => {
    const pal: string[] = []
    const pIdx = new Map<string, number>()
    const pixels: [number, number, number][] = []
    for (let y = 0; y < sprite.h; y++) {
      for (let x = 0; x < sprite.w; x++) {
        const c = sprite.buf[y * sprite.w + x]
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
    return JSON.stringify({ name: preset.id, w: sprite.w, h: sprite.h, palette: pal, pixels }, null, 2)
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializeJson())
      flash(`Copied ${preset.id} JSON!`)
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
        const parsed = JSON.parse(raw) as { w: number; h: number; palette: string[]; pixels: [number, number, number][] }
        if (!parsed.w || !parsed.h || !Array.isArray(parsed.palette) || !Array.isArray(parsed.pixels)) {
          flash('Invalid sprite JSON')
          return
        }
        const buf = new Array<string | null>(parsed.w * parsed.h).fill(null)
        for (const [x, y, pi] of parsed.pixels) {
          const hex = parsed.palette[pi]
          if (hex && x >= 0 && y >= 0 && x < parsed.w && y < parsed.h) buf[y * parsed.w + x] = hex
        }
        pushHistory(sprite)
        setSprite({ w: parsed.w, h: parsed.h, buf })
        flash('Imported sprite JSON!')
      } catch {
        flash('Invalid JSON file')
      }
    })
  }

  const undo = () => {
    if (!undoStack.length) return
    const prev = undoStack[undoStack.length - 1]
    setRedoStack(r => [...r, sprite])
    setUndoStack(u => u.slice(0, -1))
    setSprite(prev)
  }

  const redo = () => {
    if (!redoStack.length) return
    const next = redoStack[redoStack.length - 1]
    setUndoStack(u => [...u, sprite])
    setRedoStack(r => r.slice(0, -1))
    setSprite(next)
  }

  const canvasW = sprite.w * zoom
  const canvasH = sprite.h * zoom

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
        <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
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
                  width={sprite.w}
                  height={sprite.h}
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
                {sprite.w}×{sprite.h} px{hoverCell ? ` · (${hoverCell[0]}, ${hoverCell[1]})` : ''} · Alt+click to eyedrop
              </span>
              <label className="flex items-center gap-2 font-semibold">
                Zoom {zoom}×
                <input type="range" min={3} max={18} step={1} value={zoom} onChange={e => setZoom(Number(e.target.value))} className="w-28 accent-[#ff6b4a]" />
              </label>
            </div>
          </div>

          <aside className="space-y-3">
            {/* Live preview */}
            <section className="px-box space-y-2 p-3">
              <h2 className="font-display text-sm font-bold">Live Preview</h2>
              <div className="flex items-end justify-around gap-3 border border-[var(--px-ink)]/20 bg-[#2a2433] p-3">
                <div className="text-center">
                  <canvas ref={previewCvRef} width={sprite.w} height={sprite.h} className="px-canvas mx-auto block" />
                  <span className="mt-1 block font-mono text-[10px] text-white/75">1×</span>
                </div>
                <div className="text-center">
                  <canvas
                    ref={preview2xCvRef}
                    width={sprite.w}
                    height={sprite.h}
                    className="px-canvas mx-auto block"
                    style={{ width: sprite.w * 2, height: sprite.h * 2 }}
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
              <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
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
              <h2 className="font-display text-sm font-bold">Transform &amp; Outline</h2>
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
                    pushHistory(sprite)
                    setSprite(prev => ({ ...prev, buf: autoOutlineBuf(prev.buf, prev.w, prev.h, INK_D) }))
                    flash('Added Style B outline')
                  }}
                  className="px-btn py-1.5 font-semibold"
                >
                  □ Auto Outline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pushHistory(sprite)
                    setSprite(prev => ({ ...prev, buf: new Array<string | null>(prev.w * prev.h).fill(null) }))
                  }}
                  className="px-btn col-span-2 py-1.5 font-semibold text-coral"
                >
                  Clear Canvas
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
