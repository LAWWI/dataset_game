import { TYPE_INFO } from '../data/types'
import { ROOMS, SPOTS, BUDGET_THB, type Product } from '../game/catalog'
import { spent, type GameState } from '../game/record'
import { IsoRoom } from './IsoRoom'
import { ProductArt } from './ProductArt'
import { CREDIT_LIST } from '../game/photos'
import { LAYOUT, iso, pct } from '../game/layout'
import { Button, Shell } from './ui'
import { DEMO } from '../lib/demo'

const AXES: [string, string, string, string][] = [
  ['E', 'I', 'เปิดตัว', 'เก็บตัว'], ['S', 'N', 'ใช้ประสาทสัมผัส', 'ใช้สัญชาตญาณ'],
  ['T', 'F', 'ใช้เหตุผล', 'ใช้ความรู้สึก'], ['J', 'P', 'วางแผน', 'ยืดหยุ่น'],
]
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

export function Result({ type, scores, state, index, respondent, onRestart }: {
  type: string; scores: Record<string, number>; state: GameState; index: Record<string, Product>; respondent: string; onRestart: () => void
}) {
  const info = TYPE_INFO[type]
  const speakers = Object.values(state.placed).map(id => index[id]).filter(p => p?.isSpeaker)
  return (
    <Shell>
      <section className="overflow-hidden rounded-3xl text-white" style={{ background: info.color }}>
        <div className="p-6 sm:p-10">
          <p className="text-white/80">บ้านของลูกบ้านสาย</p>
          <h1 className="font-display text-6xl tracking-wide sm:text-7xl">{type}</h1>
          <p className="mt-1 font-display text-2xl">{info.name}</p>
          <p className="mt-3 max-w-xl text-lg text-white/90">{info.blurb}</p>
          <p className="mt-3 text-white/85">ใช้งบไป {baht(spent(state.placed, index))} จาก {baht(BUDGET_THB)}</p>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {ROOMS.map(r => (
          <figure key={r.id} className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-ink/10">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <IsoRoom room={r.id} />
              {SPOTS.filter(s => s.room === r.id && state.placed[s.id]).map(s => {
                const p = index[state.placed[s.id]]
                const a = LAYOUT[r.id].anchors[s.id]
                return <span key={s.id} className="absolute size-8 -translate-x-1/2 -translate-y-full drop-shadow" style={pct(iso(a.u, a.v, a.z))}><ProductArt p={p} /></span>
              })}
            </div>
            <figcaption className="mt-2 text-center font-semibold">{r.name}</figcaption>
          </figure>
        ))}
      </section>

      {speakers.length ? (
        <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
          <h2 className="font-display text-xl">ลำโพงในบ้านของคุณ</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {speakers.map(p => (
              <li key={p.id} className="flex flex-col items-center rounded-2xl p-3 text-center" style={{ background: `${p.tone}18` }}>
                <div className="size-16"><ProductArt p={p} /></div>
                <span className="mt-2 text-xs font-bold uppercase tracking-wide text-ink/70">{p.brand}</span>
                <span className="mt-0.5 text-sm font-semibold">{p.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-6 space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
        <h2 className="font-display text-xl">บุคลิกลูกบ้านจาก 8 ข้อก่อนย้ายเข้า</h2>
        {AXES.map(([a, b, la, lb]) => (
          <div key={a}>
            <div className="flex justify-between text-sm"><span>{la} ({a}) {scores[a]}%</span><span>{scores[b]}% {lb} ({b})</span></div>
            <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-ink/10"><div className="h-full" style={{ width: `${scores[a]}%`, background: info.color }} /></div>
          </div>
        ))}
      </section>

      <p className="mt-6 text-sm text-ink/60">ขอบคุณที่ช่วยงานวิจัยของเรา {DEMO ? 'ผลนี้เก็บไว้ในเบราว์เซอร์นี้เท่านั้น (เดโม)' : 'ผลของคุณถูกบันทึกแล้ว'} · รหัสคำตอบ: <span className="font-mono">{respondent.slice(0, 8)}</span></p>
      <p className="mt-1 text-sm text-ink/60">ร้านค้าและสินค้าในเกมเป็นของจำลอง ไม่มีการซื้อขายหรือจ่ายเงินจริง บุคลิกจาก 8 ข้อทำขึ้นเพื่อความสนุก ไม่ใช่ผลแบบทดสอบ MBTI® อย่างเป็นทางการ</p>
      {CREDIT_LIST.length ? (
        <details className="mt-2 text-sm text-ink/60">
          <summary className="cursor-pointer">เครดิตรูปภาพสินค้า</summary>
          <ul className="mt-1 space-y-0.5">
            {CREDIT_LIST.map(([id, c]) => <li key={id}>{index[id]?.name ?? id}: {c.author} · {c.license} · {c.source}</li>)}
          </ul>
        </details>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-3"><Button variant="ghost" onClick={onRestart}>เล่นอีกครั้ง</Button>{DEMO ? <a className="min-h-11 content-center px-2 underline" href="#admin">ดูหน้าผู้ดูแล (เดโม)</a> : null}</div>
    </Shell>
  )
}
