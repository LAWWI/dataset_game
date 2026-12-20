import { useEffect, useRef, useState } from 'react'
import { leanOf, type QuizAnswer } from '../lib/mbti'
import { PROFILE_ITEMS } from '../lib/scale'
import { ScaleItem, ScaleHelp } from './Scale'
import { Button, Shell } from './ui'

const PAGES = [PROFILE_ITEMS.slice(0, 4), PROFILE_ITEMS.slice(4, 8)]

export function Profile({ onDone }: { onDone: (answers: QuizAnswer[]) => void }) {
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({})
  const shownAt = useRef(0)
  useEffect(() => { shownAt.current = performance.now(); window.scrollTo(0, 0) }, [page])
  const items = PAGES[page]
  const done = items.every(i => answers[i.id])
  const set = (id: string, value: number) => {
    const it = PROFILE_ITEMS.find(i => i.id === id)!
    setAnswers(a => ({ ...a, [id]: { q: id, axis: it.axis, activity: it.activity, value, left: it.left.pole, lean: leanOf(it.left.pole, it.right.pole, value), ms: 0 } }))
  }
  const next = () => {
    const ms = Math.round(performance.now() - shownAt.current)
    const all = { ...answers, ...Object.fromEntries(items.map(i => [i.id, { ...answers[i.id], ms }])) }
    setAnswers(all)
    if (page < PAGES.length - 1) setPage(page + 1)
    else onDone(PROFILE_ITEMS.map(i => all[i.id]))
  }
  return (
    <Shell step={page + 1} total={PAGES.length + 1}>
      <p className="text-sm font-semibold text-plum">ก่อนย้ายเข้าบ้านใหม่ ({page + 1}/{PAGES.length})</p>
      <h2 className="mt-1 font-display text-2xl leading-snug sm:text-3xl">คุณเป็นลูกบ้านแบบไหน</h2>
      <p className="mt-2 text-ink/75"><ScaleHelp /></p>
      <div className="mt-6 space-y-4">
        {items.map(i => <ScaleItem key={i.id} item={i} value={answers[i.id]?.value} onChange={v => set(i.id, v)} />)}
      </div>
      <div className="mt-6"><Button onClick={next} disabled={!done}>{page < PAGES.length - 1 ? 'ต่อไป' : 'ไปแต่งบ้านกัน'}</Button></div>
      {page > 0 ? <button className="mt-6 min-h-11 text-sm text-ink/60 underline" onClick={() => setPage(page - 1)}>ย้อนกลับ</button> : null}
    </Shell>
  )
}
