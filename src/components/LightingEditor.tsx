import { useEffect, useMemo, useRef, useState } from 'react'
import { buildShops, productIndex } from '../game/catalog'
import type { Mood, PaletteName, ThemeStyle } from '../game/pixel/core'
import {
  DEFAULT_LIGHTING_TUNING,
  applyLightingTuning,
  collectLightSources,
  defaultLayerForSource,
  type CustomLightSpec,
  type LightShape,
  type LightSource,
  type LightSourceOverride,
  type LightingTuning,
} from '../game/pixel/lighting'
import { HOUSE_PLANS, SPOT_COORDS, WORLD_H, WORLD_W, defaultFixtures, tileToScreen, type HomeType } from '../game/pixel/plans'
import { Dollhouse } from './Dollhouse'

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  suffix = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  onChange: (v: number) => void
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="shrink-0 font-semibold opacity-80">{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-28 accent-[#ff6b4a]"
        />
        <span className="w-12 text-right font-mono tabular-nums">
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {suffix}
        </span>
      </span>
    </label>
  )
}

function cloneDefault(): LightingTuning {
  return {
    ...DEFAULT_LIGHTING_TUNING,
    cutoutEnabled: true,
    sources: {},
    custom: { house: [], apartment: [] },
  }
}

export function LightingEditor() {
  const shops = useMemo(() => buildShops(), [])
  const index = useMemo(() => productIndex(shops), [shops])

  const samplePlaced = useMemo(() => {
    const lamp = Object.keys(index).find(id => index[id].cat === 'lamp')
    const lights = Object.keys(index).find(id => index[id].cat === 'lights')
    const spk = Object.keys(index).find(id => index[id].isSpeaker)
    const out: Record<string, string> = {}
    if (lamp) out.l_sofa = lamp
    if (lights) out.custom_14 = lights
    if (spk) out.l_tv = spk
    return out
  }, [index])

  const [homeType, setHomeType] = useState<HomeType>('house')
  const [mood, setMood] = useState<Mood>('night')
  const [theme, setTheme] = useState<ThemeStyle>('japandi')
  const [palette, setPalette] = useState<PaletteName>('teal')
  const [lightsOn, setLightsOn] = useState(true)
  const [showSampleItems, setShowSampleItems] = useState(true)
  const [showOutlines, setShowOutlines] = useState(true)
  const [tuning, setTuning] = useState<LightingTuning>(cloneDefault)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState('')

  // Viewport zoom (1× – 4×) & pan (%) so details and cutoff edges can be inspected up close
  const [zoom, setZoom] = useState(1.6)
  const [pan, setPan] = useState<[number, number]>([0, 0])
  const viewportRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<
    | { kind: 'handle'; id: string; isCustom: boolean; startX: number; startY: number; origDx: number; origDy: number }
    | { kind: 'pan'; startClientX: number; startClientY: number; origPanX: number; origPanY: number }
    | null
  >(null)

  const plan = HOUSE_PLANS[homeType]
  const fixtures = useMemo(() => defaultFixtures(homeType), [homeType])
  const placed = useMemo(() => (showSampleItems ? samplePlaced : {}), [showSampleItems, samplePlaced])

  const baseSources = useMemo(
    () =>
      collectLightSources({
        plan,
        homeType,
        fixtures,
        placed,
        index,
        resolveSpot: sid => SPOT_COORDS[homeType][sid] ?? null,
        mood,
      }),
    [plan, homeType, fixtures, placed, index, mood],
  )

  const activeSources = useMemo(() => applyLightingTuning(baseSources, tuning, homeType), [baseSources, tuning, homeType])
  const activeById = useMemo(() => Object.fromEntries(activeSources.map(s => [s.id, s])), [activeSources])
  const customIds = useMemo(() => new Set(tuning.custom[homeType].map(c => c.id)), [tuning, homeType])

  const allListedIds = useMemo(
    () => [...baseSources.map(s => s.id), ...tuning.custom[homeType].map(c => c.id)],
    [baseSources, tuning, homeType],
  )
  const activeSelectedId = selectedId && allListedIds.includes(selectedId) ? selectedId : allListedIds[0] ?? null
  const selBase = baseSources.find(s => s.id === activeSelectedId)
  const selCustom = tuning.custom[homeType].find(c => c.id === activeSelectedId)
  const selActive: LightSource | undefined = activeSelectedId ? activeById[activeSelectedId] : undefined
  const selOv: LightSourceOverride = activeSelectedId ? tuning.sources[activeSelectedId] ?? {} : {}

  const flash = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg(prev => (prev === msg ? '' : prev)), 2200)
  }

  const clampZoom = (z: number) => Math.max(1, Math.min(4, Math.round(z * 100) / 100))

  const focusZone = (zoneId: string | null) => {
    if (!zoneId || !plan.rooms[zoneId]) {
      setZoom(1)
      setPan([0, 0])
      return
    }
    const [fx, fy] = tileToScreen(plan, ...plan.rooms[zoneId].focus, 16)
    const nextZ = zoneId === 'living' ? 1.9 : 2.35
    setZoom(nextZ)
    setPan([(0.5 - fx / WORLD_W) * 100, (0.5 - fy / WORLD_H) * 100])
  }

  const updateOverride = (id: string, patch: Partial<LightSourceOverride>) => {
    setTuning(prev => ({
      ...prev,
      sources: {
        ...prev.sources,
        [id]: { ...(prev.sources[id] ?? {}), ...patch },
      },
    }))
  }

  const updateCustom = (id: string, patch: Partial<CustomLightSpec>) => {
    setTuning(prev => ({
      ...prev,
      custom: {
        ...prev.custom,
        [homeType]: prev.custom[homeType].map(c => (c.id === id ? { ...c, ...patch } : c)),
      },
    }))
  }

  const addCustomLight = () => {
    const id = `custom_${Date.now().toString(36)}`
    const spec: CustomLightSpec = {
      id,
      label: `Custom ${tuning.custom[homeType].length + 1}`,
      shape: 'square',
      layer: 'top',
      cx: Math.round(WORLD_W * 0.5),
      cy: Math.round(WORLD_H * 0.5),
      rx: 38,
      ry: 28,
      innerHex: '#fff9c4',
      outerHex: '#ffaa33',
      cutAlpha: 0.92,
      cutScale: 1.0,
      cutSoftness: 0.58,
      tintAlpha: 0.24,
      dotScale: 0.95,
    }
    setTuning(prev => ({
      ...prev,
      custom: { ...prev.custom, [homeType]: [...prev.custom[homeType], spec] },
    }))
    setSelectedId(id)
    flash('Added custom light — drag it on the scene!')
  }

  const removeCustomLight = (id: string) => {
    setTuning(prev => ({
      ...prev,
      custom: { ...prev.custom, [homeType]: prev.custom[homeType].filter(c => c.id !== id) },
    }))
    setSelectedId(null)
  }

  const resetSelected = () => {
    if (!activeSelectedId || customIds.has(activeSelectedId)) return
    setTuning(prev => {
      const copy = { ...prev.sources }
      delete copy[activeSelectedId]
      return { ...prev, sources: copy }
    })
    flash(`Reset ${activeSelectedId}`)
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(tuning, null, 2))
      flash('Copied lighting JSON!')
    } catch {
      flash('Clipboard blocked — use Download JSON')
    }
  }

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(tuning, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'lighting-config.json'
    a.click()
    URL.revokeObjectURL(url)
    flash('Downloaded lighting-config.json')
  }

  const importJson = (file: File | undefined) => {
    if (!file) return
    file.text().then(raw => {
      try {
        const parsed = JSON.parse(raw) as Partial<LightingTuning>
        setTuning({
          darkAlphaNight: parsed.darkAlphaNight ?? DEFAULT_LIGHTING_TUNING.darkAlphaNight,
          darkAlphaGolden: parsed.darkAlphaGolden ?? DEFAULT_LIGHTING_TUNING.darkAlphaGolden,
          cutoutEnabled: parsed.cutoutEnabled ?? true,
          dotDensity: parsed.dotDensity ?? DEFAULT_LIGHTING_TUNING.dotDensity,
          animSpeed: parsed.animSpeed ?? DEFAULT_LIGHTING_TUNING.animSpeed,
          glitterAmt: parsed.glitterAmt ?? DEFAULT_LIGHTING_TUNING.glitterAmt,
          sources: parsed.sources ?? {},
          custom: {
            house: parsed.custom?.house ?? [],
            apartment: parsed.custom?.apartment ?? [],
          },
        })
        flash('Imported lighting JSON!')
      } catch {
        flash('Invalid JSON file')
      }
    })
  }

  const toWorld = (clientX: number, clientY: number): [number, number] => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return [0, 0]
    return [((clientX - rect.left) / rect.width) * WORLD_W, ((clientY - rect.top) / rect.height) * WORLD_H]
  }

  const startPan = (e: React.PointerEvent) => {
    if (zoom <= 1.01) return
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    dragRef.current = {
      kind: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: pan[0],
      origPanY: pan[1],
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current
    if (!d) return
    if (d.kind === 'pan') {
      const rect = viewportRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0 || rect.height === 0) return
      const dpx = ((e.clientX - d.startClientX) / (rect.width * zoom)) * 100
      const dpy = ((e.clientY - d.startClientY) / (rect.height * zoom)) * 100
      setPan([
        Math.max(-45, Math.min(45, d.origPanX + dpx)),
        Math.max(-45, Math.min(45, d.origPanY + dpy)),
      ])
      return
    }
    const [wx, wy] = toWorld(e.clientX, e.clientY)
    const dx = Math.round(d.origDx + (wx - d.startX))
    const dy = Math.round(d.origDy + (wy - d.startY))
    if (d.isCustom) updateCustom(d.id, { cx: dx, cy: dy })
    else updateOverride(d.id, { dx, dy })
  }

  const onPointerUp = () => {
    dragRef.current = null
  }

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      setZoom(prev => {
        const next = Math.max(1, Math.min(4, Math.round((prev + (e.deltaY < 0 ? 0.25 : -0.25)) * 100) / 100))
        if (next <= 1.01) setPan([0, 0])
        return next
      })
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  // Render exact dashed light outline + white dotted cutoff boundary for the selected source
  const renderCutoffPreview = (s: LightSource) => {
    if (tuning.cutoutEnabled === false || s.cutAlpha <= 0.005) return null
    const cScale = s.cutScale ?? 1
    const cShape = s.cutShape ?? s.shape
    if (cShape === 'quad' && s.quad) {
      const pts = s.quad
        .map(([px, py]) => `${s.cx + (px - s.cx) * cScale},${s.cy + (py - s.cy) * cScale}`)
        .join(' ')
      return <polygon points={pts} fill="none" stroke="#ffffff" strokeWidth={1.3 / Math.max(1, zoom * 0.7)} strokeDasharray="3 3" opacity={0.9} className="pointer-events-none" />
    }
    if (cShape === 'square') {
      const rx = s.rx * 1.15 * cScale
      const ry = s.ry * 1.15 * cScale
      return <rect x={s.cx - rx} y={s.cy - ry} width={rx * 2} height={ry * 2} fill="none" stroke="#ffffff" strokeWidth={1.3 / Math.max(1, zoom * 0.7)} strokeDasharray="3 3" opacity={0.9} className="pointer-events-none" />
    }
    return <ellipse cx={s.cx} cy={s.cy} rx={s.rx * 1.08 * cScale} ry={s.ry * 1.08 * cScale} fill="none" stroke="#ffffff" strokeWidth={1.3 / Math.max(1, zoom * 0.7)} strokeDasharray="3 3" opacity={0.9} className="pointer-events-none" />
  }

  const overlay = showOutlines ? (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
      className={`absolute inset-0 z-[40] h-full w-full touch-none ${zoom > 1.01 ? 'cursor-move' : ''}`}
      onPointerDown={startPan}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      aria-label="ตัวจับปรับตำแหน่งแสง"
    >
      {activeSources.map(s => {
        const selected = s.id === activeSelectedId
        const isCustom = customIds.has(s.id)
        const stroke = selected ? '#ffe066' : isCustom ? '#ff72b8' : defaultLayerForSource(s) === 'top' ? '#5ef2d6' : '#7ac8ff'
        const sw = (selected ? 2.1 : 1.0) / Math.max(1, zoom * 0.75)
        const rHandle = (selected ? 6.5 : 4.5) / Math.max(1, zoom * 0.7)
        const startDrag = (e: React.PointerEvent) => {
          e.stopPropagation()
          ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
          setSelectedId(s.id)
          const [wx, wy] = toWorld(e.clientX, e.clientY)
          const c = tuning.custom[homeType].find(x => x.id === s.id)
          const ov = tuning.sources[s.id]
          dragRef.current = {
            kind: 'handle',
            id: s.id,
            isCustom,
            startX: wx,
            startY: wy,
            origDx: isCustom ? c?.cx ?? s.cx : ov?.dx ?? 0,
            origDy: isCustom ? c?.cy ?? s.cy : ov?.dy ?? 0,
          }
        }
        return (
          <g key={s.id}>
            {s.shape === 'quad' && s.quad ? (
              <polygon
                points={s.quad.map(p => p.join(',')).join(' ')}
                fill={selected ? stroke : 'transparent'}
                fillOpacity={selected ? 0.1 : 0}
                stroke={stroke}
                strokeWidth={sw}
                strokeDasharray={selected ? undefined : '4 3'}
                className="pointer-events-none"
              />
            ) : s.shape === 'square' ? (
              <rect
                x={s.cx - s.rx}
                y={s.cy - s.ry}
                width={s.rx * 2}
                height={s.ry * 2}
                fill={selected ? stroke : 'transparent'}
                fillOpacity={selected ? 0.1 : 0}
                stroke={stroke}
                strokeWidth={sw}
                strokeDasharray={selected ? undefined : '4 3'}
                className="pointer-events-none"
              />
            ) : (
              <ellipse
                cx={s.cx}
                cy={s.cy}
                rx={s.rx}
                ry={s.ry}
                fill={selected ? stroke : 'transparent'}
                fillOpacity={selected ? 0.1 : 0}
                stroke={stroke}
                strokeWidth={sw}
                strokeDasharray={selected ? undefined : '4 3'}
                className="pointer-events-none"
              />
            )}
            {selected ? renderCutoffPreview(s) : null}
            <circle
              cx={s.cx}
              cy={s.cy}
              r={rHandle}
              fill={stroke}
              stroke="#1f121d"
              strokeWidth={1.3 / Math.max(1, zoom * 0.7)}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={startDrag}
            />
          </g>
        )
      })}
    </svg>
  ) : null

  const roomIds = Object.keys(plan.rooms)

  return (
    <div className="min-h-screen p-3 sm:p-4" data-mood={mood} style={{ background: 'var(--px-bg)', color: 'var(--px-text)' }}>
      <div className="mx-auto max-w-[1440px] space-y-3">
        {/* Top bar */}
        <header className="px-box flex flex-wrap items-center justify-between gap-2 p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-lg font-bold">💡 Lighting Editor</h1>
            <a href="#" className="px-btn px-2.5 py-1 text-xs font-semibold">
              ← กลับเกม
            </a>
            {statusMsg ? <span className="border border-[var(--px-ink)] bg-sun px-2 py-0.5 text-xs font-bold text-ink">{statusMsg}</span> : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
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
            <button
              type="button"
              onClick={() => {
                setTuning(cloneDefault())
                flash('Reset all lighting settings')
              }}
              className="px-btn px-2.5 py-1.5 font-semibold"
            >
              Reset All
            </button>
          </div>
        </header>

        {/* Scene + zoom toggles */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="px-group">
            {(['house', 'apartment'] as const).map(t => (
              <button
                key={t}
                type="button"
                data-active={homeType === t ? 'true' : 'false'}
                onClick={() => {
                  setHomeType(t)
                  setPan([0, 0])
                }}
                className="px-2.5 py-1.5 font-semibold"
              >
                {t === 'house' ? '🏡 House' : '🏢 Apartment'}
              </button>
            ))}
          </div>
          <div className="px-group">
            {(['day', 'golden', 'night'] as const).map(m => (
              <button key={m} type="button" data-active={mood === m ? 'true' : 'false'} onClick={() => setMood(m)} className="px-2.5 py-1.5 font-semibold">
                {m === 'day' ? '☀️ Noon' : m === 'golden' ? '🌅 Dusk' : '🌙 Night'}
              </button>
            ))}
          </div>
          <div className="px-group">
            {(['japandi', 'retro', 'lofi'] as const).map(th => (
              <button key={th} type="button" data-active={theme === th ? 'true' : 'false'} onClick={() => setTheme(th)} className="px-2 py-1.5 font-semibold">
                {th}
              </button>
            ))}
          </div>
          <div className="px-group">
            {(['teal', 'matcha', 'plum', 'pink', 'black'] as const).map(p => (
              <button key={p} type="button" data-active={palette === p ? 'true' : 'false'} onClick={() => setPalette(p)} className="px-2 py-1.5 font-semibold">
                {p}
              </button>
            ))}
          </div>
          <button type="button" data-active={lightsOn ? 'true' : 'false'} onClick={() => setLightsOn(v => !v)} className="px-btn px-2.5 py-1.5 font-semibold">
            {lightsOn ? '💡 Lights ON' : '🕯 Lights OFF'}
          </button>
          <button
            type="button"
            data-active={tuning.cutoutEnabled !== false ? 'true' : 'false'}
            onClick={() => setTuning(prev => ({ ...prev, cutoutEnabled: prev.cutoutEnabled === false }))}
            className="px-btn px-2.5 py-1.5 font-semibold"
          >
            {tuning.cutoutEnabled !== false ? '✂ Cutout ON' : '✂ Cutout OFF'}
          </button>
          <button type="button" data-active={showOutlines ? 'true' : 'false'} onClick={() => setShowOutlines(v => !v)} className="px-btn px-2.5 py-1.5 font-semibold">
            {showOutlines ? '◎ Handles ON' : '○ Handles OFF'}
          </button>
          <button type="button" data-active={showSampleItems ? 'true' : 'false'} onClick={() => setShowSampleItems(v => !v)} className="px-btn px-2.5 py-1.5 font-semibold">
            {showSampleItems ? '🛋 Items ON' : '🛋 Items OFF'}
          </button>
        </div>

        {/* Main 2-column workspace */}
        <div className="grid gap-3 lg:grid-cols-[1fr_340px]">
          <div className="space-y-2">
            {/* Zoom bar */}
            <div className="px-box flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-bold opacity-80">Zoom</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = clampZoom(zoom - 0.3)
                    setZoom(next)
                    if (next <= 1.01) setPan([0, 0])
                  }}
                  className="px-btn px-2 py-0.5 font-bold"
                  aria-label="Zoom out"
                >
                  −
                </button>
                <span className="w-12 text-center font-mono font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom(clampZoom(zoom + 0.3))}
                  className="px-btn px-2 py-0.5 font-bold"
                  aria-label="Zoom in"
                >
                  +
                </button>
                <button type="button" onClick={() => focusZone(null)} className="px-btn px-2 py-0.5 font-semibold">
                  100% Fit
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {roomIds.map(rid => (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => focusZone(rid)}
                    className="border border-[var(--px-ink)] bg-black/5 px-1.5 py-0.5 font-semibold hover:bg-sun/60"
                  >
                    {rid}
                  </button>
                ))}
              </div>
            </div>

            {/* Zoomable, pannable crisp pixel viewport */}
            <div
              ref={viewportRef}
              onPointerDown={showOutlines ? undefined : startPan}
              onPointerMove={showOutlines ? undefined : onPointerMove}
              onPointerUp={showOutlines ? undefined : onPointerUp}
              onPointerLeave={showOutlines ? undefined : onPointerUp}
              className="px-box relative aspect-[960/560] w-full overflow-hidden bg-[#161022]"
            >
              <div
                className="h-full w-full origin-center transition-transform duration-100 ease-out"
                style={{
                  transform: `scale(${zoom}) translate(${pan[0]}%, ${pan[1]}%)`,
                  imageRendering: 'pixelated',
                }}
              >
                <Dollhouse
                  homeType={homeType}
                  mood={mood}
                  palette={palette}
                  theme={theme}
                  lightsOn={lightsOn}
                  lightingTuning={tuning}
                  lightingOverlay={overlay}
                  focusedRoom={null}
                  onFocusRoom={() => {}}
                  placed={placed}
                  index={index}
                  interactive={false}
                />
              </div>
            </div>

            <p className="text-xs opacity-75">
              Scroll to zoom (100–400%), drag empty space to pan, drag dots to move lights. Outlines: <span className="font-semibold text-[#7ac8ff]">blue</span> = behind furn,{' '}
              <span className="font-semibold text-[#2fbf9b]">mint</span> = above furn, <span className="font-semibold text-[#d9a21b]">yellow</span> = selected light,{' '}
              <span className="font-semibold">white dotted</span> = darkness cutout hole.
            </p>
          </div>

          <aside className="space-y-3">
            {/* Global lighting controls */}
            <section className="px-box space-y-2 p-3">
              <h2 className="font-display text-sm font-bold">Global Mood &amp; Pixel Stipple</h2>
              <SliderRow
                label="Night Dark"
                value={tuning.darkAlphaNight}
                min={0}
                max={0.9}
                step={0.02}
                onChange={v => setTuning(prev => ({ ...prev, darkAlphaNight: v }))}
              />
              <SliderRow
                label="Dusk Dark"
                value={tuning.darkAlphaGolden}
                min={0}
                max={0.7}
                step={0.02}
                onChange={v => setTuning(prev => ({ ...prev, darkAlphaGolden: v }))}
              />
              <SliderRow
                label="Dot Density"
                value={tuning.dotDensity}
                min={0}
                max={1}
                step={0.01}
                onChange={v => setTuning(prev => ({ ...prev, dotDensity: v }))}
              />
              <SliderRow
                label="Anim Speed"
                value={tuning.animSpeed}
                min={0}
                max={2.5}
                step={0.05}
                suffix="×"
                onChange={v => setTuning(prev => ({ ...prev, animSpeed: v }))}
              />
              <SliderRow
                label="Glitter"
                value={tuning.glitterAmt}
                min={0}
                max={1}
                step={0.02}
                onChange={v => setTuning(prev => ({ ...prev, glitterAmt: v }))}
              />
            </section>

            {/* Emitters list */}
            <section className="px-box space-y-2 p-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Lights ({allListedIds.length})</h2>
                <button type="button" onClick={addCustomLight} className="px-btn px-2 py-1 text-xs font-bold">
                  + Add Light
                </button>
              </div>
              <div className="flex max-h-36 flex-wrap gap-1 overflow-y-auto">
                {allListedIds.map(id => {
                  const ov = tuning.sources[id]
                  const off = ov?.enabled === false
                  const active = id === activeSelectedId
                  return (
                    <button
                      key={id}
                      type="button"
                      data-active={active ? 'true' : 'false'}
                      onClick={() => setSelectedId(id)}
                      className={`border border-[var(--px-ink)] px-1.5 py-0.5 font-mono text-[11px] ${
                        active ? 'bg-sun font-bold text-ink' : off ? 'opacity-40 line-through' : 'bg-black/5'
                      }`}
                    >
                      {id}
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Selected light inspector */}
            {activeSelectedId && (selBase || selCustom) ? (
              <section className="px-box space-y-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-mono text-xs font-bold">{activeSelectedId}</h2>
                  {selCustom ? (
                    <button type="button" onClick={() => removeCustomLight(selCustom.id)} className="px-btn px-2 py-0.5 text-xs font-semibold text-coral">
                      Delete
                    </button>
                  ) : (
                    <button type="button" onClick={resetSelected} className="px-btn px-2 py-0.5 text-xs font-semibold">
                      Reset
                    </button>
                  )}
                </div>

                {!selCustom ? (
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={selOv.enabled !== false}
                      onChange={e => updateOverride(activeSelectedId, { enabled: e.target.checked })}
                    />
                    Enabled
                  </label>
                ) : null}

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold opacity-80">Light Shape</span>
                  <div className="px-group">
                    {(['quad', 'square', 'round'] as LightShape[]).map(sh => {
                      const cur = selCustom ? selCustom.shape : selOv.shape ?? selBase?.shape ?? 'round'
                      return (
                        <button
                          key={sh}
                          type="button"
                          data-active={cur === sh ? 'true' : 'false'}
                          onClick={() => (selCustom ? updateCustom(selCustom.id, { shape: sh }) : updateOverride(activeSelectedId, { shape: sh }))}
                          className="px-2 py-0.5 text-[11px] font-semibold"
                        >
                          {sh}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold opacity-80">Layer</span>
                  <div className="px-group">
                    {(['floor', 'top'] as const).map(ly => {
                      const cur = selCustom ? selCustom.layer : selOv.layer ?? (selBase ? defaultLayerForSource(selBase) : 'floor')
                      return (
                        <button
                          key={ly}
                          type="button"
                          data-active={cur === ly ? 'true' : 'false'}
                          onClick={() => (selCustom ? updateCustom(selCustom.id, { layer: ly }) : updateOverride(activeSelectedId, { layer: ly }))}
                          className="px-2 py-0.5 text-[11px] font-semibold"
                        >
                          {ly === 'floor' ? 'Behind Furn' : 'Above Furn'}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {!selCustom ? (
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={selOv.useClip !== false}
                      onChange={e => updateOverride(activeSelectedId, { useClip: e.target.checked })}
                    />
                    Clip to room walls
                  </label>
                ) : null}

                {selCustom ? (
                  <>
                    <SliderRow label="X" value={selCustom.cx} min={0} max={WORLD_W} step={1} onChange={v => updateCustom(selCustom.id, { cx: v })} />
                    <SliderRow label="Y" value={selCustom.cy} min={0} max={WORLD_H} step={1} onChange={v => updateCustom(selCustom.id, { cy: v })} />
                  </>
                ) : (
                  <>
                    <SliderRow label="Offset X" value={selOv.dx ?? 0} min={-200} max={200} step={1} onChange={v => updateOverride(activeSelectedId, { dx: v })} />
                    <SliderRow label="Offset Y" value={selOv.dy ?? 0} min={-200} max={200} step={1} onChange={v => updateOverride(activeSelectedId, { dy: v })} />
                  </>
                )}

                <SliderRow
                  label="Radius X"
                  value={selCustom ? selCustom.rx : selOv.rx ?? selBase?.rx ?? 40}
                  min={8}
                  max={220}
                  step={1}
                  onChange={v => (selCustom ? updateCustom(selCustom.id, { rx: v }) : updateOverride(activeSelectedId, { rx: v }))}
                />
                <SliderRow
                  label="Radius Y"
                  value={selCustom ? selCustom.ry : selOv.ry ?? selBase?.ry ?? 30}
                  min={8}
                  max={180}
                  step={1}
                  onChange={v => (selCustom ? updateCustom(selCustom.id, { ry: v }) : updateOverride(activeSelectedId, { ry: v }))}
                />

                {/* Dedicated Cutoff (destination-out) Controls */}
                <div className="space-y-1.5 border-t border-[var(--px-ink)]/20 pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">✂ Darkness Cutoff</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold opacity-80">Shape</span>
                    <div className="px-group">
                      {(['auto', 'quad', 'square', 'round'] as const).map(cs => {
                        const raw = selCustom ? selCustom.cutShape : selOv.cutShape
                        const cur = raw ?? 'auto'
                        const nextVal = cs === 'auto' ? undefined : cs
                        return (
                          <button
                            key={cs}
                            type="button"
                            data-active={cur === cs ? 'true' : 'false'}
                            onClick={() => (selCustom ? updateCustom(selCustom.id, { cutShape: nextVal }) : updateOverride(activeSelectedId, { cutShape: nextVal }))}
                            className="px-1.5 py-0.5 text-[11px] font-semibold"
                          >
                            {cs}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <SliderRow
                    label="Strength"
                    value={selCustom ? selCustom.cutAlpha : selOv.cutAlpha ?? selBase?.cutAlpha ?? 0.8}
                    min={0}
                    max={1}
                    step={0.02}
                    onChange={v => (selCustom ? updateCustom(selCustom.id, { cutAlpha: v }) : updateOverride(activeSelectedId, { cutAlpha: v }))}
                  />
                  <SliderRow
                    label="Size"
                    value={selCustom ? selCustom.cutScale ?? 1 : selOv.cutScale ?? selBase?.cutScale ?? 1}
                    min={0.3}
                    max={2.4}
                    step={0.05}
                    suffix="×"
                    onChange={v => (selCustom ? updateCustom(selCustom.id, { cutScale: v }) : updateOverride(activeSelectedId, { cutScale: v }))}
                  />
                  <SliderRow
                    label="Softness"
                    value={selCustom ? selCustom.cutSoftness ?? 0.58 : selOv.cutSoftness ?? selBase?.cutSoftness ?? 0.58}
                    min={0}
                    max={1}
                    step={0.02}
                    onChange={v => (selCustom ? updateCustom(selCustom.id, { cutSoftness: v }) : updateOverride(activeSelectedId, { cutSoftness: v }))}
                  />
                </div>

                <div className="space-y-1.5 border-t border-[var(--px-ink)]/20 pt-2">
                  <SliderRow
                    label="Soft Glow"
                    value={selCustom ? selCustom.tintAlpha : selOv.tintAlpha ?? selBase?.tintAlpha ?? 0.2}
                    min={0}
                    max={0.8}
                    step={0.02}
                    onChange={v => (selCustom ? updateCustom(selCustom.id, { tintAlpha: v }) : updateOverride(activeSelectedId, { tintAlpha: v }))}
                  />
                  <SliderRow
                    label="Dot Scale"
                    value={selCustom ? selCustom.dotScale : selOv.dotScale ?? selBase?.dotScale ?? 0.8}
                    min={0}
                    max={2}
                    step={0.05}
                    onChange={v => (selCustom ? updateCustom(selCustom.id, { dotScale: v }) : updateOverride(activeSelectedId, { dotScale: v }))}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <label className="flex items-center gap-1.5 font-semibold">
                    Inner
                    <input
                      type="color"
                      value={selCustom ? selCustom.innerHex : selOv.innerHex ?? selActive?.innerHex ?? '#fff9c4'}
                      onChange={e => (selCustom ? updateCustom(selCustom.id, { innerHex: e.target.value }) : updateOverride(activeSelectedId, { innerHex: e.target.value }))}
                      className="h-6 w-8 cursor-pointer border border-[var(--px-ink)]"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold">
                    Outer
                    <input
                      type="color"
                      value={selCustom ? selCustom.outerHex : selOv.outerHex ?? selActive?.outerHex ?? '#ffaa33'}
                      onChange={e => (selCustom ? updateCustom(selCustom.id, { outerHex: e.target.value }) : updateOverride(activeSelectedId, { outerHex: e.target.value }))}
                      className="h-6 w-8 cursor-pointer border border-[var(--px-ink)]"
                    />
                  </label>
                </div>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  )
}
