import { useEffect, useMemo, useRef, useState } from 'react'
import { AGE_RANGES, ROOMS, ROOM_BY_ID, SPOTS, SPOT_BY_ID, productIndex, type Product, type RoomId, type Shops } from '../game/catalog'
import { LAYOUT, WALK, iso, pct } from '../game/layout'
import { spent, type GameState, type Visit } from '../game/record'
import { MAX_RECS, REC_AT, nextRec, type RecAnswer } from '../game/recommend'
import { MIN_PER_ROOM, homeScore, quests } from '../game/score'
import { isMuted, setMuted, sfx } from '../game/sfx'
import { AvatarFigure } from './Avatar'
import { AVATARS } from '../game/avatars'
import { IsoRoom } from './IsoRoom'
import { ProductArt } from './ProductArt'
import { Shop } from './Shop'
import { Button } from './ui'

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

function Stars({ n, size = 'text-xl' }: { n: number; size?: string }) {
  return <span className={size} role="img" aria-label={`${n} ดาวจาก 5`}>{[0, 1, 2, 3, 4].map(i => <span key={i} className={i < n ? 'text-sun' : 'text-white/30'}>★</span>)}</span>
}

function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className="absolute top-0 block h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: ['#ff6b4a', '#ffc845', '#2fbf9b', '#4b2a8a', '#e0337a'][i % 5], animation: `fall ${2.2 + (i % 5) * 0.4}s linear ${(i % 7) * 0.15}s both` }} />
      ))}
    </div>
  )
}

/**
 * The decorating game. One area at a time in isometric view; the player walks to a spot and its shop opens,
 * and walks through the doors at the sides to the next area. The game ends once every area has at least
 * MIN_PER_ROOM things and the player presses finish.
 */
export function Game({ shops, onDone, saving, error }: {
  shops: Shops
  onDone: (state: GameState, age: string | null) => void
  saving: boolean
  error: string | null
}) {
  const index = useMemo(() => productIndex(shops), [shops])
  const [phase, setPhase] = useState<'intro' | 'play' | 'party'>('intro')
  const [look, setLook] = useState(AVATARS[0])
  const [room, setRoom] = useState<RoomId>('living')
  const [enterFrom, setEnterFrom] = useState(0)
  const [me, setMe] = useState(LAYOUT.living.entry)
  const [facing, setFacing] = useState<1 | -1>(1)
  const [walking, setWalking] = useState(false)
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [justPlaced, setJustPlaced] = useState<string | null>(null)
  const [visits, setVisits] = useState<Visit[]>([])
  const [openSpot, setOpenSpot] = useState<string | null>(null)
  const [age, setAge] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [muted, setMute] = useState(isMuted)
  const [showQuests, setShowQuests] = useState(false)
  const [recs, setRecs] = useState<RecAnswer[]>([])
  const [rec, setRec] = useState<{ item: string; basis: RecAnswer['basis']; from: string[]; placed: number; at: number; t: number } | null>(null)
  const recTried = useRef<number[]>([])
  const shopSpeakers = useMemo(() => [...new Map(Object.values(shops).flatMap(t => t.speaker ?? []).map(p => [p.id, p])).values()], [shops])
  const since = useRef(0)
  useEffect(() => { since.current = performance.now() }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [phase])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2400); return () => clearTimeout(t) }, [toast])
  useEffect(() => { if (!walking) return; const t = setTimeout(() => setWalking(false), 600); return () => clearTimeout(t) }, [walking, me])

  const total = spent(placed, index)
  const score = homeScore(placed, index)
  const qs = quests(placed, index)
  const ready = qs.filter(q => q.need).every(q => q.done)
  const spot = openSpot ? SPOTS.find(s => s.id === openSpot)! : null
  const L = LAYOUT[room]
  const countIn = (r: RoomId) => SPOTS.filter(s => s.room === r && placed[s.id]).length

  const walkTo = (to: { u: number; v: number }) => {
    const a = iso(me.u, me.v), b = iso(to.u, to.v)
    if (Math.abs(b.x - a.x) > 0.5) setFacing(b.x > a.x ? 1 : -1)
    setWalking(true)
    setMe(to)
  }
  const goRoom = (r: RoomId) => {
    if (r === room) return
    sfx.door()
    setEnterFrom(WALK.indexOf(r) > WALK.indexOf(room) ? 40 : -40)
    setRoom(r)
    setMe(LAYOUT[r].entry)
  }
  const goSpot = (id: string) => {
    sfx.open()
    walkTo(L.stands[id])
    setOpenSpot(id)
  }
  /** After a purchase brings the home to 3, 6 or 9 things, show one recommendation card (if there is speaker history). */
  const maybeRecommend = (allVisits: Visit[], count: number) => {
    const step = REC_AT.find(n => count >= n && !recTried.current.includes(n))
    if (step === undefined || recs.length >= MAX_RECS) return
    recTried.current = [...recTried.current, step]
    const r = nextRec(shopSpeakers, allVisits, recs.map(x => x.item))
    if (r) setRec({ ...r, placed: count, at: performance.now(), t: Math.round((performance.now() - since.current) / 1000) })
  }
  const answerRec = (answer: RecAnswer['answer']) => {
    if (!rec) return
    sfx.tap()
    setRecs(x => [...x, { item: rec.item, basis: rec.basis, from: rec.from, answer, placed: rec.placed, ms: Math.round(performance.now() - rec.at), t: rec.t }])
    setRec(null)
  }
  const closeShop = (visit: Visit, result: { bought: string | null; removed: boolean }) => {
    const allVisits = [...visits, visit]
    setVisits(allVisits)
    if (result.bought) {
      const next = { ...placed, [visit.spot]: result.bought }
      maybeRecommend(allVisits, Object.keys(next).length)
      const up = homeScore(next, index).stars > score.stars
      setPlaced(next)
      setJustPlaced(visit.spot)
      if (up) { sfx.star(); setToast(`ความน่าอยู่เพิ่มเป็น ${homeScore(next, index).stars} ดาว!`) } else { sfx.buy(); setToast(`สั่งซื้อสำเร็จ ${index[result.bought].name} ส่งถึง${SPOT_BY_ID[visit.spot].name}แล้ว`) }
    } else if (result.removed) {
      const next = { ...placed }
      delete next[visit.spot]
      setPlaced(next)
      sfx.remove()
      setToast('เอาออกแล้ว')
    }
    setOpenSpot(null)
  }
  const toggleMute = () => { setMuted(!muted); setMute(!muted) }

  if (phase === 'intro') return (
    <div className="min-h-screen bg-plum-dark text-white">
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center">
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">ยินดีต้อนรับสู่บ้านใหม่!</h1>
        <p className="mt-3 max-w-lg text-lg text-white/85">คุณได้กุญแจบ้านแล้ว มีห้องนั่งเล่น ห้องนอน และลานนอกบ้านให้ตกแต่งตามใจ ซื้อได้ไม่จำกัด เกมจะรวมยอดที่ใช้ไปให้</p>
        <div className="mt-6 h-40 w-28"><AvatarFigure shirt={look.shirt} hair={look.hair} /></div>
        <p className="mt-4 font-semibold">เลือกตัวละครของคุณ</p>
        <div className="mt-3 flex gap-3" role="radiogroup" aria-label="ตัวละคร">
          {AVATARS.map((a, i) => (
            <button key={a.id} role="radio" aria-checked={look.id === a.id} aria-label={`ตัวละครแบบที่ ${i + 1}`} onClick={() => { sfx.tap(); setLook(a) }}
              className={`size-14 rounded-2xl p-1 ${look.id === a.id ? 'bg-sun' : 'bg-white/15'}`}><AvatarFigure shirt={a.shirt} hair={a.hair} /></button>
          ))}
        </div>
        <ol className="mt-8 grid max-w-xl gap-3 text-left sm:grid-cols-3">
          {[['✨', 'แตะจุดที่เรืองแสงในห้อง', 'ตัวละครจะเดินไปแล้วเปิดร้านของจุดนั้น'], ['🛍️', 'เลือกดูของแล้วซื้อมาวาง', 'ไม่จำกัดงบ ซื้อใหม่ที่เดิมจะเปลี่ยนแทนชิ้นเก่า'], ['🚪', 'เดินผ่านประตูไปห้องอื่น', `แต่งให้ครบห้องละ ${MIN_PER_ROOM} ชิ้นแล้วฉลองขึ้นบ้านใหม่`]].map(([e, t, d]) => (
            <li key={t} className="rounded-2xl bg-white/10 p-4"><span className="text-2xl" aria-hidden="true">{e}</span><p className="mt-1 font-semibold">{t}</p><p className="text-sm text-white/75">{d}</p></li>
          ))}
        </ol>
        <div className="mt-8"><Button onClick={() => { sfx.door(); setPhase('play') }}>เริ่มแต่งบ้าน</Button></div>
      </main>
    </div>
  )

  if (phase === 'party') return (
    <div className="min-h-screen bg-plum-dark text-white">
      <Confetti />
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center">
        <h1 className="font-display text-4xl sm:text-5xl">ฉลองขึ้นบ้านใหม่!</h1>
        <p className="mt-3"><Stars n={score.stars} size="text-4xl" /></p>
        <p className="mt-1 font-display text-2xl">บ้านระดับ “{score.level}”</p>
        <p className="mt-2 text-white/80">ยอดซื้อรวม {baht(total)} · ของในบ้าน {Object.keys(placed).length} ชิ้น</p>
        <div className="mt-6 w-full max-w-md rounded-3xl bg-white p-5 text-left text-ink">
          <p>ช่วงอายุของคุณ (ไม่บังคับ ข้ามได้)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {AGE_RANGES.map(a => (
              <button key={a} onClick={() => setAge(age === a ? null : a)} aria-pressed={age === a}
                className={`min-h-11 rounded-full border-2 px-5 ${age === a ? 'border-plum bg-plum text-white' : 'border-ink/15 bg-white'}`}>{a}</button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={() => onDone({ placed, visits, recs }, age)} disabled={saving}>{saving ? 'กำลังบันทึก…' : 'ส่งผลและดูบ้านของฉัน'}</Button>
            <button className="min-h-11 px-2 text-ink/70 underline" onClick={() => setPhase('play')} disabled={saving}>กลับไปแต่งต่อ</button>
          </div>
          {error ? <p className="mt-3 text-coral" role="alert">{error}</p> : null}
        </div>
      </main>
    </div>
  )

  const at = WALK.indexOf(room)
  const prev = WALK[at - 1], next = WALK[at + 1]
  return (
    <div className="min-h-screen bg-[#1f1440]">
      <header className="sticky top-0 z-30 bg-plum-dark/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-semibold" data-spent>
            <span className="flex size-6 items-center justify-center rounded-full bg-sun text-sm text-ink" aria-hidden="true">฿</span>
            <span className="sr-only">ยอดซื้อรวม</span>{baht(total)}
          </div>
          <div className="flex items-center gap-1 text-sm"><span className="hidden sm:inline">ความน่าอยู่</span><Stars n={score.stars} /></div>
          <div className="flex gap-2">
            <button className="flex size-11 items-center justify-center rounded-full bg-white/10" onClick={() => setShowQuests(q => !q)} aria-expanded={showQuests} aria-label="ภารกิจ"><span aria-hidden="true">📋</span></button>
            <button className="flex size-11 items-center justify-center rounded-full bg-white/10" onClick={toggleMute} aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}><span aria-hidden="true">{muted ? '🔇' : '🔊'}</span></button>
          </div>
        </div>
        <nav className="mx-auto grid max-w-4xl grid-cols-3 gap-1.5 px-3 pb-2" role="tablist" aria-label="ห้องในบ้าน">
          {ROOMS.map(r => (
            <button key={r.id} role="tab" aria-selected={room === r.id} onClick={() => goRoom(r.id)} data-room={r.id}
              className={`min-h-11 rounded-xl px-2 text-sm font-semibold ${room === r.id ? 'bg-sun text-ink' : 'bg-white/10 text-white'}`}>
              {r.name} <span className="font-normal opacity-80">{countIn(r.id) >= MIN_PER_ROOM ? '✓' : `${countIn(r.id)}/${MIN_PER_ROOM}`}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-3 pb-28 pt-3">
        {showQuests ? (
          <section className="anim-rise mb-3 rounded-2xl bg-white p-4" aria-label="ภารกิจขึ้นบ้านใหม่">
            <h2 className="font-display text-lg">ภารกิจขึ้นบ้านใหม่</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {qs.map(q => (
                <li key={q.id} className="flex items-center gap-2">
                  <span className={`flex size-5 items-center justify-center rounded-full text-xs ${q.done ? 'bg-mint text-white' : 'bg-ink/10'}`} aria-hidden="true">{q.done ? '✓' : ''}</span>
                  <span className={q.done ? 'text-ink/60 line-through' : ''}>{q.text}{q.need ? '' : ' (โบนัส)'}</span>
                  {q.progress && !q.done ? <span className="ml-auto text-ink/60">{q.progress}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div key={room} className="anim-slidein relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-xl ring-4 ring-white/10" style={{ ['--from' as string]: `${enterFrom}px` }} data-scene={room}>
          <IsoRoom room={room} />
          <p className="absolute left-3 top-3 z-20 rounded-full bg-white/85 px-3 py-1 text-sm font-semibold text-ink">{ROOM_BY_ID[room].name}</p>

          {SPOTS.filter(s => s.room === room).map(s => {
            const a = L.anchors[s.id]
            const item = placed[s.id] ? index[placed[s.id]] : undefined
            return (
              <button key={s.id} onClick={() => goSpot(s.id)} data-spot={s.id}
                aria-label={item ? `${s.name}: ${item.name} แตะเพื่อเปลี่ยน` : `${s.name}: แตะเพื่อเลือกของ`}
                className="group absolute z-10 -translate-x-1/2 -translate-y-full" style={{ ...pct(iso(a.u, a.v, a.z)), zIndex: 10 + Math.round((a.u + a.v) * 10) }}>
                {item ? (
                  <span key={placed[s.id]} className={`relative block size-11 drop-shadow-[0_4px_2px_rgba(0,0,0,0.35)] sm:size-16 ${justPlaced === s.id ? 'anim-pop' : ''}`}>
                    {justPlaced === s.id ? <span className="anim-sparkle pointer-events-none absolute inset-[-40%] rounded-full" aria-hidden="true" /> : null}
                    <ProductArt p={item} />
                  </span>
                ) : (
                  <span className="anim-glow flex size-10 items-center justify-center rounded-full border-2 border-white bg-sun/90 text-xl font-bold text-ink sm:size-11">+</span>
                )}
                <span className="pointer-events-none absolute left-1/2 top-full mt-0.5 w-max max-w-32 -translate-x-1/2 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] leading-tight text-white sm:text-xs">{s.name}</span>
              </button>
            )
          })}

          <div className={`pointer-events-none absolute h-[18%] w-[9%] -translate-x-1/2 -translate-y-full transition-[left,top] duration-500 ease-in-out ${walking ? 'anim-walk' : ''}`}
            style={{ ...pct(iso(me.u, me.v)), zIndex: 10 + Math.round((me.u + me.v) * 10) }} data-player>
            <AvatarFigure shirt={look.shirt} hair={look.hair} facing={facing} />
          </div>

          {prev ? (
            <button onClick={() => goRoom(prev)} className="absolute bottom-3 left-3 z-40 flex min-h-11 items-center gap-1 rounded-full bg-white/90 px-3 text-sm font-semibold text-ink shadow" aria-label={`เดินไป${ROOM_BY_ID[prev].name}`}>
              <span aria-hidden="true">←</span> {ROOM_BY_ID[prev].name}
            </button>
          ) : null}
          {next ? (
            <button onClick={() => goRoom(next)} className="absolute bottom-3 right-3 z-40 flex min-h-11 items-center gap-1 rounded-full bg-white/90 px-3 text-sm font-semibold text-ink shadow" aria-label={`เดินไป${ROOM_BY_ID[next].name}`}>
              {ROOM_BY_ID[next].name} <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-center text-sm text-white/75">{ROOM_BY_ID[room].blurb} · แตะจุดที่เรืองแสงเพื่อเปิดร้าน</p>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 bg-plum-dark/95 px-3 py-3 text-white backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <p className="text-sm text-white/80">{ready ? 'ครบทุกห้องแล้ว! พร้อมฉลองขึ้นบ้านใหม่' : `ยังขาด: ${ROOMS.filter(r => countIn(r.id) < MIN_PER_ROOM).map(r => `${r.name} อีก ${MIN_PER_ROOM - countIn(r.id)} ชิ้น`).join(' · ')}`}</p>
          <Button onClick={() => { sfx.star(); setPhase('party') }} disabled={!ready}>แต่งเสร็จแล้ว</Button>
        </div>
      </footer>

      {toast ? <p className="anim-rise fixed inset-x-0 bottom-24 z-40 mx-auto w-fit max-w-[90%] rounded-full bg-sun px-5 py-3 text-center font-semibold text-ink shadow-lg" role="status">{toast}</p> : null}
      {rec && index[rec.item] ? <RecCard p={index[rec.item]} onAnswer={answerRec} /> : null}
      {spot ? <Shop spot={spot} tabs={shops[spot.id]} placed={placed[spot.id] ?? null} index={index} total={total} since={since} onClose={closeShop} /> : null}
    </div>
  )
}

/** One recommendation card: the product and two answers. The words are the same for history-based and random picks. */
function RecCard({ p, onAnswer }: { p: Product; onAnswer: (a: 'yes' | 'no') => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="rec-title" data-rec={p.id}>
      <div className="anim-rise w-full max-w-sm rounded-3xl bg-white p-5 text-ink shadow-2xl">
        <p className="text-sm font-semibold text-coral">สินค้าที่คุณอาจสนใจ</p>
        <h2 id="rec-title" className="mt-1 font-display text-xl">คุณสนใจสินค้านี้ไหม</h2>
        <div className="mt-3 flex gap-3">
          <div className="size-28 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-ink/10"><ProductArt p={p} /></div>
          <div className="min-w-0">
            <p className="font-semibold leading-snug">{p.name}</p>
            <p className="text-sm text-ink/70">{p.brand}</p>
            <p className="mt-1 font-display text-lg text-coral">{baht(p.thb)}</p>
            <p className="mt-1 line-clamp-2 text-xs text-ink/70">{p.specs.join(' · ')}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink/80">{p.blurb}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={() => onAnswer('no')}>ไม่สนใจ</Button>
          <Button onClick={() => onAnswer('yes')}>สนใจ</Button>
        </div>
      </div>
    </div>
  )
}
