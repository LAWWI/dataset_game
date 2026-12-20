import { TYPE_INFO } from '../data/types'
import type { Round } from '../data/products'
import type { Pick } from './Products'
import { ProductIcon } from './ProductIcon'
import { Button, Shell } from './ui'
import { DEMO } from '../lib/demo'

const AXES: [string, string, string, string][] = [
  ['E', 'I', 'เปิดตัว', 'เก็บตัว'], ['S', 'N', 'ใช้ประสาทสัมผัส', 'ใช้สัญชาตญาณ'],
  ['T', 'F', 'ใช้เหตุผล', 'ใช้ความรู้สึก'], ['J', 'P', 'วางแผน', 'ยืดหยุ่น'],
]

export function Result({ type, scores, picks, respondent, onRestart, rounds }: {
  rounds: Round[]; type: string; scores: Record<string, number>; picks: Pick[]; respondent: string; onRestart: () => void
}) {
  const info = TYPE_INFO[type]
  const findOpt = (round: string) => {
    const p = picks.find(x => x.round === round)
    return rounds.find(r => r.id === round)?.options.find(o => o.id === p?.picked)
  }
  const mySpeaker = ['home_wall', 'home_speaker', 'desk_item', 'kitchen_menu', 'trip_shoes', 'workout_type', 'beach_spot', 'game_genre', 'party_light'].map(findOpt).filter(Boolean)

  return (
    <Shell>
      <section className="overflow-hidden rounded-3xl text-white" style={{ background: info.color }}>
        <div className="p-6 sm:p-10">
          <p className="text-white/80">บุคลิกภาพของคุณคือ</p>
          <h1 className="font-display text-6xl tracking-wide sm:text-7xl">{type}</h1>
          <p className="mt-1 font-display text-2xl">{info.name}</p>
          <p className="mt-3 max-w-xl text-lg text-white/90">{info.blurb}</p>
        </div>
      </section>

      <section className="mt-6 space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
        {AXES.map(([a, b, la, lb]) => (
          <div key={a}>
            <div className="flex justify-between text-sm"><span>{la} ({a}) {scores[a]}%</span><span>{scores[b]}% {lb} ({b})</span></div>
            <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full" style={{ width: `${scores[a]}%`, background: info.color }} />
            </div>
          </div>
        ))}
      </section>

      {mySpeaker.length ? (
        <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
          <h2 className="font-display text-xl">สไตล์ของ {type} แบบคุณ</h2>
          <p className="mt-1 text-ink/70">ของที่คุณเลือกระหว่างกิจกรรม</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mySpeaker.map(o => o && (
              <div key={o.id} className="flex flex-col items-center rounded-2xl p-3 text-center" style={{ background: `${o.tone}18` }}>
                <div className="size-16"><ProductIcon icon={o.icon} tone={o.tone} /></div>
                {o.brand ? <span className="mt-2 text-xs font-bold uppercase tracking-wide text-ink/70">{o.brand}</span> : null}
                <span className={`${o.brand ? 'mt-0.5' : 'mt-2'} text-sm font-semibold`}>{o.name}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <p className="mt-6 text-sm text-ink/60">ขอบคุณที่ช่วยงานวิจัยของเรา {DEMO ? 'คำตอบนี้เก็บไว้ในเบราว์เซอร์นี้เท่านั้น (เดโม)' : 'คำตอบของคุณถูกบันทึกแล้ว'} · รหัสคำตอบ: <span className="font-mono">{respondent.slice(0, 8)}</span></p>
      <p className="mt-1 text-sm text-ink/60">ผลนี้ทำขึ้นเพื่อความสนุก ไม่ใช่ผลแบบทดสอบ MBTI® อย่างเป็นทางการ</p>
      <div className="mt-6 flex flex-wrap items-center gap-3"><Button variant="ghost" onClick={onRestart}>ทำอีกครั้ง</Button>{DEMO ? <a className="min-h-11 content-center px-2 underline" href="#admin">ดูหน้าผู้ดูแล (เดโม)</a> : null}</div>
    </Shell>
  )
}
