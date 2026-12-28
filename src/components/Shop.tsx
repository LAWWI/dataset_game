import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'
import { CAT_TH, ROOM_BY_ID, type Category, type Product, type Shops, type Spot } from '../game/catalog'
import { STAT_KEYS, STAT_META, itemStats, previewStatDelta, type ItemStats } from '../game/homeStats'
import { creditOf } from '../game/photos'
import type { Mood, PaletteName, ThemeStyle } from '../game/pixel/core'
import { buildItemSprite } from '../game/pixel/itemSprites'
import { ITEM_COLOR_SWATCHES } from '../game/pixel/palettes'
import type { HomeType } from '../game/pixel/plans'
import { KIND_TH, type SpeakerKind } from '../game/products'
import type { ViewEv, Visit } from '../game/record'
import { CompareModal } from './CompareModal'
import { Dollhouse } from './Dollhouse'
import { ProductArt } from './ProductArt'
import { StatBars } from './ui'

/** Milliseconds on the page clock; read only in event handlers. */
const clock = () => performance.now()
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`
type Sort = 'rec' | 'asc' | 'desc'
type PriceTier = 'all' | 'u3' | '3to10' | '10to25' | 'o25'
const SORT_TH: Record<Sort, string> = { rec: 'แนะนำ', asc: 'ราคาต่ำไปสูง', desc: 'ราคาสูงไปต่ำ' }
const KINDS: SpeakerKind[] = ['portable', 'desktop', 'theater']
const KIND_SHORT: Record<SpeakerKind, string> = { portable: 'พกพา', desktop: 'ตั้งโต๊ะ', theater: 'โฮมเธียเตอร์' }
const PRICE_TIERS: readonly { id: PriceTier; label: string; min: number; max: number }[] = [
  { id: 'all', label: 'ทั้งหมด', min: 0, max: Infinity },
  { id: 'u3', label: '≤ ฿3,000', min: 0, max: 3000 },
  { id: '3to10', label: '฿3k–฿10k', min: 3001, max: 10000 },
  { id: '10to25', label: '฿10k–฿25k', min: 10001, max: 25000 },
  { id: 'o25', label: '> ฿25k', min: 25001, max: Infinity },
]
const MOOD_OPTS: readonly [Mood, string][] = [
  ['day', '☀️ กลางวัน'],
  ['golden', '🌅 เย็น'],
  ['night', '🌙 กลางคืน'],
]
const MAX_SEARCH = 10
/** Products per page in the list; "แสดงเพิ่ม" adds another page. Only what is on screen counts as seen. */
export const PAGE_SIZE = 12

/** Crisp 1:1 pixel sprite preview rendered via buildItemSprite (with jsdom-safe fillRect fallback). */
function ItemSpritePreview({ product, mood, color }: { product: Product; mood: Mood; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const spr = useMemo(() => buildItemSprite(product, mood, color || undefined), [product, mood, color])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext?.('2d')
    if (!ctx) return
    if (cv.width !== spr.w || cv.height !== spr.h) {
      cv.width = spr.w
      cv.height = spr.h
    }
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, spr.w, spr.h)
    if (typeof ImageData !== 'undefined') {
      const img = ctx.createImageData(spr.w, spr.h)
      const data = img.data
      for (let i = 0; i < spr.buf.length; i++) {
        const hex = spr.buf[i]
        if (!hex) continue
        const n = parseInt(hex.slice(1), 16)
        const o = i * 4
        data[o] = (n >> 16) & 255
        data[o + 1] = (n >> 8) & 255
        data[o + 2] = n & 255
        data[o + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      return
    }
    for (let y = 0; y < spr.h; y++) {
      for (let x = 0; x < spr.w; x++) {
        const hex = spr.buf[y * spr.w + x]
        if (hex) {
          ctx.fillStyle = hex
          ctx.fillRect(x, y, 1, 1)
        }
      }
    }
  }, [spr])

  return (
    <canvas
      ref={ref}
      width={spr.w}
      height={spr.h}
      data-sprite-preview={product.id}
      className="px-canvas block h-full w-full object-contain"
      aria-label={`สไปรต์พิกเซล ${product.name}`}
    />
  )
}

/**
 * Verdict Mall: the in-game online store for one spot. Styled with crisp pixel-art borders and hard shadows
 * to match the dollhouse. Everything the person does is logged into one Visit, handed back when the store closes.
 */
export function Shop({
  spot,
  spotZone,
  roomLabel,
  tabs,
  placed,
  allPlaced,
  index,
  total,
  since,
  homeType = 'house',
  mood = 'day',
  palette = 'teal',
  theme = 'japandi',
  lightsOn = true,
  itemColors = {},
  wished: wishedProp,
  onToggleWish,
  compareIds: compareProp,
  onToggleCompare,
  onRemoveCompare,
  onClearCompare,
  onClose,
}: {
  spot: Spot
  /** Actual zone id in the dollhouse (e.g. 'patio' or 'outdoor'); defaults to spot.room. */
  spotZone?: string
  /** Display name of the zone (e.g. 'สนามหลังบ้าน', 'ระเบียงห้อง'). */
  roomLabel?: string
  tabs: Shops[string]
  /** What is at this spot now (null if empty). */
  placed: string | null
  /** All placed items across the home (used for live Dollhouse preview). */
  allPlaced?: Record<string, string>
  index: Record<string, Product>
  /** What the player has bought in the whole home so far (no limit since 3.2.0). */
  total: number
  /** clock() when the game started, for visit times. */
  since: RefObject<number>
  homeType?: HomeType
  mood?: Mood
  palette?: PaletteName
  theme?: ThemeStyle
  lightsOn?: boolean
  itemColors?: Record<string, string>
  wished?: string[]
  onToggleWish?: (id: string) => void
  compareIds?: string[]
  onToggleCompare?: (id: string) => void
  onRemoveCompare?: (id: string) => void
  onClearCompare?: () => void
  onClose: (visit: Visit, result: { bought: string | null; removed: boolean; color?: string }) => void
}) {
  const cats = spot.cats.filter(c => tabs[c]?.length)
  const [tab, setTab] = useState<Category>(cats[0])
  const [open, setOpen] = useState<Product | null>(null)
  const [paying, setPaying] = useState(false)
  const [query, setQuery] = useState('')
  const [applied, setApplied] = useState('')
  const [kind, setKind] = useState<SpeakerKind | 'all'>('all')
  const [brand, setBrand] = useState('all')
  const [price, setPrice] = useState<PriceTier>('all')
  const [sort, setSort] = useState<Sort>('rec')
  const [pages, setPages] = useState(1)
  // UI-only extras (never logged to Supabase or Visit)
  const [localWished, setLocalWished] = useState<string[]>([])
  const [localCompare, setLocalCompare] = useState<string[]>([])
  const [wishOnly, setWishOnly] = useState(false)
  const [showCompare, setShowCompare] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [previewMood, setPreviewMood] = useState<Mood>(mood)
  const [chosenColor, setChosenColor] = useState('')
  const openedAt = useRef(0)
  const startedAt = useRef(0)
  const log = useRef<{ tabs: Category[]; shown: string[]; views: ViewEv[]; search: string[]; filters: string[]; checkouts: string[] }>(
    { tabs: [], shown: [], views: [], search: [], filters: [], checkouts: [] })
  const page = useRef<HTMLDivElement>(null)

  const wished = wishedProp ?? localWished
  const compareIds = compareProp ?? localCompare
  const resolvedZone = spotZone ?? spot.room
  const resolvedAllPlaced = useMemo(() => allPlaced ?? (placed ? { [spot.id]: placed } : {}), [allPlaced, placed, spot.id])
  const previewPlaced = useMemo(() => (open ? { ...resolvedAllPlaced, [spot.id]: open.id } : resolvedAllPlaced), [resolvedAllPlaced, spot.id, open])
  const previewColors = useMemo(() => {
    const copy = { ...itemColors }
    if (chosenColor) copy[spot.id] = chosenColor
    else delete copy[spot.id]
    return copy
  }, [itemColors, spot.id, chosenColor])
  const openDelta = useMemo(
    () => (open ? previewStatDelta(resolvedAllPlaced, index, spot.id, open, chosenColor, itemColors, homeType) : null),
    [open, resolvedAllPlaced, index, spot.id, chosenColor, itemColors, homeType],
  )

  const all = useMemo(() => tabs[tab] ?? [], [tabs, tab])
  const brands = useMemo(() => [...new Set(all.map(p => p.brand))].sort((a, b) => a.localeCompare(b)), [all])
  const priceBand = PRICE_TIERS.find(t => t.id === price) ?? PRICE_TIERS[0]
  const list = useMemo(() => {
    const q = applied.trim().toLowerCase()
    const out = all.filter(p => (kind === 'all' || p.kind === kind)
      && (brand === 'all' || p.brand === brand)
      && p.thb >= priceBand.min && p.thb <= priceBand.max
      && (!wishOnly || wished.includes(p.id))
      && (!q || `${p.name} ${p.brand} ${p.blurb} ${p.specs.join(' ')}`.toLowerCase().includes(q)))
    return sort === 'rec' ? out : [...out].sort((a, b) => (sort === 'asc' ? a.thb - b.thb : b.thb - a.thb) || a.name.localeCompare(b.name))
  }, [all, applied, kind, brand, priceBand, wishOnly, wished, sort])

  useEffect(() => { startedAt.current = clock() }, [])
  // every tab looked at, and every product the list shows (after search, filters and sorting), counts as seen
  useEffect(() => {
    const L = log.current
    if (!L.tabs.includes(tab)) L.tabs.push(tab)
  }, [tab])
  const visible = useMemo(() => list.slice(0, pages * PAGE_SIZE), [list, pages])
  // products like the one opened, shown under it (same kind of speaker, or same category)
  const similar = useMemo(() => open ? all.filter(p => p.id !== open.id && (open.kind ? p.kind === open.kind : true)).slice(0, 4) : [], [all, open])
  useEffect(() => {
    const L = log.current
    for (const p of [...(open ? similar : visible)]) if (!L.shown.includes(p.id)) L.shown.push(p.id)
  }, [visible, similar, open])
  useEffect(() => { page.current?.scrollTo?.(0, 0); page.current?.focus({ preventScroll: true }) }, [open, tab, paying])
  // keyboard: focus stays inside the store while it is open, and goes back to where it was when it closes
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    return () => { before?.focus?.({ preventScroll: true }) }
  }, [])
  const trapTab = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !page.current) return
    const scope = page.current.querySelector<HTMLElement>('[data-compare-modal], [data-room-preview]') ?? page.current
    const f = [...scope.querySelectorAll<HTMLElement>('button:not([disabled]), input, select, a[href]')]
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === scope || !scope.contains(document.activeElement))) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && (document.activeElement === last || !scope.contains(document.activeElement))) { e.preventDefault(); first.focus() }
  }

  const note = (f: string) => { log.current.filters.push(f) }
  const logSearch = (q: string) => {
    const w = q.trim().slice(0, 40)
    const S = log.current.search
    if (w && S[S.length - 1] !== w && S.length < MAX_SEARCH) S.push(w)
  }
  const submitSearch = (e: FormEvent) => { e.preventDefault(); if (open) closeProduct(); logSearch(query); setApplied(query); setPages(1) }
  const clearSearch = () => { setQuery(''); setApplied(''); setPages(1) }
  const resetFilters = () => { setQuery(''); setApplied(''); setKind('all'); setBrand('all'); setPrice('all'); setWishOnly(false); setPages(1) }
  const switchTab = (c: Category) => { if (open) closeProduct(); setTab(c); setKind('all'); setBrand('all'); setPrice('all'); setPages(1) }
  const pickKind = (k: SpeakerKind | 'all') => { setKind(k); setPages(1); note(`kind:${k}`) }
  const pickBrand = (b: string) => { setBrand(b); setPages(1); note(`brand:${b}`) }
  const pickPrice = (t: PriceTier) => { setPrice(t); setPages(1); note(`price:${t}`) }
  const pickSort = (x: Sort) => { setSort(x); setPages(1); note(`sort:${x}`) }
  const more = () => { setPages(n => n + 1); note('more') }

  const endView = () => {
    if (!open) return
    log.current.views.push({ item: open.id, ms: Math.round(clock() - openedAt.current), t: Math.round((openedAt.current - since.current) / 1000) })
  }
  const closeProduct = () => { endView(); setOpen(null); setPaying(false); setShowPreview(false) }
  const openProduct = (p: Product) => {
    endView()
    openedAt.current = clock()
    setOpen(p)
    setPaying(false)
    setShowPreview(false)
    setPreviewMood(mood)
    setChosenColor(placed === p.id ? (itemColors[spot.id] ?? '') : '')
  }
  const toCheckout = (p: Product) => { log.current.checkouts.push(p.id); setShowPreview(false); setPaying(true) }
  const toggleWish = (id: string) => {
    if (onToggleWish) onToggleWish(id)
    else setLocalWished(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }
  const toggleCompare = (id: string) => {
    if (onToggleCompare) onToggleCompare(id)
    else setLocalCompare(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev)
  }
  const removeCompare = (id: string) => {
    if (onRemoveCompare) onRemoveCompare(id)
    else if (onToggleCompare) onToggleCompare(id)
    else setLocalCompare(prev => prev.filter(x => x !== id))
  }
  const clearCompare = () => {
    if (onClearCompare) onClearCompare()
    else setLocalCompare([])
  }
  const finish = (bought: string | null, removed: boolean, color?: string) => {
    endView()
    if (query.trim() && query !== applied) logSearch(query)
    const L = log.current
    onClose({
      spot: spot.id, room: spot.room, t: Math.round((startedAt.current - since.current) / 1000), ms: Math.round(clock() - startedAt.current),
      tabs: [...L.tabs], shown: [...L.shown], views: [...L.views], bought,
      removed: (bought && placed && placed !== bought) || removed ? placed : null,
      ...(L.search.length ? { search: [...L.search] } : {}),
      ...(L.filters.length ? { filters: [...L.filters] } : {}),
      ...(L.checkouts.length ? { checkouts: [...L.checkouts] } : {}),
    }, { bought, removed, ...(bought && color !== undefined ? { color } : {}) })
  }
  // Escape steps back: compare → preview → checkout → product → close the store
  const onEscape = useRef(() => {})
  useEffect(() => {
    onEscape.current = () => {
      if (showCompare) setShowCompare(false)
      else if (showPreview) setShowPreview(false)
      else if (paying) setPaying(false)
      else if (open) closeProduct()
      else finish(null, false)
    }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onEscape.current() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const current = placed ? index[placed] : undefined
  const room = roomLabel ?? ROOM_BY_ID[spot.room].name
  const isSpeakerTab = tab === 'speaker'
  const hasActiveFilters = Boolean(applied.trim()) || kind !== 'all' || brand !== 'all' || price !== 'all' || wishOnly
  const noop = () => {}

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-ink/55 sm:p-4" role="dialog" aria-modal="true" aria-label={`ร้าน Verdict Mall สำหรับ${spot.name}`}>
      <div
        ref={page}
        tabIndex={-1}
        data-mood="day"
        onKeyDown={trapTab}
        className="anim-rise flex w-full max-w-5xl flex-col overflow-y-auto border-2 border-[var(--px-ink)] bg-[#f6f3ee] text-ink shadow-[5px_5px_0_#1f121d] outline-none"
        data-shop={spot.id}
      >
        <header className="sticky top-0 z-10 border-b-2 border-[var(--px-ink)] bg-[#24315e] px-3 pb-3 pt-3 text-white sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex shrink-0 items-center gap-2">
              <span className="flex size-9 items-center justify-center border-2 border-[var(--px-ink)] bg-[#ffc845] font-display text-lg font-bold text-[#24315e] shadow-[2px_2px_0_#1f121d]" aria-hidden="true">V</span>
              <span className="hidden font-display text-lg leading-none sm:block">Verdict<br /><span className="text-sm text-[#ffc845]">Mall</span></span>
            </div>
            <form className="flex min-w-0 flex-1 border-2 border-[var(--px-ink)] shadow-[2px_2px_0_#1f121d]" role="search" onSubmit={submitSearch}>
              <label className="sr-only" htmlFor="mall-search">ค้นหาสินค้า</label>
              <input
                id="mall-search"
                data-search
                value={query}
                onChange={e => setQuery(e.target.value)}
                maxLength={40}
                placeholder={`ค้นหา${CAT_TH[tab]} แบรนด์ หรือรุ่น`}
                className="min-h-11 w-full min-w-0 bg-white px-3 text-ink placeholder:text-ink/50 focus-visible:outline-none"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 border-l-2 border-[var(--px-ink)] bg-[#ffc845] px-4 font-bold text-[#24315e] hover:brightness-105"
              >
                ค้นหา
              </button>
            </form>
            <button
              type="button"
              className="hidden min-h-11 shrink-0 items-center gap-1 border-2 border-[var(--px-ink)] bg-[#fffaf0] px-3 text-xs font-bold text-ink shadow-[2px_2px_0_#1f121d] hover:bg-sun/30 sm:flex"
              onClick={() => finish(null, false)}
            >
              <span aria-hidden="true">←</span> กลับห้อง
            </button>
            <button
              type="button"
              className="flex size-11 shrink-0 items-center justify-center border-2 border-[var(--px-ink)] bg-[#ff6b4a] text-lg font-bold text-white shadow-[2px_2px_0_#1f121d] hover:brightness-105"
              onClick={() => finish(null, false)}
              aria-label="ปิดร้าน"
            >
              ✕
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-white/90">ส่งไปที่: <b className="text-[#ffc845]">{spot.name}</b> · {room}</span>
            <span className="border-2 border-[var(--px-ink)] bg-[#fffaf0] px-3 py-0.5 font-bold text-[#24315e] shadow-[2px_2px_0_#1f121d]" data-total>
              ยอดซื้อรวม {baht(total)}
            </span>
          </div>
        </header>

        {paying && open ? (
          <Checkout
            p={open}
            spot={spot}
            room={room}
            total={total}
            current={current}
            selectedColor={chosenColor}
            mood={previewMood}
            statDelta={openDelta?.delta}
            onBack={() => setPaying(false)}
            onConfirm={() => finish(open.id, false, chosenColor)}
          />
        ) : open ? (
          <article className="p-4 sm:p-6" data-product={open.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className="px-btn min-h-11 px-3 text-sm font-bold text-[#24315e]"
                onClick={closeProduct}
              >
                <span aria-hidden="true">← </span>กลับไปดูสินค้าอื่น
              </button>
              <p className="text-xs font-medium text-ink/70" aria-label="ตำแหน่งในร้าน">
                Verdict Mall › {room} › {CAT_TH[open.cat]}{open.kind ? ` › ${KIND_SHORT[open.kind]}` : ''}
              </p>
            </div>
            <div className="px-box mt-3 grid gap-5 p-4 sm:grid-cols-[1fr_1.15fr] sm:p-6">
              <div className="flex flex-col gap-3">
                <div className="flex aspect-square items-center justify-center border-2 border-[var(--px-ink)] p-6 shadow-[3px_3px_0_#1f121d]" style={{ background: `${open.tone}1a` }}>
                  <div className="size-full max-w-72"><ProductArt p={open} big /></div>
                </div>
                <div className="flex items-center gap-3 border-2 border-[var(--px-ink)] bg-[#f3e4cd] p-2.5 shadow-[2px_2px_0_#1f121d]">
                  <div className="size-16 shrink-0 border-2 border-[var(--px-ink)] bg-[#fffaf0] p-1">
                    <ItemSpritePreview product={open} mood={previewMood} color={chosenColor} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#24315e]">สไปรต์ในห้อง (Pixel)</p>
                    <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label="แสงตัวอย่างสไปรต์">
                      {MOOD_OPTS.map(([m, label]) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={previewMood === m}
                          onClick={() => setPreviewMood(m)}
                          className={`border border-[var(--px-ink)] px-1.5 py-0.5 text-[11px] font-bold ${
                            previewMood === m ? 'bg-[#24315e] text-white' : 'bg-[#fffaf0] text-ink hover:bg-sun/40'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {open.img && creditOf(open.id) ? (
                  <p className="text-xs text-ink/60" data-credit>ภาพ: {creditOf(open.id)!.author} · {creditOf(open.id)!.license}</p>
                ) : null}
              </div>

              <div className="flex flex-col">
                <p className="text-xs font-bold uppercase tracking-wide text-[#24315e]">{open.brand}</p>
                <h3 className="mt-1 font-display text-2xl leading-snug text-ink">{open.name}</h3>
                {open.kind ? (
                  <p className="mt-2 inline-block w-fit border-2 border-[var(--px-ink)] bg-[#24315e] px-2.5 py-0.5 text-xs font-bold text-white">
                    {KIND_TH[open.kind]}
                  </p>
                ) : null}
                <p className="mt-3 font-display text-3xl text-coral">{baht(open.thb)}</p>
                <p className="mt-1 text-xs font-medium text-ink/70">ราคาโดยประมาณสำหรับในเกม</p>
                <p className="mt-3 leading-relaxed text-ink">{open.blurb}</p>

                <div className="mt-4 border-2 border-[var(--px-ink)] bg-[#fffaf0] p-3 shadow-[2px_2px_0_#1f121d]">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#24315e]">ค่าสเตตัสสินค้า</span>
                    {openDelta ? (
                      <span className="text-[11px] font-semibold text-ink/75">
                        ผลต่อบ้านของคุณ:{' '}
                        {STAT_KEYS.map((k, idx) => {
                          const d = openDelta.delta[k]
                          const s = d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '±0'
                          return (
                            <span key={k} className={d > 0 ? 'font-bold text-[#1f8a6f]' : d < 0 ? 'font-bold text-coral' : ''}>
                              {idx > 0 ? ' · ' : ''}
                              {STAT_META[k].label} {s}
                            </span>
                          )
                        })}
                      </span>
                    ) : null}
                  </div>
                  <StatBars stats={itemStats(open)} max={10} showThai />
                </div>

                <div className="mt-4 border-2 border-[var(--px-ink)] bg-[#f3e4cd] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">เลือกสีในห้อง</span>
                    <span className="text-[11px] font-semibold text-[#5e4453]">
                      {ITEM_COLOR_SWATCHES.find(s => s.hex === chosenColor)?.label ?? 'สีเดิม'}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`เลือกสี${open.name}`}>
                    {ITEM_COLOR_SWATCHES.map(sw => {
                      const active = chosenColor === sw.hex
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          data-swatch={sw.id}
                          aria-label={`สี${sw.label}`}
                          aria-pressed={active}
                          onClick={() => setChosenColor(sw.hex)}
                          className={`flex min-h-9 items-center gap-1.5 border-2 border-[var(--px-ink)] px-2 text-xs font-semibold transition ${
                            active ? 'bg-sun text-ink shadow-[2px_2px_0_#1f121d]' : 'bg-white text-ink hover:bg-sun/25'
                          }`}
                        >
                          <span
                            className="size-3.5 shrink-0 border border-[var(--px-ink)]"
                            style={{ background: sw.hex || open.tone || '#299ead' }}
                            aria-hidden="true"
                          />
                          {sw.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <li className="border-2 border-[var(--px-ink)] bg-[#f6f3ee] p-2"><b className="block text-sm text-[#24315e]">ส่งฟรี</b>ถึง{room}</li>
                  <li className="border-2 border-[var(--px-ink)] bg-[#f6f3ee] p-2"><b className="block text-sm text-[#24315e]">รุ่นจริง</b>ข้อมูลจำเพาะแท้</li>
                  <li className="border-2 border-[var(--px-ink)] bg-[#f6f3ee] p-2"><b className="block text-sm text-[#24315e]">เปลี่ยนได้</b>ทุกเมื่อในเกม</li>
                </ul>

                <div className="sticky bottom-0 -mx-4 mt-5 flex flex-col gap-2.5 border-t-2 border-[var(--px-ink)] bg-[#fffaf0] px-4 py-3 sm:static sm:mx-0 sm:mt-auto sm:border-0 sm:bg-transparent sm:p-0 sm:pt-5">
                  <button
                    type="button"
                    className="px-btn min-h-11 px-4 text-sm font-bold"
                    onClick={() => setShowPreview(true)}
                  >
                    👁 ลองวางในห้อง ({spot.name})
                  </button>
                  {placed === open.id ? (
                    <div className="flex flex-col gap-2 border-2 border-[var(--px-ink)] bg-mint/20 p-3 text-sm">
                      <p className="font-semibold text-ink">ชิ้นนี้วางอยู่ที่{spot.name}แล้ว</p>
                      {(itemColors[spot.id] ?? '') !== chosenColor ? (
                        <button
                          type="button"
                          className="px-btn min-h-10 bg-sun! px-4 text-xs font-bold text-ink!"
                          onClick={() => finish(open.id, false, chosenColor)}
                        >
                          บันทึกสีใหม่
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="px-btn min-h-12 bg-coral! px-6 text-base font-bold text-white!"
                      onClick={() => toCheckout(open)}
                    >
                      ซื้อเลย
                    </button>
                  )}
                </div>
              </div>
            </div>

            <section className="px-box mt-4 p-4 sm:p-6">
              <h4 className="font-display text-lg text-ink">ข้อมูลจำเพาะ</h4>
              <table className="mt-2 w-full border-2 border-[var(--px-ink)] bg-white text-sm text-ink">
                <tbody>
                  {open.table.map(([k, v], i) => (
                    <tr key={`${k}${i}`} className="border-t-2 border-[var(--px-ink)] first:border-t-0">
                      <th scope="row" className="w-2/5 bg-[#f3e4cd] px-3 py-2 text-left font-bold text-ink">{k}</th>
                      <td className="border-l border-[var(--px-ink)]/25 px-3 py-2">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {open.isSpeaker ? <p className="mt-3 text-xs text-ink/65">ข้อมูลจำเพาะสรุปจากที่ผู้ผลิตประกาศไว้ บางรุ่นอาจต่างกันตามล็อตหรือประเทศที่ขาย</p> : null}
            </section>

            {similar.length ? (
              <section className="mt-4" aria-label="สินค้าที่คล้ายกัน">
                <h4 className="font-display text-lg text-ink">{open.kind ? `${KIND_TH[open.kind]}รุ่นอื่น` : `${CAT_TH[open.cat]}ชิ้นอื่น`}</h4>
                <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {similar.map(p => (
                    <li key={p.id}>
                      <Card
                        p={p}
                        placed={placed}
                        wished={wished.includes(p.id)}
                        compared={compareIds.includes(p.id)}
                        compareDisabled={compareIds.length >= 2 && !compareIds.includes(p.id)}
                        onToggleWish={() => toggleWish(p.id)}
                        onToggleCompare={() => toggleCompare(p.id)}
                        onOpen={openProduct}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        ) : (
          <section className="p-3 sm:p-6">
            {current ? (
              <div className="px-box mb-3 flex flex-wrap items-center gap-3 p-3">
                <div className="size-12 shrink-0 border-2 border-[var(--px-ink)] p-1" style={{ background: `${current.tone}22` }}><ProductArt p={current} /></div>
                <p className="min-w-0 flex-1 text-sm">ตอนนี้วางอยู่: <b>{current.name}</b> · ซื้อชิ้นใหม่จะเปลี่ยนแทนชิ้นเดิม</p>
                <button
                  type="button"
                  className="px-btn min-h-11 px-4 text-sm font-bold text-ink"
                  onClick={() => finish(null, true)}
                >
                  เอาออก
                </button>
              </div>
            ) : null}

            <div className="mb-3 flex items-center gap-3 border-2 border-[var(--px-ink)] bg-[#24315e] p-4 text-white shadow-[3px_3px_0_#1f121d]">
              <div className="flex-1">
                <p className="font-display text-lg leading-tight">ของแต่ง{room} · {spot.name}</p>
                <p className="mt-1 text-xs text-white/85 sm:text-sm">รุ่นจริงจากแบรนด์ดัง ส่งฟรีในเกม ซื้อและเปลี่ยนได้ไม่จำกัด</p>
              </div>
              <span className="hidden border-2 border-[var(--px-ink)] bg-[#ffc845] px-3 py-1 text-xs font-bold text-[#24315e] shadow-[2px_2px_0_#1f121d] sm:block">
                {cats.map(c => CAT_TH[c]).join(' · ')}
              </span>
            </div>

            {cats.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="หมวดสินค้า">
                {cats.map(c => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={tab === c}
                    onClick={() => switchTab(c)}
                    data-tab={c}
                    className={`min-h-11 shrink-0 border-2 border-[var(--px-ink)] px-4 text-sm font-bold shadow-[2px_2px_0_#1f121d] ${
                      tab === c ? 'bg-[#24315e] text-white' : 'bg-[#fffaf0] text-ink hover:bg-sun/30'
                    }`}
                  >
                    {CAT_TH[c]}
                  </button>
                ))}
              </div>
            ) : null}

            {isSpeakerTab ? (
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="ประเภทลำโพง">
                {(['all', ...KINDS] as const).map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => pickKind(k)}
                    aria-pressed={kind === k}
                    data-kind={k}
                    className={`min-h-10 shrink-0 border-2 border-[var(--px-ink)] px-3.5 text-sm font-semibold shadow-[2px_2px_0_#1f121d] ${
                      kind === k ? 'bg-[#ffc845] text-[#24315e]' : 'bg-[#fffaf0] text-ink hover:bg-sun/25'
                    }`}
                  >
                    {k === 'all' ? 'ทั้งหมด' : KIND_SHORT[k]}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="ช่วงราคา">
              <span className="mr-1 text-xs font-bold text-ink/75">งบราคา:</span>
              {PRICE_TIERS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  data-price={t.id}
                  aria-pressed={price === t.id}
                  onClick={() => pickPrice(t.id)}
                  className={`min-h-9 shrink-0 border-2 border-[var(--px-ink)] px-2.5 text-xs font-bold shadow-[2px_2px_0_#1f121d] ${
                    price === t.id ? 'bg-coral text-white' : 'bg-[#fffaf0] text-ink hover:bg-sun/25'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2">
                <span className="font-semibold text-ink/80">แบรนด์</span>
                <select
                  value={brand}
                  onChange={e => pickBrand(e.target.value)}
                  data-brand
                  className="min-h-11 border-2 border-[var(--px-ink)] bg-[#fffaf0] px-3 font-semibold text-ink shadow-[2px_2px_0_#1f121d]"
                >
                  <option value="all">ทุกแบรนด์</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <span className="font-semibold text-ink/80">เรียงตาม</span>
                <select
                  value={sort}
                  onChange={e => pickSort(e.target.value as Sort)}
                  data-sort
                  className="min-h-11 border-2 border-[var(--px-ink)] bg-[#fffaf0] px-3 font-semibold text-ink shadow-[2px_2px_0_#1f121d]"
                >
                  {(Object.keys(SORT_TH) as Sort[]).map(x => <option key={x} value={x}>{SORT_TH[x]}</option>)}
                </select>
              </label>
              <button
                type="button"
                aria-pressed={wishOnly}
                data-active={wishOnly ? 'true' : 'false'}
                onClick={() => { setWishOnly(w => !w); setPages(1) }}
                className="px-btn min-h-11 px-3 font-bold"
              >
                ♥ ที่ชอบ ({wished.length})
              </button>
              {compareIds.length > 0 ? (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowCompare(true)}
                    disabled={compareIds.length < 2}
                    className="px-btn min-h-11 bg-sun! px-3 font-bold text-ink! disabled:opacity-50"
                  >
                    เปรียบเทียบ ({compareIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={clearCompare}
                    aria-label="ล้างรายการเปรียบเทียบ"
                    className="px-btn min-h-11 px-2.5 text-xs font-bold text-ink"
                  >
                    ล้าง
                  </button>
                </div>
              ) : null}
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-btn min-h-11 px-3 text-xs font-bold text-[#24315e]"
                >
                  ↺ ล้างตัวกรอง
                </button>
              ) : null}
            </div>

            <p className="mt-3 text-sm font-medium text-ink/75" role="status">
              {applied ? <>ผลการค้นหา “{applied}” · </> : null}
              {CAT_TH[tab]} {list.length} รายการ{list.length > visible.length ? ` · แสดง ${visible.length}` : ''}
              {applied ? <> · <button type="button" className="font-bold underline" onClick={clearSearch}>ล้างคำค้น</button></> : null}
            </p>

            {list.length ? (
              <>
                <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {visible.map(p => (
                    <li key={p.id}>
                      <Card
                        p={p}
                        placed={placed}
                        wished={wished.includes(p.id)}
                        compared={compareIds.includes(p.id)}
                        compareDisabled={compareIds.length >= 2 && !compareIds.includes(p.id)}
                        onToggleWish={() => toggleWish(p.id)}
                        onToggleCompare={() => toggleCompare(p.id)}
                        onOpen={openProduct}
                      />
                    </li>
                  ))}
                </ul>
                {list.length > visible.length ? (
                  <button
                    type="button"
                    className="px-btn mx-auto mt-5 flex min-h-11 items-center px-6 text-sm font-bold text-[#24315e]"
                    onClick={more}
                  >
                    แสดงเพิ่ม ({list.length - visible.length} รายการ)
                  </button>
                ) : null}
              </>
            ) : wishOnly && wished.length === 0 ? (
              <div className="px-box mt-4 p-5 text-center text-sm">
                <p className="font-bold text-ink">ยังไม่มีสินค้าที่กดถูกใจ</p>
                <p className="mt-1 text-ink/70">กดปุ่ม ♡ บนการ์ดสินค้าเพื่อเก็บรายการที่ชอบไว้ดูเทียบทีหลังได้แม้ปิดร้านไปแล้ว</p>
                <button
                  type="button"
                  onClick={() => { setWishOnly(false); setPages(1) }}
                  className="px-btn mt-3 min-h-10 bg-sun! px-4 text-xs font-bold text-ink!"
                >
                  ดูสินค้าทั้งหมด
                </button>
              </div>
            ) : (
              <div className="px-box mt-4 p-4 text-sm">
                <p>
                  {wishOnly
                    ? 'ไม่พบสินค้าที่ถูกใจซึ่งตรงกับตัวกรองปัจจุบัน ลองเปลี่ยนตัวกรองหรือกด “↺ ล้างตัวกรอง” ด้านบน'
                    : 'ไม่พบสินค้าที่ตรงกับคำค้นหรือตัวกรอง ลองเปลี่ยนคำค้นหรือกด “↺ ล้างตัวกรอง” ด้านบน'}
                </p>
              </div>
            )}

            <button
              type="button"
              className="mt-5 min-h-11 text-sm font-semibold text-ink/75 underline"
              onClick={() => finish(null, false)}
            >
              ปิดร้าน ไม่ซื้อตอนนี้
            </button>
          </section>
        )}

        {showCompare && compareIds.length >= 2 ? (
          <CompareModal
            items={compareIds.map(id => index[id]).filter(Boolean)}
            onRemove={id => {
              const next = compareIds.filter(x => x !== id)
              removeCompare(id)
              if (next.length < 2) setShowCompare(false)
            }}
            onClose={() => setShowCompare(false)}
          />
        ) : null}

        {showPreview && open ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 p-3"
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-title"
            data-room-preview
          >
            <div className="px-box anim-rise w-full max-w-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 id="preview-title" className="font-display text-lg text-ink">ลองวางใน{spot.name}</h3>
                  <p className="text-xs font-medium text-ink/70">{room} · {open.name}</p>
                </div>
                <button
                  type="button"
                  className="px-btn flex size-11 items-center justify-center font-bold"
                  onClick={() => setShowPreview(false)}
                  aria-label="ปิดหน้าต่างตัวอย่าง"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3">
                <Dollhouse
                  interactive={false}
                  homeType={homeType}
                  mood={previewMood}
                  palette={palette}
                  theme={theme}
                  lightsOn={lightsOn}
                  focusedRoom={resolvedZone}
                  onFocusRoom={noop}
                  placed={previewPlaced}
                  index={index}
                  itemColors={previewColors}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="เวลาแสงในตัวอย่าง">
                  {MOOD_OPTS.map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={previewMood === m}
                      onClick={() => setPreviewMood(m)}
                      className={`min-h-9 border-2 border-[var(--px-ink)] px-2.5 text-xs font-bold shadow-[2px_2px_0_#1f121d] ${
                        previewMood === m ? 'bg-[#24315e] text-white' : 'bg-[#fffaf0] text-ink hover:bg-sun/30'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="สีในตัวอย่าง">
                  {ITEM_COLOR_SWATCHES.map(sw => (
                    <button
                      key={sw.id}
                      type="button"
                      title={sw.label}
                      aria-label={`สี${sw.label}`}
                      aria-pressed={chosenColor === sw.hex}
                      onClick={() => setChosenColor(sw.hex)}
                      className={`size-6 border-2 border-[var(--px-ink)] transition-transform ${
                        chosenColor === sw.hex ? 'scale-110 ring-2 ring-[#ffc845]' : 'hover:scale-110'
                      }`}
                      style={{ background: sw.hex || open.tone || '#299ead' }}
                    />
                  ))}
                </div>
              </div>

              <p className="mt-2.5 text-center text-xs text-ink/70">ตัวอย่างการวางจริงในห้องเท่านั้น ยังไม่ได้สั่งซื้อหรือชำระเงิน</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  className="px-btn min-h-11 flex-1 text-sm font-bold"
                  onClick={() => setShowPreview(false)}
                >
                  ปิดตัวอย่าง
                </button>
                {placed !== open.id ? (
                  <button
                    type="button"
                    className="px-btn min-h-11 flex-1 bg-coral! text-sm font-bold text-white!"
                    onClick={() => toCheckout(open)}
                  >
                    ซื้อชิ้นนี้เลย
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Card({
  p,
  placed,
  wished,
  compared,
  compareDisabled,
  onToggleWish,
  onToggleCompare,
  onOpen,
}: {
  p: Product
  placed: string | null
  wished: boolean
  compared: boolean
  compareDisabled: boolean
  onToggleWish: () => void
  onToggleCompare: () => void
  onOpen: (p: Product) => void
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden border-2 border-[var(--px-ink)] bg-white shadow-[3px_3px_0_#1f121d] transition hover:-translate-y-0.5">
      <button type="button" className="flex flex-1 flex-col text-left focus-visible:ring-2 focus-visible:ring-[#24315e]" onClick={() => onOpen(p)} data-item={p.id}>
        <div className="relative aspect-square w-full border-b-2 border-[var(--px-ink)] p-4" style={{ background: `${p.tone}1a` }}>
          <ProductArt p={p} />
          {p.kind ? <span className="absolute left-2 top-2 border border-[var(--px-ink)] bg-[#24315e] px-2 py-0.5 text-xs font-bold text-white">{KIND_SHORT[p.kind]}</span> : null}
        </div>
        <div className="flex flex-1 flex-col p-3">
          <span className="text-xs font-bold uppercase tracking-wide text-[#24315e]">{p.brand}</span>
          <span className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">{p.name}</span>
          <span className="mt-1 line-clamp-1 text-xs text-ink/70">{p.specs.join(' · ')}</span>
          {(() => {
            const st = itemStats(p)
            return (
              <span className="mt-2 flex flex-wrap gap-1" data-stat-summary={p.id}>
                {STAT_KEYS.map(k => (
                  <span
                    key={k}
                    title={`${STAT_META[k].label} (${STAT_META[k].labelTh}): ${st[k]}/10`}
                    className="inline-flex items-center gap-1 border border-[var(--px-ink)] bg-[#f6f3ee] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-ink"
                  >
                    <span className="size-1.5 shrink-0 border border-[var(--px-ink)]" style={{ background: STAT_META[k].color }} aria-hidden="true" />
                    {STAT_META[k].short} {st[k]}
                  </span>
                ))}
              </span>
            )
          })()}
          <span className="mt-auto flex items-end justify-between gap-2 pt-2">
            <span className="font-bold text-coral">{baht(p.thb)}</span>
            <span className="text-[11px] font-semibold text-[#1f8a6f]">ส่งฟรี</span>
          </span>
          {placed === p.id ? <span className="mt-1 text-xs font-bold text-[#1f8a6f]">วางอยู่แล้ว</span> : null}
        </div>
      </button>
      <div className="flex border-t-2 border-[var(--px-ink)] bg-[#f3e4cd]">
        <button
          type="button"
          data-wish={p.id}
          aria-pressed={wished}
          aria-label={wished ? `เอา ${p.name} ออกจากรายการที่ชอบ` : `เพิ่ม ${p.name} ในรายการที่ชอบ`}
          onClick={onToggleWish}
          className={`flex min-h-11 flex-1 items-center justify-center border-r-2 border-[var(--px-ink)] text-xs font-semibold ${
            wished ? 'bg-coral text-white' : 'text-ink hover:bg-white/60'
          }`}
        >
          {wished ? '♥ ชอบแล้ว' : '♡ ชอบ'}
        </button>
        <button
          type="button"
          data-compare={p.id}
          aria-pressed={compared}
          disabled={compareDisabled}
          aria-label={`เปรียบเทียบ ${p.name}`}
          onClick={onToggleCompare}
          className={`flex min-h-11 flex-1 items-center justify-center text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
            compared ? 'bg-sun text-ink' : 'text-ink hover:bg-white/60'
          }`}
        >
          {compared ? '✓ เทียบอยู่' : '⇄ เทียบ'}
        </button>
      </div>
    </div>
  )
}

function Checkout({ p, spot, room, total, current, selectedColor, mood, statDelta, onBack, onConfirm }: {
  p: Product
  spot: Spot
  room: string
  total: number
  current?: Product
  selectedColor?: string
  mood: Mood
  statDelta?: ItemStats
  onBack: () => void
  onConfirm: () => void
}) {
  const after = total - (current?.thb ?? 0) + p.thb
  const swatch = ITEM_COLOR_SWATCHES.find(s => s.hex === (selectedColor ?? ''))
  return (
    <section className="p-4 sm:p-6" data-checkout={p.id}>
      <h3 className="font-display text-2xl text-ink">ชำระเงิน</h3>
      <div className="px-box mt-3 flex items-center gap-3 p-3">
        <div className="size-16 shrink-0 border-2 border-[var(--px-ink)] p-1" style={{ background: `${p.tone}1a` }}><ProductArt p={p} /></div>
        <div className="size-14 shrink-0 border-2 border-[var(--px-ink)] bg-[#f3e4cd] p-1">
          <ItemSpritePreview product={p} mood={mood} color={selectedColor} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[#24315e]">{p.brand}</p>
          <p className="font-semibold leading-snug">{p.name}</p>
          {swatch ? <p className="text-xs text-ink/70">สีที่เลือก: {swatch.label}</p> : null}
        </div>
        <p className="font-display text-lg text-coral">{baht(p.thb)}</p>
      </div>
      <dl className="mt-3 border-2 border-[var(--px-ink)] bg-white text-sm shadow-[3px_3px_0_#1f121d]">
        <div className="flex justify-between gap-3 border-b-2 border-[var(--px-ink)] px-4 py-3"><dt className="font-semibold text-ink/75">ที่อยู่จัดส่ง</dt><dd className="text-right font-bold">{spot.name} · {room}</dd></div>
        <div className="flex justify-between gap-3 border-b-2 border-[var(--px-ink)] px-4 py-3"><dt className="font-semibold text-ink/75">ค่าส่ง</dt><dd className="font-bold text-[#1f8a6f]">ฟรี</dd></div>
        <div className="flex justify-between gap-3 border-b-2 border-[var(--px-ink)] px-4 py-3"><dt className="font-semibold text-ink/75">วิธีชำระ</dt><dd className="font-bold">ในเกม (ไม่ใช่เงินจริง)</dd></div>
        {statDelta ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--px-ink)] px-4 py-3">
            <dt className="font-semibold text-ink/75">ผลต่อสถิติบ้าน</dt>
            <dd className="flex flex-wrap gap-1.5">
              {STAT_KEYS.map(k => {
                const d = statDelta[k]
                const text = d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : '±0'
                return (
                  <span
                    key={k}
                    className={`border border-[var(--px-ink)] px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                      d > 0 ? 'bg-mint/25 text-[#145e4b]' : d < 0 ? 'bg-coral/20 text-[#9b2e17]' : 'bg-[#f6f3ee] text-ink/75'
                    }`}
                  >
                    {STAT_META[k].short} {text}
                  </span>
                )
              })}
            </dd>
          </div>
        ) : null}
        {current ? <div className="flex justify-between gap-3 border-b-2 border-[var(--px-ink)] px-4 py-3"><dt className="font-semibold text-ink/75">เปลี่ยนแทนชิ้นเดิม</dt><dd className="text-right">{current.name} −{baht(current.thb)}</dd></div> : null}
        <div className="flex justify-between gap-3 border-b-2 border-[var(--px-ink)] bg-[#f3e4cd] px-4 py-3"><dt className="font-bold text-ink">ยอดชำระ</dt><dd className="font-display text-xl text-coral">{baht(p.thb)}</dd></div>
        <div className="flex justify-between gap-3 px-4 py-3"><dt className="font-semibold text-ink/75">ยอดซื้อรวมทั้งบ้านหลังซื้อ</dt><dd className="font-bold">{baht(after)}</dd></div>
      </dl>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" className="px-btn min-h-12 flex-1 bg-coral! px-6 font-bold text-white!" onClick={onConfirm}>ยืนยันการสั่งซื้อ</button>
        <button type="button" className="px-btn min-h-11 flex-1 px-6 font-bold text-ink" onClick={onBack}>กลับไปหน้าสินค้า</button>
      </div>
    </section>
  )
}
