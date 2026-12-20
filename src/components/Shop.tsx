import { useEffect, useRef, useState, type RefObject } from 'react'
import { CAT_TH, ROOM_BY_ID, type Category, type Product, type Shops, type Spot } from '../game/catalog'
import type { ViewEv, Visit } from '../game/record'
import { ProductIcon } from './ProductIcon'

/** Milliseconds on the page clock; read only in event handlers. */
const clock = () => performance.now()
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

/**
 * The in-game shop for one spot. Looks and works like a small online store: tabs by category, a product list,
 * a product page, and Buy. Everything the person looks at is logged into one Visit, handed back when the shop closes.
 */
export function Shop({ spot, tabs, placed, index, left, since, onClose }: {
  spot: Spot
  tabs: Shops[string]
  /** What is at this spot now (null if empty). */
  placed: string | null
  index: Record<string, Product>
  /** Money left before this spot's item is refunded. */
  left: number
  /** clock() when the game started, for visit times. */
  since: RefObject<number>
  onClose: (visit: Visit, result: { bought: string | null; removed: boolean }) => void
}) {
  const cats = spot.cats.filter(c => tabs[c]?.length)
  const [tab, setTab] = useState<Category>(cats[0])
  const [open, setOpen] = useState<Product | null>(null)
  const openedAt = useRef(0)
  const startedAt = useRef(0)
  const log = useRef<{ tabs: Category[]; shown: string[]; views: ViewEv[] }>({ tabs: [], shown: [], views: [] })
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => { startedAt.current = clock() }, [])
  // the first tab shown, and every tab the person switches to, adds its list to what they saw
  useEffect(() => {
    const L = log.current
    if (!L.tabs.includes(tab)) {
      L.tabs.push(tab)
      for (const p of tabs[tab] ?? []) if (!L.shown.includes(p.id)) L.shown.push(p.id)
    }
  }, [tab, tabs])
  useEffect(() => { dialog.current?.scrollTo?.(0, 0) }, [open, tab])
  const openProduct = (p: Product) => { openedAt.current = clock(); setOpen(p) }
  const endView = () => {
    if (!open) return
    log.current.views.push({ item: open.id, ms: Math.round(clock() - openedAt.current), t: Math.round((openedAt.current - since.current) / 1000) })
  }
  const closeProduct = () => { endView(); setOpen(null) }
  const finish = (bought: string | null, removed: boolean) => {
    endView()
    const L = log.current
    onClose({
      spot: spot.id, room: spot.room, t: Math.round((startedAt.current - since.current) / 1000), ms: Math.round(clock() - startedAt.current),
      tabs: [...L.tabs], shown: [...L.shown], views: [...L.views], bought,
      removed: (bought && placed && placed !== bought) || removed ? placed : null,
    }, { bought, removed })
  }
  // Escape closes the product page, or the shop
  const onEscape = useRef(() => {})
  useEffect(() => { onEscape.current = () => { if (open) closeProduct(); else finish(null, false) } })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onEscape.current() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const current = placed ? index[placed] : undefined
  const budget = left + (current?.thb ?? 0)
  const list = tabs[tab] ?? []

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`ร้านค้าสำหรับ${spot.name}`}>
      <div ref={dialog} className="anim-rise flex max-h-[92vh] w-full max-w-3xl flex-col overflow-y-auto rounded-t-3xl bg-paper sm:rounded-3xl" data-shop={spot.id}>
        <header className="sticky top-0 z-10 bg-plum-dark px-4 py-3 text-white sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg leading-tight">Verdict Home Store</p>
              <p className="text-sm text-white/80">ช้อปของสำหรับ{spot.name} · {ROOM_BY_ID[spot.room].name}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm" data-wallet>งบเหลือ {baht(budget)}</span>
              <button className="flex size-11 items-center justify-center rounded-full bg-white/15 text-xl" onClick={() => (open ? closeProduct() : finish(null, false))}
                aria-label={open ? 'กลับไปหน้ารายการ' : 'ปิดร้าน'}>{open ? '←' : '✕'}</button>
            </div>
          </div>
          {!open && cats.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist">
              {cats.map(c => (
                <button key={c} role="tab" aria-selected={tab === c} onClick={() => setTab(c)} data-tab={c}
                  className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${tab === c ? 'bg-sun text-ink' : 'bg-white/15 text-white'}`}>{CAT_TH[c]}</button>
              ))}
            </div>
          ) : null}
        </header>

        {current && !open ? (
          <div className="mx-4 mt-4 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-ink/10 sm:mx-6">
            <div className="size-12 shrink-0 rounded-xl p-1" style={{ background: `${current.tone}22` }}><ProductIcon icon={current.icon} tone={current.tone} /></div>
            <p className="flex-1 text-sm">ตอนนี้วางอยู่: <b>{current.name}</b>{current.isSpeaker ? ` (${current.brand})` : ''} · ซื้อชิ้นใหม่จะเปลี่ยนแทนและคืนเงินชิ้นเดิม</p>
            <button className="min-h-11 rounded-full border-2 border-ink/15 bg-white px-4 text-sm" onClick={() => finish(null, true)}>เอาออก</button>
          </div>
        ) : null}

        {open ? (
          <article className="p-4 sm:p-6" data-product={open.id}>
            <div className="grid gap-5 sm:grid-cols-[1fr_1.2fr]">
              <div className="flex aspect-square items-center justify-center rounded-3xl p-8" style={{ background: `${open.tone}1f` }}>
                <div className="size-full max-w-56"><ProductIcon icon={open.icon} tone={open.tone} /></div>
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-ink/70">{open.brand}</p>
                <h3 className="mt-1 font-display text-2xl leading-snug">{open.name}</h3>
                <p className="mt-2 font-display text-3xl text-coral">{baht(open.thb)}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {open.specs.map(x => <li key={x} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-ink/10">{x}</li>)}
                </ul>
                <div className="mt-6 flex flex-col gap-3">
                  {placed === open.id ? (
                    <p className="rounded-2xl bg-mint/15 p-3 text-sm">ชิ้นนี้วางอยู่ที่{spot.name}แล้ว</p>
                  ) : open.thb > budget ? (
                    <p className="rounded-2xl bg-coral/10 p-3 text-sm" role="status">งบไม่พอสำหรับชิ้นนี้ ({baht(budget)} เหลืออยู่) ลองเอาของที่อื่นออกเพื่อคืนเงิน หรือเลือกชิ้นอื่น</p>
                  ) : (
                    <button className="min-h-12 rounded-full bg-coral px-6 font-semibold text-white shadow-[0_4px_0_#c2452a]" onClick={() => finish(open.id, false)}>
                      ซื้อและวางที่{spot.name}
                    </button>
                  )}
                  <button className="min-h-11 rounded-full border-2 border-ink/15 bg-white px-6 font-semibold" onClick={closeProduct}>กลับไปดูสินค้าอื่น</button>
                </div>
              </div>
            </div>
          </article>
        ) : (
          <section className="p-4 sm:p-6">
            <p className="text-sm text-ink/70">{CAT_TH[tab]} {list.length} รายการ · แตะสินค้าเพื่อดูรายละเอียด</p>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {list.map(p => (
                <li key={p.id}>
                  <button className="flex h-full w-full flex-col rounded-2xl bg-white p-3 text-left ring-1 ring-ink/10 transition hover:ring-plum" onClick={() => openProduct(p)} data-item={p.id}>
                    <div className="aspect-square w-full rounded-xl p-3" style={{ background: `${p.tone}1f` }}><ProductIcon icon={p.icon} tone={p.tone} /></div>
                    <span className="mt-2 text-xs font-bold uppercase tracking-wide text-ink/70">{p.brand}</span>
                    <span className="mt-0.5 text-sm font-semibold leading-snug">{p.name}</span>
                    <span className="mt-auto pt-2 font-semibold text-coral">{baht(p.thb)}</span>
                    {placed === p.id ? <span className="mt-1 text-xs font-semibold text-[#1f8a6f]">วางอยู่แล้ว</span> : null}
                  </button>
                </li>
              ))}
            </ul>
            <button className="mt-5 min-h-11 text-sm text-ink/70 underline" onClick={() => finish(null, false)}>ปิดร้าน ไม่ซื้อตอนนี้</button>
          </section>
        )}
      </div>
    </div>
  )
}
