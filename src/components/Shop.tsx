import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'
import { CAT_TH, ROOM_BY_ID, type Category, type Product, type Shops, type Spot } from '../game/catalog'
import { KIND_TH, type SpeakerKind } from '../game/products'
import type { ViewEv, Visit } from '../game/record'
import { ProductArt } from './ProductArt'
import { CompareModal } from './CompareModal'
import { creditOf } from '../game/photos'

/** Milliseconds on the page clock; read only in event handlers. */
const clock = () => performance.now()
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`
type Sort = 'rec' | 'asc' | 'desc'
const SORT_TH: Record<Sort, string> = { rec: 'แนะนำ', asc: 'ราคาต่ำไปสูง', desc: 'ราคาสูงไปต่ำ' }
const KINDS: SpeakerKind[] = ['portable', 'desktop', 'theater']
const KIND_SHORT: Record<SpeakerKind, string> = { portable: 'พกพา', desktop: 'ตั้งโต๊ะ', theater: 'โฮมเธียเตอร์' }
const MAX_SEARCH = 10
/** Products per page in the list; "แสดงเพิ่ม" adds another page. Only what is on screen counts as seen. */
export const PAGE_SIZE = 12

/**
 * Verdict Mall: the in-game online store for one spot. It works like a real marketplace (search, category tabs,
 * filters by speaker kind and brand, sorting, a product page with a spec table, and a checkout step) but has its own
 * name and look. Everything the person does is logged into one Visit, handed back when the store closes.
 */
export function Shop({ spot, tabs, placed, index, total, since, onClose }: {
  spot: Spot
  tabs: Shops[string]
  /** What is at this spot now (null if empty). */
  placed: string | null
  index: Record<string, Product>
  /** What the player has bought in the whole home so far (no limit since 3.2.0). */
  total: number
  /** clock() when the game started, for visit times. */
  since: RefObject<number>
  onClose: (visit: Visit, result: { bought: string | null; removed: boolean }) => void
}) {
  const cats = spot.cats.filter(c => tabs[c]?.length)
  const [tab, setTab] = useState<Category>(cats[0])
  const [open, setOpen] = useState<Product | null>(null)
  const [paying, setPaying] = useState(false)
  const [query, setQuery] = useState('')
  const [applied, setApplied] = useState('')
  const [kind, setKind] = useState<SpeakerKind | 'all'>('all')
  const [brand, setBrand] = useState('all')
  const [sort, setSort] = useState<Sort>('rec')
  const [pages, setPages] = useState(1)
  // UI-only extras (never logged to Supabase or Visit)
  const [wished, setWished] = useState<string[]>([])
  const [wishOnly, setWishOnly] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const openedAt = useRef(0)
  const startedAt = useRef(0)
  const log = useRef<{ tabs: Category[]; shown: string[]; views: ViewEv[]; search: string[]; filters: string[]; checkouts: string[] }>(
    { tabs: [], shown: [], views: [], search: [], filters: [], checkouts: [] })
  const page = useRef<HTMLDivElement>(null)

  const all = useMemo(() => tabs[tab] ?? [], [tabs, tab])
  const brands = useMemo(() => [...new Set(all.map(p => p.brand))].sort((a, b) => a.localeCompare(b)), [all])
  const list = useMemo(() => {
    const q = applied.trim().toLowerCase()
    const out = all.filter(p => (kind === 'all' || p.kind === kind) && (brand === 'all' || p.brand === brand)
      && (!wishOnly || wished.includes(p.id))
      && (!q || `${p.name} ${p.brand} ${p.blurb} ${p.specs.join(' ')}`.toLowerCase().includes(q)))
    return sort === 'rec' ? out : [...out].sort((a, b) => (sort === 'asc' ? a.thb - b.thb : b.thb - a.thb) || a.name.localeCompare(b.name))
  }, [all, applied, kind, brand, wishOnly, wished, sort])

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
  const switchTab = (c: Category) => { if (open) closeProduct(); setTab(c); setKind('all'); setBrand('all'); setPages(1) }
  const pickKind = (k: SpeakerKind | 'all') => { setKind(k); setPages(1); note(`kind:${k}`) }
  const pickBrand = (b: string) => { setBrand(b); setPages(1); note(`brand:${b}`) }
  const pickSort = (x: Sort) => { setSort(x); setPages(1); note(`sort:${x}`) }
  const more = () => { setPages(n => n + 1); note('more') }

  const endView = () => {
    if (!open) return
    log.current.views.push({ item: open.id, ms: Math.round(clock() - openedAt.current), t: Math.round((openedAt.current - since.current) / 1000) })
  }
  const closeProduct = () => { endView(); setOpen(null); setPaying(false); setShowPreview(false) }
  const openProduct = (p: Product) => { endView(); openedAt.current = clock(); setOpen(p); setPaying(false); setShowPreview(false) }
  const toCheckout = (p: Product) => { log.current.checkouts.push(p.id); setPaying(true) }
  const toggleWish = (id: string) => setWished(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleCompare = (id: string) => setCompareIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev)
  const finish = (bought: string | null, removed: boolean) => {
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
    }, { bought, removed })
  }
  // Escape steps back: checkout → product → list → close the store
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
  const room = ROOM_BY_ID[spot.room].name
  const isSpeakerTab = tab === 'speaker'

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-ink/50 sm:p-4" role="dialog" aria-modal="true" aria-label={`ร้าน Verdict Mall สำหรับ${spot.name}`}>
      <div ref={page} tabIndex={-1} onKeyDown={trapTab} className="anim-rise flex w-full max-w-5xl flex-col overflow-y-auto border-2 border-[var(--px-ink)] bg-[#f6f3ee] shadow-[4px_4px_0_#1f121d] outline-none" data-shop={spot.id}>
        <header className="sticky top-0 z-10 bg-[#24315e] px-3 pb-3 pt-3 text-white sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex shrink-0 items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#ffc845] font-display text-lg text-[#24315e]" aria-hidden="true">V</span>
              <span className="hidden font-display text-lg leading-none sm:block">Verdict<br /><span className="text-sm text-[#ffc845]">Mall</span></span>
            </div>
            <form className="flex min-w-0 flex-1" role="search" onSubmit={submitSearch}>
              <label className="sr-only" htmlFor="mall-search">ค้นหาสินค้า</label>
              <input id="mall-search" data-search value={query} onChange={e => setQuery(e.target.value)} maxLength={40} placeholder={`ค้นหา${CAT_TH[tab]} แบรนด์ หรือรุ่น`}
                className="min-h-11 w-full min-w-0 rounded-l-full bg-white px-4 text-ink placeholder:text-ink/50" />
              <button type="submit" className="min-h-11 shrink-0 rounded-r-full bg-[#ffc845] px-4 font-semibold text-[#24315e]">ค้นหา</button>
            </form>
            <button className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl" onClick={() => finish(null, false)} aria-label="ปิดร้าน">✕</button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-white/85">ส่งไปที่: <b className="text-white">{spot.name}</b> · {room}</span>
            <span className="rounded-full bg-white/15 px-3 py-1" data-total>ยอดซื้อรวม {baht(total)}</span>
          </div>
        </header>

        {paying && open ? (
          <Checkout p={open} spot={spot} room={room} total={total} current={current}
            onBack={() => setPaying(false)} onConfirm={() => finish(open.id, false)} />
        ) : open ? (
          <article className="p-4 sm:p-6" data-product={open.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button className="min-h-11 text-sm font-semibold text-[#24315e]" onClick={closeProduct}><span aria-hidden="true">← </span>กลับไปดูสินค้าอื่น</button>
              <p className="text-xs text-ink/60" aria-label="ตำแหน่งในร้าน">Verdict Mall › {CAT_TH[open.cat]}{open.kind ? ` › ${KIND_SHORT[open.kind]}` : ''}</p>
            </div>
            <div className="mt-2 grid gap-5 rounded-3xl bg-white p-4 ring-1 ring-ink/10 sm:grid-cols-[1fr_1.15fr] sm:p-6">
              <div className="flex aspect-square items-center justify-center rounded-2xl p-6" style={{ background: `${open.tone}1a` }}>
                <div className="size-full max-w-72"><ProductArt p={open} big /></div>
              </div>
              {open.img && creditOf(open.id) ? (
                <p className="-mt-3 text-xs text-ink/60 sm:col-span-2" data-credit>ภาพ: {creditOf(open.id)!.author} · {creditOf(open.id)!.license}</p>
              ) : null}
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-[#24315e]">{open.brand}</p>
                <h3 className="mt-1 font-display text-2xl leading-snug">{open.name}</h3>
                {open.kind ? <p className="mt-2 inline-block rounded-full bg-[#24315e]/10 px-3 py-1 text-sm font-semibold text-[#24315e]">{KIND_TH[open.kind]}</p> : null}
                <p className="mt-3 font-display text-3xl text-coral">{baht(open.thb)}</p>
                <p className="mt-1 text-sm text-ink/70">ราคาโดยประมาณสำหรับในเกม · ส่งฟรีถึง{spot.name}</p>
                <p className="mt-4 leading-relaxed">{open.blurb}</p>
                <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <li className="rounded-xl bg-[#24315e]/5 p-2"><b className="block text-sm">ส่งฟรี</b>ถึง{spot.name}</li>
                  <li className="rounded-xl bg-[#24315e]/5 p-2"><b className="block text-sm">ของแท้</b>ชื่อรุ่นจริง</li>
                  <li className="rounded-xl bg-[#24315e]/5 p-2"><b className="block text-sm">เปลี่ยนได้</b>ทุกเมื่อในเกม</li>
                </ul>
                <div className="sticky bottom-0 -mx-4 mt-5 flex flex-col gap-3 border-t border-ink/10 bg-white px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:p-0">
                  <button
                    type="button"
                    className="px-btn min-h-11 px-4 text-sm font-semibold"
                    onClick={() => setShowPreview(true)}
                  >
                    👁 ลองวางในห้อง ({spot.name})
                  </button>
                  {placed === open.id ? (
                    <p className="border-2 border-[var(--px-ink)] bg-mint/15 p-3 text-sm">ชิ้นนี้วางอยู่ที่{spot.name}แล้ว</p>
                  ) : (
                    <button className="px-btn min-h-12 bg-coral! px-6 font-semibold text-white!" onClick={() => toCheckout(open)}>ซื้อเลย</button>
                  )}
                </div>
              </div>
            </div>
            <section className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-ink/10 sm:p-6">
              <h4 className="font-display text-lg">ข้อมูลจำเพาะ</h4>
              <table className="mt-2 w-full text-sm">
                <tbody>
                  {open.table.map(([k, v], i) => (
                    <tr key={`${k}${i}`} className="border-t border-ink/10"><th scope="row" className="w-2/5 py-2 pr-3 text-left font-semibold text-ink/70">{k}</th><td className="py-2">{v}</td></tr>
                  ))}
                </tbody>
              </table>
              {open.isSpeaker ? <p className="mt-3 text-xs text-ink/60">ข้อมูลจำเพาะสรุปจากที่ผู้ผลิตประกาศไว้ บางรุ่นอาจต่างกันตามล็อตหรือประเทศที่ขาย ราคาเป็นราคาโดยประมาณสำหรับในเกม</p> : null}
            </section>
            {similar.length ? (
              <section className="mt-4" aria-label="สินค้าที่คล้ายกัน">
                <h4 className="font-display text-lg">{open.kind ? `${KIND_TH[open.kind]}รุ่นอื่น` : `${CAT_TH[open.cat]}ชิ้นอื่น`}</h4>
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
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-ink/10">
                <div className="size-12 shrink-0 rounded-xl p-1" style={{ background: `${current.tone}22` }}><ProductArt p={current} /></div>
                <p className="flex-1 text-sm">ตอนนี้วางอยู่: <b>{current.name}</b> · ซื้อชิ้นใหม่จะเปลี่ยนแทนชิ้นเดิม</p>
                <button className="min-h-11 rounded-full border-2 border-ink/15 bg-white px-4 text-sm" onClick={() => finish(null, true)}>เอาออก</button>
              </div>
            ) : null}
            <div className="mb-3 flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#24315e] to-[#3f5aa8] p-4 text-white">
              <div className="flex-1">
                <p className="font-display text-lg leading-tight">ของแต่ง{ROOM_BY_ID[spot.room].name} ส่งตรงถึง{spot.name}</p>
                <p className="mt-1 text-sm text-white/80">สินค้าแบรนด์จริง ส่งฟรีทุกชิ้น ซื้อได้ไม่จำกัดงบ</p>
              </div>
              <span className="hidden rounded-full bg-[#ffc845] px-3 py-1 text-sm font-semibold text-[#24315e] sm:block">{cats.map(c => CAT_TH[c]).join(' · ')}</span>
            </div>
            {cats.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="หมวดสินค้า">
                {cats.map(c => (
                  <button key={c} role="tab" aria-selected={tab === c} onClick={() => switchTab(c)} data-tab={c}
                    className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ring-1 ${tab === c ? 'bg-[#24315e] text-white ring-[#24315e]' : 'bg-white text-ink ring-ink/15'}`}>{CAT_TH[c]}</button>
                ))}
              </div>
            ) : null}
            {isSpeakerTab ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="ประเภทลำโพง">
                {(['all', ...KINDS] as const).map(k => (
                  <button key={k} onClick={() => pickKind(k)} aria-pressed={kind === k} data-kind={k}
                    className={`min-h-11 shrink-0 rounded-full px-4 text-sm ring-1 ${kind === k ? 'bg-[#ffc845] font-semibold text-[#24315e] ring-[#e0a800]' : 'bg-white ring-ink/15'}`}>
                    {k === 'all' ? 'ทั้งหมด' : KIND_SHORT[k]}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2">
                <span className="text-ink/70">แบรนด์</span>
                <select value={brand} onChange={e => pickBrand(e.target.value)} data-brand className="min-h-11 rounded-full bg-white px-3 ring-1 ring-ink/15">
                  <option value="all">ทุกแบรนด์</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <span className="text-ink/70">เรียงตาม</span>
                <select value={sort} onChange={e => pickSort(e.target.value as Sort)} data-sort className="min-h-11 rounded-full bg-white px-3 ring-1 ring-ink/15">
                  {(Object.keys(SORT_TH) as Sort[]).map(x => <option key={x} value={x}>{SORT_TH[x]}</option>)}
                </select>
              </label>
              <button
                type="button"
                aria-pressed={wishOnly}
                data-active={wishOnly ? 'true' : 'false'}
                onClick={() => { setWishOnly(w => !w); setPages(1) }}
                className="px-btn min-h-11 px-3 font-semibold"
              >
                ♥ ที่ชอบ ({wished.length})
              </button>
              {compareIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowCompare(true)}
                  disabled={compareIds.length < 2}
                  className="px-btn min-h-11 bg-sun! px-3 font-bold text-ink! disabled:opacity-50"
                >
                  เปรียบเทียบ ({compareIds.length})
                </button>
              ) : null}
            </div>
            <p className="mt-3 text-sm text-ink/70" role="status">
              {applied ? <>ผลการค้นหา “{applied}” · </> : null}{CAT_TH[tab]} {list.length} รายการ{list.length > visible.length ? ` · แสดง ${visible.length}` : ''}
              {applied ? <> · <button className="underline" onClick={clearSearch}>ล้างคำค้น</button></> : null}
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
                  <button className="mx-auto mt-4 flex min-h-11 items-center rounded-full bg-white px-6 font-semibold text-[#24315e] ring-1 ring-[#24315e]/30" onClick={more}>
                    แสดงเพิ่ม ({list.length - visible.length} รายการ)
                  </button>
                ) : null}
              </>
            ) : (
              <p className="mt-4 rounded-2xl bg-white p-4 text-sm ring-1 ring-ink/10">ไม่พบสินค้าที่ตรงกับคำค้นหรือตัวกรอง ลองเปลี่ยนคำค้นหรือเลือก “ทุกแบรนด์”</p>
            )}
            <button className="mt-5 min-h-11 text-sm text-ink/70 underline" onClick={() => finish(null, false)}>ปิดร้าน ไม่ซื้อตอนนี้</button>
          </section>
        )}

        {showCompare && compareIds.length >= 2 ? (
          <CompareModal
            items={compareIds.map(id => index[id]).filter(Boolean)}
            onRemove={id => {
              const next = compareIds.filter(x => x !== id)
              setCompareIds(next)
              if (next.length < 2) setShowCompare(false)
            }}
            onClose={() => setShowCompare(false)}
          />
        ) : null}

        {showPreview && open ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3"
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-title"
            data-room-preview
          >
            <div className="px-box anim-rise w-full max-w-md p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 id="preview-title" className="font-display text-lg">ลองวางใน{spot.name}</h3>
                <button
                  type="button"
                  className="px-btn flex size-11 items-center justify-center font-bold"
                  onClick={() => setShowPreview(false)}
                  aria-label="ปิดหน้าต่างตัวอย่าง"
                >
                  ✕
                </button>
              </div>
              <div className="relative mt-3 flex aspect-[4/3] items-center justify-center overflow-hidden border-2 border-[var(--px-ink)] bg-gradient-to-b from-[#fff3e3] to-[#dbc4a9] p-6">
                <div className="flex flex-col items-center">
                  <div className="size-36 border-2 border-[var(--px-ink)] bg-white p-2 shadow-[4px_4px_0_#1f121d]">
                    <ProductArt p={open} big />
                  </div>
                  <span className="mt-3 border-2 border-[var(--px-ink)] bg-sun px-3 py-1 text-xs font-bold text-ink">
                    {open.name} · {room}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-center text-xs" style={{ color: 'var(--px-muted)' }}>ตัวอย่างการวางเท่านั้น ยังไม่ได้สั่งซื้อหรือชำระเงิน</p>
              <button
                type="button"
                className="px-btn mt-4 min-h-11 w-full text-sm font-semibold"
                onClick={() => setShowPreview(false)}
              >
                ปิดตัวอย่าง
              </button>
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
      <button className="flex flex-1 flex-col text-left focus-visible:ring-2 focus-visible:ring-[#24315e]" onClick={() => onOpen(p)} data-item={p.id}>
        <div className="relative aspect-square w-full border-b-2 border-[var(--px-ink)] p-4" style={{ background: `${p.tone}1a` }}>
          <ProductArt p={p} />
          {p.kind ? <span className="absolute left-2 top-2 border border-[var(--px-ink)] bg-[#24315e] px-2 py-0.5 text-xs font-semibold text-white">{KIND_SHORT[p.kind]}</span> : null}
        </div>
        <div className="flex flex-1 flex-col p-3">
          <span className="text-xs font-bold uppercase tracking-wide text-[#24315e]">{p.brand}</span>
          <span className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">{p.name}</span>
          <span className="mt-1 line-clamp-1 text-xs text-ink/70">{p.specs.join(' · ')}</span>
          <span className="mt-auto flex items-end justify-between gap-2 pt-2">
            <span className="font-semibold text-coral">{baht(p.thb)}</span>
            <span className="text-[11px] text-[#1f8a6f]">ส่งฟรี</span>
          </span>
          {placed === p.id ? <span className="mt-1 text-xs font-semibold text-[#1f8a6f]">วางอยู่แล้ว</span> : null}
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

function Checkout({ p, spot, room, total, current, onBack, onConfirm }: {
  p: Product; spot: Spot; room: string; total: number; current?: Product; onBack: () => void; onConfirm: () => void
}) {
  const after = total - (current?.thb ?? 0) + p.thb
  return (
    <section className="p-4 sm:p-6" data-checkout={p.id}>
      <h3 className="font-display text-2xl">ชำระเงิน</h3>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-ink/10">
        <div className="size-16 shrink-0 rounded-xl p-1" style={{ background: `${p.tone}1a` }}><ProductArt p={p} /></div>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[#24315e]">{p.brand}</p>
          <p className="font-semibold leading-snug">{p.name}</p>
        </div>
        <p className="font-semibold">{baht(p.thb)}</p>
      </div>
      <dl className="mt-3 divide-y divide-ink/10 rounded-2xl bg-white px-4 text-sm ring-1 ring-ink/10">
        <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">ที่อยู่จัดส่ง</dt><dd className="text-right font-semibold">{spot.name} · {room}</dd></div>
        <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">ค่าส่ง</dt><dd className="font-semibold">ฟรี</dd></div>
        <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">วิธีชำระ</dt><dd className="font-semibold">ในเกม (ไม่ใช่เงินจริง)</dd></div>
        {current ? <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">เปลี่ยนแทนชิ้นเดิม</dt><dd className="text-right">{current.name} −{baht(current.thb)}</dd></div> : null}
        <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">ยอดชำระ</dt><dd className="font-display text-xl text-coral">{baht(p.thb)}</dd></div>
        <div className="flex justify-between gap-3 py-3"><dt className="text-ink/70">ยอดซื้อรวมทั้งบ้านหลังซื้อ</dt><dd className="font-semibold">{baht(after)}</dd></div>
      </dl>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row-reverse">
        <button className="min-h-12 flex-1 rounded-full bg-coral px-6 font-semibold text-white shadow-[0_4px_0_#c2452a]" onClick={onConfirm}>ยืนยันการสั่งซื้อ</button>
        <button className="min-h-11 flex-1 rounded-full border-2 border-ink/15 bg-white px-6 font-semibold" onClick={onBack}>กลับไปหน้าสินค้า</button>
      </div>
    </section>
  )
}
