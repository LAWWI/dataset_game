import { useEffect, useRef, useState } from 'react'
import { MBTI_ITEMS, SCALE, SCALE_LABEL, leanOf, type Item, type QuizAnswer } from '../game/mbti'
import { Button, Shell } from './ui'

const PER_PAGE = 4
const PAGES = Array.from({ length: Math.ceil(MBTI_ITEMS.length / PER_PAGE) }, (_, i) => MBTI_ITEMS.slice(i * PER_PAGE, (i + 1) * PER_PAGE))

function ScaleItem({ item, value, onChange }: { item: Item; value?: number; onChange: (v: number) => void }) {
  return (
    <fieldset className="px-box p-4 sm:p-5" data-item={item.id}>
      <legend className="sr-only">ฝั่ง A: {item.left.label} หรือ ฝั่ง B: {item.right.label}</legend>
      <div className="grid grid-cols-2 gap-3 text-sm sm:text-base">
        <p className="border-2 border-[var(--px-ink)] border-l-4 border-l-mint bg-mint/15 px-3 py-2 font-semibold"><span className="mb-1 block text-xs font-bold text-[#1f8a6f]">ฝั่ง A</span>{item.left.label}</p>
        <p className="border-2 border-[var(--px-ink)] border-r-4 border-r-coral bg-coral/15 px-3 py-2 text-right font-semibold"><span className="mb-1 block text-xs font-bold text-[#d2462a]">ฝั่ง B</span>{item.right.label}</p>
      </div>
      <div className="mt-4 grid grid-cols-5 items-start gap-1">
        {SCALE.map(n => {
          const on = value === n
          const side = n < 3 ? 'A' : n > 3 ? 'B' : 'mid'
          const ring = side === 'A' ? 'border-mint' : side === 'B' ? 'border-coral' : 'border-[var(--px-ink)]/50'
          const fill = side === 'A' ? 'bg-mint' : side === 'B' ? 'bg-coral' : 'bg-plum'
          const size = n === 3 ? 36 : n === 1 || n === 5 ? 52 : 44
          return (
            <button key={n} type="button" onClick={() => onChange(n)} data-value={n} aria-pressed={on} aria-label={SCALE_LABEL[n - 1]} className="group flex flex-col items-center gap-1.5 px-0.5 py-1">
              <span className={`flex items-center justify-center border-2 transition ${on ? `${fill} border-[var(--px-ink)] shadow-[2px_2px_0_var(--px-ink)]` : `bg-white ${ring} shadow-[2px_2px_0_var(--px-ink)] group-hover:-translate-y-0.5`}`} style={{ width: size, height: size }}>
                {on ? <svg viewBox="0 0 24 24" className="size-5 text-white" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
              </span>
              <span className={`text-center text-[11px] leading-tight sm:text-xs ${on ? 'font-bold text-ink' : 'text-ink/60'}`}>{SCALE_LABEL[n - 1]}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 min-h-5 text-center text-sm text-ink/70" aria-live="polite">{value ? `คุณเลือก: ${SCALE_LABEL[value - 1]}` : 'ยังไม่ได้เลือก'}</p>
    </fieldset>
  )
}

/** The 12 personality items, 4 per page, before the speaker questions and the game. */
export function Profile({ onDone }: { onDone: (answers: QuizAnswer[]) => void }) {
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({})
  const shownAt = useRef(0)
  useEffect(() => { shownAt.current = performance.now(); window.scrollTo(0, 0) }, [page])
  const items = PAGES[page]
  const done = items.every(i => answers[i.id])
  const set = (it: Item, value: number) =>
    setAnswers(a => ({ ...a, [it.id]: { q: it.id, axis: it.axis, value, left: it.left.pole, lean: leanOf(it.left.pole, it.right.pole, value), ms: 0 } }))
  const next = () => {
    const ms = Math.round((performance.now() - shownAt.current) / items.length)
    const all = { ...answers, ...Object.fromEntries(items.map(i => [i.id, { ...answers[i.id], ms }])) }
    setAnswers(all)
    if (page < PAGES.length - 1) setPage(page + 1)
    else onDone(MBTI_ITEMS.map(i => all[i.id]))
  }
  return (
    <Shell step={page + 1} total={PAGES.length}>
      <p className="text-sm font-semibold text-plum">ก่อนย้ายเข้าบ้านใหม่ ({page + 1}/{PAGES.length})</p>
      <h2 className="mt-1 font-display text-2xl leading-snug sm:text-3xl">คุณเป็นลูกบ้านแบบไหน</h2>
      <p className="mt-2 text-ink/75">แต่ละข้อมีข้อความ 2 ฝั่ง คือ <span className="font-semibold text-[#1f8a6f]">ฝั่ง A</span> และ <span className="font-semibold text-[#d2462a]">ฝั่ง B</span> แตะวงกลมที่ตรงกับคุณ ยิ่งเลือกวงที่ชิดฝั่งไหน แปลว่าคุณเป็นแบบนั้นมากเท่านั้น ถ้าพอ ๆ กันให้เลือกวงตรงกลาง</p>
      <div className="mt-6 space-y-4">{items.map(i => <ScaleItem key={i.id} item={i} value={answers[i.id]?.value} onChange={v => set(i, v)} />)}</div>
      <div className="mt-6"><Button onClick={next} disabled={!done}>{page < PAGES.length - 1 ? 'ต่อไป' : 'ไปต่อ'}</Button></div>
      {page > 0 ? <button className="mt-6 min-h-11 text-sm text-ink/60 underline" onClick={() => setPage(page - 1)}>ย้อนกลับ</button> : null}
    </Shell>
  )
}
