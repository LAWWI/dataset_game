import { useRef, useState } from 'react'
import { type Product } from '../game/catalog'
import { computeHomeMbti } from '../game/home-mbti'
import { homeStats } from '../game/homeStats'
import type { Pole, QuizAnswer } from '../game/mbti'
import { spent, type GameState } from '../game/record'
import type { TypeUses } from '../game/uses'
import { Dollhouse } from './Dollhouse'
import type { HomePrefs } from './Game'
import { ProductArt } from './ProductArt'
import { CREDIT_LIST } from '../game/photos'
import { renderShareCard } from '../lib/shareCard'
import { Button, Shell, StatBars, VibeBadge } from './ui'
import { DEMO } from '../lib/demo'

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`
const AXIS_LABELS: [Pole, Pole, string, string][] = [
  ['E', 'I', 'E สายสังคม', 'I สายส่วนตัว'],
  ['S', 'N', 'S ใช้งานจริง', 'N ไอเดีย/บรรยากาศ'],
  ['T', 'F', 'T เหตุผล/สเปก', 'F ความรู้สึก/โทน'],
  ['J', 'P', 'J มีแบบแผน', 'P ยืดหยุ่น/ลองใหม่'],
]

export function Result({ state, index, respondent, quiz, typeUses, onRestart, homePrefs }: {
  state: GameState; index: Record<string, Product>; respondent: string; quiz: QuizAnswer[]; typeUses: TypeUses; onRestart: () => void; homePrefs?: HomePrefs
}) {
  const prefs: HomePrefs = homePrefs ?? { homeType: 'house', mood: 'day', palette: 'teal', theme: 'japandi', itemColors: {}, lightsOn: true }
  const speakers = Object.values(state.placed).map(id => index[id]).filter(p => p?.isSpeaker)
  const mbti = computeHomeMbti(quiz, typeUses, state, index)
  const stats = homeStats(state.placed, index, prefs.itemColors, prefs.homeType)
  const houseWrapRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)
  const [exportErr, setExportErr] = useState<string | null>(null)

  const downloadCard = async () => {
    setExporting(true)
    setExportErr(null)
    try {
      const canvases = houseWrapRef.current ? [...houseWrapRef.current.querySelectorAll('canvas')] : undefined
      const url = await renderShareCard({
        homeType: prefs.homeType,
        mood: prefs.mood,
        palette: prefs.palette,
        theme: prefs.theme,
        mbti,
        placed: state.placed,
        index,
        totalSpent: spent(state.placed, index),
        sourceCanvases: canvases,
      })
      const a = document.createElement('a')
      a.href = url
      a.download = `my-home-${mbti.type.toLowerCase()}.png`
      a.click()
    } catch {
      setExportErr('ไม่สามารถบันทึกรูปได้ในเบราว์เซอร์นี้ ลองใหม่อีกครั้ง')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Shell>
      <div data-mood={prefs.mood}>
      <section className="overflow-hidden border-2 border-[var(--px-ink)] bg-plum text-white shadow-[4px_4px_0_#1f121d]">
        <div className="p-6 sm:p-10">
          <p className="text-white/80">ฉลองขึ้นบ้านใหม่แล้ว</p>
          <h1 className="font-display text-5xl tracking-wide sm:text-6xl">บ้านของคุณ</h1>
          <p className="mt-3 text-lg text-white/90" data-total>ยอดซื้อรวม {baht(spent(state.placed, index))} · ของในบ้าน {Object.keys(state.placed).length} ชิ้น</p>
        </div>
      </section>

      <section className="px-box mt-6 p-5 sm:p-7" data-home-mbti>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-coral">บุคลิกการแต่งบ้านของคุณ</p>
            <h2 className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl tracking-wider text-plum sm:text-5xl" data-mbti-type>{mbti.type}</span>
              <span className="font-display text-xl sm:text-2xl">{mbti.persona.title}</span>
            </h2>
            <p className="mt-1 text-ink/80">{mbti.persona.summary}</p>
          </div>
          {mbti.shifted ? (
            <span className="border-2 border-[var(--px-ink)] bg-sun px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_var(--px-ink)]">
              ขยับจากแบบสอบถาม ({mbti.quizType} → {mbti.type})
            </span>
          ) : null}
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {AXIS_LABELS.map(([x, y, lx, ly]) => (
            <li key={`${x}${y}`} className="border-2 border-[var(--px-ink)] bg-[#f6f3ee] p-3 shadow-[2px_2px_0_var(--px-ink)]">
              <div className="flex justify-between text-xs font-semibold">
                <span className={mbti.scores[x] > 50 ? 'text-[#1f8a6f]' : 'text-ink/60'}>{lx} {mbti.scores[x]}%</span>
                <span className={mbti.scores[x] <= 50 ? 'text-[#d2462a]' : 'text-ink/60'}>{ly} {mbti.scores[y]}%</span>
              </div>
              <div className="mt-1.5 flex h-3 overflow-hidden border-2 border-[var(--px-ink)] bg-coral/70" role="img" aria-label={`${x} ${mbti.scores[x]}% vs ${y} ${mbti.scores[y]}%`}>
                <div className="h-full border-r-2 border-[var(--px-ink)] bg-mint" style={{ width: `${mbti.scores[x]}%` }} />
              </div>
            </li>
          ))}
        </ul>

        {mbti.reasons.length ? (
          <div className="mt-4">
            <p className="text-sm font-semibold text-ink/80">สิ่งที่ช่วยกำหนดผลลัพธ์</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink/75">
              {mbti.reasons.map(r => <li key={r}>{r}</li>)}
            </ul>
          </div>
        ) : null}
        <p className="mt-4 text-xs text-ink/55">คำนวณจากแบบสอบถาม 60% · การเลือกสินค้าและลักษณะการใช้งานลำโพง 20% · การจัดวางห้อง 20% (เพื่อความสนุกในเกม ไม่ใช่แบบทดสอบ MBTI® ทางการ)</p>
      </section>

      <section className="px-box mt-6 p-5 sm:p-7" data-result-stats>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl">สถิติบ้านของคุณ</h2>
          <VibeBadge vibe={stats.vibe} />
        </div>
        <StatBars stats={stats.gauges} max={100} showThai />
        {stats.synergyReasons.length ? (
          <div className="mt-4 border-2 border-[var(--px-ink)] bg-[#f3e4cd] p-3 text-sm text-ink">
            <p className="font-bold text-[#145e4b]">โบนัส Harmony (+{stats.synergyBonus})</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs sm:text-sm">
              {stats.synergyReasons.map(r => <li key={r}>{r}</li>)}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="mt-6" ref={houseWrapRef} aria-label="ภาพรวมบ้านของคุณ">
        <Dollhouse
          homeType={prefs.homeType}
          mood={prefs.mood}
          palette={prefs.palette}
          theme={prefs.theme}
          itemColors={prefs.itemColors}
          lightsOn={prefs.lightsOn ?? true}
          focusedRoom={null}
          onFocusRoom={() => {}}
          placed={state.placed}
          index={index}
          interactive={false}
        />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={downloadCard} disabled={exporting}>
            {exporting ? 'กำลังสร้างรูป…' : 'บันทึกรูปบ้านของคุณ (PNG)'}
          </Button>
          {exportErr ? <p className="text-sm text-coral" role="alert">{exportErr}</p> : null}
        </div>
      </section>

      {speakers.length ? (
        <section className="px-box mt-6 p-5 sm:p-7">
          <h2 className="font-display text-xl">ลำโพงในบ้านของคุณ</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {speakers.map(p => (
              <li key={p.id} className="flex flex-col items-center border-2 border-[var(--px-ink)] p-3 text-center shadow-[2px_2px_0_var(--px-ink)]" style={{ background: `${p.tone}18` }}>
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
      </div>
    </Shell>
  )
}
