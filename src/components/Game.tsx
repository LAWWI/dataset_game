import { useEffect, useMemo, useRef, useState } from 'react'
import { AGE_RANGES } from '../data/products'
import { BUDGET_THB, ROOMS, ROOM_BY_ID, SPOTS, productIndex, type RoomId, type Shops } from '../game/catalog'
import { spent, type GameState, type Visit } from '../game/record'
import { ProductIcon } from './ProductIcon'
import { RoomScene } from './RoomScene'
import { Shop } from './Shop'
import { Button, Shell } from './ui'

/** Items each area needs before the home counts as decorated. */
export const MIN_PER_ROOM = 2
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

/**
 * The decorating game. Three areas, spots in each; tapping a spot opens the shop for it.
 * The game ends when every area has at least MIN_PER_ROOM things in it and the person presses finish.
 */
export function Game({ shops, onDone, saving, error }: {
  shops: Shops
  onDone: (state: GameState, age: string | null) => void
  saving: boolean
  error: string | null
}) {
  const index = useMemo(() => productIndex(shops), [shops])
  const [room, setRoom] = useState<RoomId>('living')
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [visits, setVisits] = useState<Visit[]>([])
  const [openSpot, setOpenSpot] = useState<string | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [age, setAge] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const since = useRef(0)
  useEffect(() => { since.current = performance.now() }, [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2500); return () => clearTimeout(t) }, [toast])

  const left = BUDGET_THB - spent(placed, index)
  const count = (r: RoomId) => SPOTS.filter(s => s.room === r && placed[s.id]).length
  const ready = ROOMS.every(r => count(r.id) >= MIN_PER_ROOM)
  const spot = openSpot ? SPOTS.find(s => s.id === openSpot)! : null

  const closeShop = (visit: Visit, result: { bought: string | null; removed: boolean }) => {
    setVisits(v => [...v, visit])
    if (result.bought) {
      setPlaced(p => ({ ...p, [visit.spot]: result.bought! }))
      setToast(`วาง${index[result.bought].name}แล้ว`)
    } else if (result.removed) {
      setPlaced(p => { const n = { ...p }; delete n[visit.spot]; return n })
      setToast('เอาออกแล้ว คืนเงินเข้างบแล้ว')
    }
    setOpenSpot(null)
  }

  if (finishing) return (
    <Shell step={3} total={3}>
      <h2 className="font-display text-3xl">บ้านพร้อมย้ายเข้าแล้ว!</h2>
      <p className="mt-2 text-ink/80">ใช้งบไป {baht(BUDGET_THB - left)} จาก {baht(BUDGET_THB)} · ของในบ้าน {Object.keys(placed).length} ชิ้น</p>
      <p className="mt-6 text-ink/80">ช่วงอายุของคุณ (ไม่บังคับ ข้ามได้)</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {AGE_RANGES.map(a => (
          <button key={a} onClick={() => setAge(age === a ? null : a)} aria-pressed={age === a}
            className={`min-h-11 rounded-full border-2 px-5 ${age === a ? 'border-plum bg-plum text-white' : 'border-ink/15 bg-white'}`}>{a}</button>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button onClick={() => onDone({ placed, visits }, age)} disabled={saving}>{saving ? 'กำลังบันทึก…' : 'ส่งผลและดูบ้านของฉัน'}</Button>
        <button className="min-h-11 px-2 text-ink/70 underline" onClick={() => setFinishing(false)} disabled={saving}>กลับไปแต่งต่อ</button>
      </div>
      {error ? <p className="mt-3 text-coral" role="alert">{error}</p> : null}
    </Shell>
  )

  return (
    <Shell step={2} total={3}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl">แต่งบ้านหลังใหม่</h2>
          <p className="mt-1 text-ink/75">แตะจุด <b>+</b> ในห้องเพื่อเปิดร้าน เลือกดูสินค้าแล้วซื้อมาวาง แต่งให้ครบมุมละอย่างน้อย {MIN_PER_ROOM} ชิ้น</p>
        </div>
        <p className="rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-ink/10" data-budget>งบเหลือ {baht(left)}</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="มุมของบ้าน">
        {ROOMS.map(r => (
          <button key={r.id} role="tab" aria-selected={room === r.id} onClick={() => setRoom(r.id)} data-room={r.id}
            className={`min-h-12 rounded-2xl px-2 py-2 text-sm font-semibold sm:text-base ${room === r.id ? 'bg-plum text-white' : 'bg-white ring-1 ring-ink/10'}`}>
            {r.name}<span className="block text-xs font-normal opacity-80">{count(r.id)}/{MIN_PER_ROOM}{count(r.id) >= MIN_PER_ROOM ? ' ✓' : ''}</span>
          </button>
        ))}
      </div>

      <section className="mt-4">
        <p className="text-sm text-ink/70">{ROOM_BY_ID[room].blurb}</p>
        <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden rounded-3xl ring-1 ring-ink/15" data-scene={room}>
          <RoomScene room={room} />
          {SPOTS.filter(s => s.room === room).map(s => {
            const item = placed[s.id] ? index[placed[s.id]] : undefined
            return (
              <button key={s.id} onClick={() => setOpenSpot(s.id)} data-spot={s.id}
                aria-label={item ? `${s.name}: ${item.name} แตะเพื่อเปลี่ยน` : `${s.name}: แตะเพื่อเลือกของ`}
                className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                {item ? (
                  <span className="size-12 rounded-2xl bg-white/85 p-1 shadow ring-2 ring-mint sm:size-16"><ProductIcon icon={item.icon} tone={item.tone} /></span>
                ) : (
                  <span className="flex size-11 items-center justify-center rounded-full bg-coral text-2xl font-bold text-white shadow-[0_0_0_6px_rgba(255,107,74,0.25)] transition group-hover:scale-110 motion-safe:animate-pulse">+</span>
                )}
                <span className="mt-1 max-w-28 rounded-full bg-ink/75 px-2 py-0.5 text-center text-[11px] leading-tight text-white sm:text-xs">{s.name}</span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={() => setFinishing(true)} disabled={!ready}>แต่งเสร็จแล้ว</Button>
        {!ready ? <span className="text-sm text-ink/70">ยังขาด: {ROOMS.filter(r => count(r.id) < MIN_PER_ROOM).map(r => `${r.name} อีก ${MIN_PER_ROOM - count(r.id)} ชิ้น`).join(' · ')}</span> : null}
      </div>

      {toast ? <p className="fixed inset-x-0 bottom-6 z-30 mx-auto w-fit rounded-full bg-ink px-5 py-3 text-white shadow-lg" role="status">{toast}</p> : null}
      {spot ? <Shop spot={spot} tabs={shops[spot.id]} placed={placed[spot.id] ?? null} index={index} left={left} since={since} onClose={closeShop} /> : null}
    </Shell>
  )
}
