import { useEffect, useMemo, useRef, useState } from 'react'
import { SPOTS, buildShops, productIndex, type Category, type Product } from '../game/catalog'
import type { Mood, PaletteName, ThemeStyle } from '../game/pixel/core'
import {
  HOUSE_PLANS,
  SPOT_COORDS,
  TILE_H,
  TILE_W,
  WORLD_H,
  WORLD_W,
  tileToScreen,
  type HomeType,
  type SpotCoord,
} from '../game/pixel/plans'
import { Dollhouse } from './Dollhouse'

type CoordsMap = Record<HomeType, Record<string, SpotCoord>>

function cloneDefaultCoords(): CoordsMap {
  const copy = (m: Record<string, SpotCoord>) =>
    Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v }]))
  return {
    house: copy(SPOT_COORDS.house),
    apartment: copy(SPOT_COORDS.apartment),
  }
}

const ZONE_COLOR: Record<string, string> = {
  living: '#2ca6a4',
  bedroom: '#8c6bb1',
  outdoor: '#4ea854',
  patio: '#e07a3d',
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Inverse isometric projection from screen pixel coordinates back to tile (gx, gy) at elevation z. */
function screenToTile(
  plan: (typeof HOUSE_PLANS)[HomeType],
  sx: number,
  sy: number,
  z = 0,
): [number, number] {
  const dx = sx - plan.ox
  const dy = sy + z - plan.oy
  const gx = (dx / (TILE_W / 2) + dy / (TILE_H / 2)) / 2
  const gy = (dy / (TILE_H / 2) - dx / (TILE_W / 2)) / 2
  return [gx, gy]
}

function snapVal(v: number, step: number): number {
  if (step <= 0) return round2(v)
  return round2(Math.round(v / step) * step)
}

export function SpotEditor() {
  const shops = useMemo(() => buildShops(), [])
  const index = useMemo(() => productIndex(shops), [shops])

  const productsByCat = useMemo(() => {
    const map: Partial<Record<Category, Product[]>> = {}
    for (const p of Object.values(index)) {
      const list = map[p.cat] ?? []
      list.push(p)
      map[p.cat] = list
    }
    return map
  }, [index])

  const [homeType, setHomeType] = useState<HomeType>('house')
  const [mood, setMood] = useState<Mood>('day')
  const [theme] = useState<ThemeStyle>('japandi')
  const [palette] = useState<PaletteName>('teal')
  const [lightsOn, setLightsOn] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [showItems, setShowItems] = useState(true)
  const [roomFilter, setRoomFilter] = useState<string>('all')
  const [snap, setSnap] = useState<number>(0.1)

  const [coords, setCoords] = useState<CoordsMap>(cloneDefaultCoords)
  const [undoStack, setUndoStack] = useState<CoordsMap[]>([])
  const [selectedId, setSelectedId] = useState<string>('l_tv')
  const [samplePick, setSamplePick] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {}
    for (const s of SPOTS) {
      const first = shops[s.id]?.[s.cats[0]]?.[0]
      if (first) out[s.id] = first.id
    }
    return out
  })
  const [statusMsg, setStatusMsg] = useState('')

  // Viewport zoom (1× – 4×) & pan (%)
  const [zoom, setZoom] = useState(1.5)
  const [pan, setPan] = useState<[number, number]>([0, 0])
  const viewportRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<
    | { mode: 'spot'; spotId: string; z: number }
    | { mode: 'pan'; startX: number; startY: number; origPan: [number, number] }
    | null
  >(null)

  const flash = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg(prev => (prev === msg ? '' : prev)), 2200)
  }

  const plan = HOUSE_PLANS[homeType]
  const activeCoords = coords[homeType]
  const playableZones = useMemo(
    () => Object.entries(plan.rooms).filter(([, z]) => z.playable).map(([k]) => k),
    [plan],
  )

  const visibleSpots = useMemo(
    () =>
      SPOTS.filter(s => {
        const c = activeCoords[s.id]
        if (!c) return false
        if (roomFilter !== 'all' && (c.zone ?? s.room) !== roomFilter) return false
        return true
      }),
    [activeCoords, roomFilter],
  )

  const selectedSpot = activeCoords[selectedId] ? SPOTS.find(s => s.id === selectedId) ?? null : null
  const selectedCoord = selectedSpot ? activeCoords[selectedSpot.id] : null

  // Passive-safe wheel zoom inside viewport
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      setZoom(z => Math.min(4, Math.max(1, round2(z + (e.deltaY < 0 ? 0.15 : -0.15)))))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const pushUndo = (prev: CoordsMap) => {
    setUndoStack(s => [...s.slice(-24), prev])
  }

  const updateSpot = (spotId: string, patch: Partial<SpotCoord>, recordUndo = false) => {
    setCoords(prev => {
      const cur = prev[homeType][spotId]
      if (!cur) return prev
      if (recordUndo) pushUndo(prev)
      return {
        ...prev,
        [homeType]: {
          ...prev[homeType],
          [spotId]: { ...cur, ...patch },
        },
      }
    })
  }

  const undo = () => {
    if (!undoStack.length) return
    const prev = undoStack[undoStack.length - 1]
    setUndoStack(s => s.slice(0, -1))
    setCoords(prev)
    flash('Undid last change')
  }

  const resetSpot = (spotId: string) => {
    const def = SPOT_COORDS[homeType][spotId]
    if (!def) return
    updateSpot(spotId, { ...def }, true)
    flash(`Reset ${spotId}`)
  }

  const resetHome = () => {
    pushUndo(coords)
    setCoords(prev => ({
      ...prev,
      [homeType]: Object.fromEntries(Object.entries(SPOT_COORDS[homeType]).map(([k, v]) => [k, { ...v }])),
    }))
    flash(`Reset all ${homeType} spots`)
  }

  const clientToSvg = (clientX: number, clientY: number): [number, number] | null => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    return [((clientX - rect.left) / rect.width) * WORLD_W, ((clientY - rect.top) / rect.height) * WORLD_H]
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current
    if (!d) return
    if (d.mode === 'pan') {
      const rect = viewportRef.current?.getBoundingClientRect()
      if (!rect) return
      const dxPct = ((e.clientX - d.startX) / rect.width) * 100
      const dyPct = ((e.clientY - d.startY) / rect.height) * 100
      setPan([d.origPan[0] + dxPct, d.origPan[1] + dyPct])
      return
    }
    const pt = clientToSvg(e.clientX, e.clientY)
    if (!pt) return
    const [gx, gy] = screenToTile(plan, pt[0], pt[1], d.z)
    const clampedX = snapVal(Math.max(0, Math.min(plan.gw, gx)), snap)
    const clampedY = snapVal(Math.max(0, Math.min(plan.gd, gy)), snap)
    updateSpot(d.spotId, { gx: clampedX, gy: clampedY }, false)
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const jumpToRoom = (zoneKey: string) => {
    setRoomFilter(zoneKey)
    if (zoneKey === 'all') {
      setZoom(1.4)
      setPan([0, 0])
      return
    }
    const room = plan.rooms[zoneKey]
    if (!room) return
    const [sx, sy] = tileToScreen(plan, room.focus[0], room.focus[1], 12)
    const tx = (50 - (sx / WORLD_W) * 100) * 1.4
    const ty = (50 - (sy / WORLD_H) * 100) * 1.4
    setZoom(2.1)
    setPan([tx, ty])
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(coords, null, 2))
      flash('Copied SPOT_COORDS JSON!')
    } catch {
      flash('Clipboard blocked — use Download')
    }
  }

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(coords, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `spot-coords-${homeType}.json`
    a.click()
    URL.revokeObjectURL(url)
    flash('Downloaded JSON!')
  }

  const importJson = (file: File | undefined) => {
    if (!file) return
    file.text().then(raw => {
      try {
        const parsed = JSON.parse(raw) as Partial<CoordsMap>
        pushUndo(coords)
        setCoords(prev => {
          const next: CoordsMap = { house: { ...prev.house }, apartment: { ...prev.apartment } }
          for (const h of ['house', 'apartment'] as HomeType[]) {
            const incoming = parsed[h]
            if (!incoming || typeof incoming !== 'object') continue
            for (const [sid, val] of Object.entries(incoming)) {
              if (!next[h][sid] || typeof val !== 'object' || !val) continue
              next[h][sid] = {
                ...next[h][sid],
                gx: typeof val.gx === 'number' ? round2(val.gx) : next[h][sid].gx,
                gy: typeof val.gy === 'number' ? round2(val.gy) : next[h][sid].gy,
                z: typeof val.z === 'number' ? Math.round(val.z) : next[h][sid].z,
              }
            }
          }
          return next
        })
        flash('Imported SPOT_COORDS JSON!')
      } catch {
        flash('Invalid JSON file')
      }
    })
  }

  const placedPreview = useMemo(() => {
    if (!showItems) return {}
    const out: Record<string, string> = {}
    for (const s of visibleSpots) {
      const pid = samplePick[s.id]
      if (pid && index[pid]) out[s.id] = pid
    }
    return out
  }, [showItems, visibleSpots, samplePick, index])

  const spotsByZone = useMemo(() => {
    const groups: Record<string, typeof SPOTS> = {}
    for (const z of playableZones) groups[z] = []
    for (const s of SPOTS) {
      const c = activeCoords[s.id]
      if (!c) continue
      const z = c.zone ?? s.room
      if (!groups[z]) groups[z] = []
      groups[z].push(s)
    }
    return groups
  }, [activeCoords, playableZones])

  const handleScale = Math.max(0.55, 1 / Math.sqrt(zoom))

  return (
    <div className="min-h-screen p-3 sm:p-4" data-mood={mood} style={{ background: 'var(--px-bg)', color: 'var(--px-text)' }}>
      <div className="mx-auto max-w-[1440px] space-y-3">
        {/* Top bar */}
        <header className="px-box flex flex-wrap items-center justify-between gap-2 p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-lg font-bold">📍 Spot Editor</h1>
            <a href="#" className="px-btn px-2.5 py-1 text-xs font-semibold">
              ← กลับเกม
            </a>
            <a href="#lighting" className="px-btn px-2.5 py-1 text-xs font-semibold">
              💡 Lighting Editor
            </a>
            <a href="#sprites" className="px-btn px-2.5 py-1 text-xs font-semibold">
              🎨 Sprite Editor
            </a>
            {statusMsg ? (
              <span className="border border-[var(--px-ink)] bg-sun px-2 py-0.5 text-xs font-bold text-ink">
                {statusMsg}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button type="button" onClick={undo} disabled={!undoStack.length} className="px-btn px-2.5 py-1.5 font-semibold disabled:opacity-40">
              Undo
            </button>
            <button type="button" onClick={copyJson} className="px-btn px-2.5 py-1.5 font-semibold">
              Copy JSON
            </button>
            <button type="button" onClick={downloadJson} className="px-btn px-2.5 py-1.5 font-semibold">
              Download JSON
            </button>
            <label className="px-btn cursor-pointer px-2.5 py-1.5 font-semibold">
              Import JSON
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={e => importJson(e.target.files?.[0])}
              />
            </label>
            <button type="button" onClick={resetHome} className="px-btn px-2.5 py-1.5 font-semibold">
              Reset Home
            </button>
          </div>
        </header>

        {/* Toolbar */}
        <div className="px-box flex flex-wrap items-center gap-2 p-2 text-xs">
          <div className="px-group">
            {(['house', 'apartment'] as HomeType[]).map(h => (
              <button
                key={h}
                type="button"
                data-active={homeType === h ? 'true' : 'false'}
                onClick={() => {
                  setHomeType(h)
                  setRoomFilter('all')
                  setPan([0, 0])
                  if (!coords[h][selectedId]) {
                    const first = Object.keys(coords[h])[0]
                    if (first) setSelectedId(first)
                  }
                }}
                className="px-2.5 py-1.5 font-semibold"
              >
                {h === 'house' ? '🏠 House (21)' : '🏢 Apartment (19)'}
              </button>
            ))}
          </div>

          <div className="px-group">
            {(['day', 'golden', 'night'] as Mood[]).map(m => (
              <button
                key={m}
                type="button"
                data-active={mood === m ? 'true' : 'false'}
                onClick={() => setMood(m)}
                className="px-2 py-1.5 font-semibold"
              >
                {m === 'day' ? '☀️' : m === 'golden' ? '🌅' : '🌙'}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-active={lightsOn ? 'true' : 'false'}
            onClick={() => setLightsOn(v => !v)}
            className="px-btn px-2.5 py-1.5 font-semibold"
          >
            {lightsOn ? '💡 ON' : '🕯 OFF'}
          </button>
          <button
            type="button"
            data-active={showGrid ? 'true' : 'false'}
            onClick={() => setShowGrid(v => !v)}
            className="px-btn px-2.5 py-1.5 font-semibold"
          >
            Grid
          </button>
          <button
            type="button"
            data-active={showItems ? 'true' : 'false'}
            onClick={() => setShowItems(v => !v)}
            className="px-btn px-2.5 py-1.5 font-semibold"
          >
            Sprites
          </button>
          <button
            type="button"
            data-active={showLabels ? 'true' : 'false'}
            onClick={() => setShowLabels(v => !v)}
            className="px-btn px-2.5 py-1.5 font-semibold"
          >
            Labels
          </button>

          <label className="flex items-center gap-1 border-2 border-[var(--px-ink)] bg-white/90 px-2 py-1 font-semibold text-ink">
            Snap:
            <select
              value={snap}
              onChange={e => setSnap(Number(e.target.value))}
              className="bg-transparent font-mono outline-none"
            >
              <option value={0}>Free</option>
              <option value={0.1}>0.1</option>
              <option value={0.25}>0.25</option>
              <option value={0.5}>0.5</option>
              <option value={1}>1.0</option>
            </select>
          </label>

          {/* Zoom & Room Jump */}
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => setZoom(z => Math.max(1, round2(z - 0.25)))} className="px-btn px-2 py-1 font-bold">
              −
            </button>
            <input
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={zoom}
              onChange={e => setZoom(Number(e.target.value))}
              className="w-24 accent-[#ff6b4a]"
            />
            <span className="w-10 text-right font-mono">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(4, round2(z + 0.25)))} className="px-btn px-2 py-1 font-bold">
              +
            </button>
            <button
              type="button"
              data-active={roomFilter === 'all' ? 'true' : 'false'}
              onClick={() => jumpToRoom('all')}
              className="px-btn px-2 py-1 font-semibold"
            >
              All
            </button>
            {playableZones.map(z => (
              <button
                key={z}
                type="button"
                data-active={roomFilter === z ? 'true' : 'false'}
                onClick={() => jumpToRoom(z)}
                className="px-btn px-2 py-1 font-semibold"
              >
                {plan.rooms[z]?.label.replace(/^\S+\s*/, '') ?? z}
              </button>
            ))}
          </div>
        </div>

        {/* Main workspace */}
        <div className="grid gap-3 lg:grid-cols-[1fr_330px]">
          {/* Live Dollhouse Viewport + Drag Overlay */}
          <div
            ref={viewportRef}
            className="px-box relative overflow-hidden bg-[#1a1426]"
            style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}`, touchAction: 'none' }}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerDown={e => {
              if ((e.target as HTMLElement).dataset.handle) return
              dragRef.current = { mode: 'pan', startX: e.clientX, startY: e.clientY, origPan: pan }
            }}
          >
            <div
              className="relative h-full w-full origin-center"
              style={{
                transform: `translate(${pan[0]}%, ${pan[1]}%) scale(${zoom})`,
              }}
            >
              <Dollhouse
                homeType={homeType}
                mood={mood}
                palette={palette}
                theme={theme}
                lightsOn={lightsOn}
                focusedRoom={null}
                onFocusRoom={() => {}}
                placed={placedPreview}
                index={index}
                spotCoordsOverride={activeCoords}
                showGrid={showGrid}
                interactive={false}
              />

              {/* Interactive SVG handles for dragging spots */}
              <svg
                ref={svgRef}
                viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
                className="pointer-events-none absolute inset-0 z-40 h-full w-full"
              >
                {visibleSpots.map(s => {
                  const c = activeCoords[s.id]
                  if (!c) return null
                  const [sx, sy] = tileToScreen(plan, c.gx, c.gy, c.z)
                  const [fx, fy] = tileToScreen(plan, c.gx, c.gy, 0)
                  const isSel = s.id === selectedId
                  const col = ZONE_COLOR[c.zone ?? s.room] ?? '#ff6b4a'
                  return (
                    <g key={s.id}>
                      {/* Floor anchor drop-line when elevated or selected */}
                      {(c.z !== 0 || isSel) ? (
                        <g className="pointer-events-none">
                          <line
                            x1={sx}
                            y1={sy}
                            x2={fx}
                            y2={fy}
                            stroke={isSel ? '#ffe066' : col}
                            strokeWidth={1.2 * handleScale}
                            strokeDasharray="3 2"
                            strokeOpacity={0.9}
                          />
                          <circle
                            cx={fx}
                            cy={fy}
                            r={2.5 * handleScale}
                            fill={isSel ? '#ffe066' : col}
                            stroke="#1f121d"
                            strokeWidth={0.8 * handleScale}
                          />
                        </g>
                      ) : null}

                      {/* Draggable spot pin */}
                      <circle
                        data-handle="spot"
                        cx={sx}
                        cy={sy}
                        r={(isSel ? 7.5 : 5.5) * handleScale}
                        fill={isSel ? '#ffe066' : col}
                        fillOpacity={isSel ? 0.92 : 0.72}
                        stroke="#1f121d"
                        strokeWidth={(isSel ? 1.8 : 1.2) * handleScale}
                        className="pointer-events-auto cursor-grab active:cursor-grabbing"
                        onPointerDown={e => {
                          e.stopPropagation()
                          setSelectedId(s.id)
                          pushUndo(coords)
                          dragRef.current = { mode: 'spot', spotId: s.id, z: c.z }
                        }}
                      />

                      {showLabels ? (
                        <g className="pointer-events-none">
                          <rect
                            x={sx + 8 * handleScale}
                            y={sy - 8 * handleScale}
                            width={Math.max(46, s.id.length * 6.5) * handleScale}
                            height={15 * handleScale}
                            rx={2 * handleScale}
                            fill={isSel ? '#1f121d' : '#fffaf2'}
                            fillOpacity={0.9}
                            stroke="#1f121d"
                            strokeWidth={0.9 * handleScale}
                          />
                          <text
                            x={sx + 12 * handleScale}
                            y={sy + 2.5 * handleScale}
                            fontSize={9.5 * handleScale}
                            fontWeight={700}
                            fill={isSel ? '#ffe066' : '#1f121d'}
                            fontFamily="monospace"
                          >
                            {s.id}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  )
                })}
              </svg>
            </div>
            <p className="pointer-events-none absolute bottom-2 left-2 border border-[var(--px-ink)] bg-[#1f121d]/80 px-2 py-0.5 text-[10px] text-white">
              Drag pin = move (gx, gy) · Drag empty space = pan · Wheel = zoom
            </p>
          </div>

          {/* Right Inspector Panel */}
          <aside className="space-y-3">
            {/* Selected spot controls */}
            {selectedSpot && selectedCoord ? (
              <section className="px-box space-y-2.5 p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-mono text-sm font-bold">{selectedSpot.id}</h2>
                    <p className="opacity-75">
                      {selectedSpot.name} · {plan.rooms[selectedCoord.zone ?? selectedSpot.room]?.label ?? selectedSpot.room}
                    </p>
                  </div>
                  <button type="button" onClick={() => resetSpot(selectedSpot.id)} className="px-btn px-2 py-1 text-[11px] font-semibold">
                    Reset
                  </button>
                </div>

                {/* Numeric & slider controls */}
                <label className="flex items-center justify-between gap-2">
                  <span className="w-8 font-mono font-bold">gx</span>
                  <input
                    type="range"
                    min={0}
                    max={plan.gw}
                    step={0.05}
                    value={selectedCoord.gx}
                    onChange={e => updateSpot(selectedSpot.id, { gx: round2(Number(e.target.value)) }, false)}
                    className="flex-1 accent-[#ff6b4a]"
                  />
                  <input
                    type="number"
                    step={0.1}
                    value={selectedCoord.gx}
                    onChange={e => updateSpot(selectedSpot.id, { gx: round2(Number(e.target.value) || 0) }, true)}
                    className="w-16 border border-[var(--px-ink)] bg-white px-1 py-0.5 text-right font-mono text-ink"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="w-8 font-mono font-bold">gy</span>
                  <input
                    type="range"
                    min={0}
                    max={plan.gd}
                    step={0.05}
                    value={selectedCoord.gy}
                    onChange={e => updateSpot(selectedSpot.id, { gy: round2(Number(e.target.value)) }, false)}
                    className="flex-1 accent-[#ff6b4a]"
                  />
                  <input
                    type="number"
                    step={0.1}
                    value={selectedCoord.gy}
                    onChange={e => updateSpot(selectedSpot.id, { gy: round2(Number(e.target.value) || 0) }, true)}
                    className="w-16 border border-[var(--px-ink)] bg-white px-1 py-0.5 text-right font-mono text-ink"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="w-8 font-mono font-bold">z</span>
                  <input
                    type="range"
                    min={-10}
                    max={70}
                    step={1}
                    value={selectedCoord.z}
                    onChange={e => updateSpot(selectedSpot.id, { z: Math.round(Number(e.target.value)) }, false)}
                    className="flex-1 accent-[#2ca6a4]"
                  />
                  <input
                    type="number"
                    step={1}
                    value={selectedCoord.z}
                    onChange={e => updateSpot(selectedSpot.id, { z: Math.round(Number(e.target.value) || 0) }, true)}
                    className="w-16 border border-[var(--px-ink)] bg-white px-1 py-0.5 text-right font-mono text-ink"
                  />
                </label>

                {/* Quick nudge pad */}
                <div className="grid grid-cols-3 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { gy: round2(selectedCoord.gy - (snap || 0.1)) }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    ↖ −gy
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { z: selectedCoord.z + 2 }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    Z +2
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { gx: round2(selectedCoord.gx + (snap || 0.1)) }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    ↗ +gx
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { gx: round2(selectedCoord.gx - (snap || 0.1)) }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    ↙ −gx
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { z: selectedCoord.z - 2 }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    Z −2
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSpot(selectedSpot.id, { gy: round2(selectedCoord.gy + (snap || 0.1)) }, true)}
                    className="px-btn py-1 font-mono font-bold"
                  >
                    ↘ +gy
                  </button>
                </div>

                {/* Sample preview product selector */}
                <label className="block pt-1">
                  <span className="mb-1 block font-semibold opacity-75">Preview Item</span>
                  <select
                    value={samplePick[selectedSpot.id] ?? ''}
                    onChange={e => setSamplePick(prev => ({ ...prev, [selectedSpot.id]: e.target.value }))}
                    className="w-full border border-[var(--px-ink)] bg-white px-2 py-1 text-[11px] text-ink"
                  >
                    {(productsByCat[selectedSpot.cats[0]] ?? []).slice(0, 20).map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </section>
            ) : null}

            {/* Grouped Spot List */}
            <section className="px-box max-h-[420px] space-y-2 overflow-y-auto p-3 text-xs">
              <h2 className="font-display text-sm font-bold">
                Spots ({visibleSpots.length})
              </h2>
              {Object.entries(spotsByZone).map(([z, list]) => {
                if (!list.length) return null
                const col = ZONE_COLOR[z] ?? '#666'
                return (
                  <div key={z} className="space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold opacity-80">
                      <span className="inline-block size-2.5 border border-[var(--px-ink)]" style={{ background: col }} />
                      <span>{plan.rooms[z]?.label ?? z}</span>
                    </div>
                    <div className="space-y-1">
                      {list.map(s => {
                        const c = activeCoords[s.id]
                        if (!c) return null
                        const isSel = s.id === selectedId
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setSelectedId(s.id)
                              if (roomFilter !== 'all' && roomFilter !== z) setRoomFilter(z)
                            }}
                            className={`flex w-full items-center justify-between gap-2 border px-2 py-1 text-left transition ${
                              isSel
                                ? 'border-[var(--px-ink)] bg-sun font-bold text-ink'
                                : 'border-[var(--px-ink)]/30 bg-white/80 text-ink hover:bg-sun/30'
                            }`}
                          >
                            <span className="truncate font-mono text-[11px]">
                              {s.id} <span className="font-sans opacity-70">({s.name})</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] opacity-75">
                              {c.gx},{c.gy},z{c.z}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
