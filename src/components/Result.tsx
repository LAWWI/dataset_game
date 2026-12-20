import { ROOMS, SPOTS, type Product } from '../game/catalog'
import { spent, type GameState } from '../game/record'
import { IsoRoom } from './IsoRoom'
import { ProductArt } from './ProductArt'
import { CREDIT_LIST } from '../game/photos'
import { LAYOUT, iso, pct } from '../game/layout'
import { Button, Shell } from './ui'
import { DEMO } from '../lib/demo'

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

export function Result({ state, index, respondent, onRestart }: {
  state: GameState; index: Record<string, Product>; respondent: string; onRestart: () => void
}) {
  const speakers = Object.values(state.placed).map(id => index[id]).filter(p => p?.isSpeaker)
  return (
    <Shell>
      <section className="overflow-hidden rounded-3xl bg-plum text-white">
        <div className="p-6 sm:p-10">
          <p className="text-white/80">ฉลองขึ้นบ้านใหม่แล้ว</p>
          <h1 className="font-display text-5xl tracking-wide sm:text-6xl">บ้านของคุณ</h1>
          <p className="mt-3 text-lg text-white/90" data-total>ยอดซื้อรวม {baht(spent(state.placed, index))} · ของในบ้าน {Object.keys(state.placed).length} ชิ้น</p>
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

      <p className="mt-6 text-sm text-ink/60">ขอบคุณที่ช่วยงานวิจัยของเรา {DEMO ? 'ผลนี้เก็บไว้ในเบราว์เซอร์นี้เท่านั้น (เดโม)' : 'ผลของคุณถูกบันทึกแล้ว'} · รหัสคำตอบ: <span className="font-mono">{respondent.slice(0, 8)}</span></p>
      <p className="mt-1 text-sm text-ink/60">ร้านค้าและสินค้าในเกมเป็นของจำลอง ไม่มีการซื้อขายหรือจ่ายเงินจริง</p>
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
