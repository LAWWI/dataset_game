import { useEffect, useRef, useState } from 'react'
import { Button, Shell } from './ui'
import { NO_USE, OWN, USES, USE_KINDS, type KindUse, type TypeUses } from '../game/uses'
import { photoOf } from '../game/photos'
import { REAL_SPEAKER_BY_ID } from '../game/products'

/** Three short questions before the game: what would you use TALLRec speaker types A, B and C for, and do you have one. */
export function SpeakerUses({ onDone }: { onDone: (answers: TypeUses) => void }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<TypeUses>({})
  const [uses, setUses] = useState<string[]>([])
  const [own, setOwn] = useState<KindUse['own'] | null>(null)
  const since = useRef(0)
  useEffect(() => { since.current = performance.now() }, [step])
  const k = USE_KINDS[step]

  const toggle = (code: string) => setUses(u =>
    code === NO_USE[0] ? (u.includes(code) ? [] : [code])
      : u.includes(code) ? u.filter(x => x !== code) : [...u.filter(x => x !== NO_USE[0]), code])

  const next = () => {
    const all = { ...answers, [k.kind]: { uses, own: own!, ms: Math.round(performance.now() - since.current) } }
    setAnswers(all)
    if (step === USE_KINDS.length - 1) { onDone(all); return }
    setStep(step + 1); setUses([]); setOwn(null)
    window.scrollTo(0, 0)
  }

  return (
    <Shell step={step + 1} total={USE_KINDS.length}>
      <p className="text-sm font-semibold text-coral">ก่อนแต่งบ้าน: ลำโพงแบบ {k.letter}</p>
      <h1 className="mt-1 font-display text-3xl">{k.title}</h1>
      <p className="mt-2 text-ink/80">{k.blurb}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {k.examples.map(id => {
          const src = photoOf(id)
          const s = REAL_SPEAKER_BY_ID[id]
          return src && s ? (
            <figure key={id} className="overflow-hidden border-2 border-[var(--px-ink)] bg-white shadow-[3px_3px_0_var(--px-ink)]">
              <img src={src} alt={`${s.brand} ${s.model}`} className="aspect-[4/3] w-full bg-white object-contain p-2" loading="lazy" />
              <figcaption className="border-t-2 border-[var(--px-ink)] bg-[#f3e4cd] px-3 py-1.5 text-sm font-medium text-ink">ตัวอย่าง: {s.brand} {s.model}</figcaption>
            </figure>
          ) : null
        })}
      </div>

      <fieldset className="mt-6">
        <legend className="font-semibold">คุณจะเอาลำโพงแบบ {k.letter} ({k.title}) ไปใช้ทำอะไร (เลือกได้หลายข้อ)</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {[...USES, NO_USE].map(([code, th]) => (
            <button key={code} type="button" data-use={code} aria-pressed={uses.includes(code)} onClick={() => toggle(code)}
              className={`min-h-11 border-2 border-[var(--px-ink)] px-4 text-left font-semibold shadow-[2px_2px_0_var(--px-ink)] transition ${uses.includes(code) ? 'bg-plum text-white' : 'bg-white text-ink hover:bg-sun/30'}`}>{th}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="font-semibold">คุณมีลำโพงแบบ {k.letter} ({k.title}) ไหม</legend>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
          {OWN.map(([code, th]) => (
            <button key={code} type="button" role="radio" data-own={code} aria-checked={own === code} onClick={() => setOwn(code)}
              className={`min-h-11 border-2 border-[var(--px-ink)] px-4 font-semibold shadow-[2px_2px_0_var(--px-ink)] transition ${own === code ? 'bg-plum text-white' : 'bg-white text-ink hover:bg-sun/30'}`}>{th}</button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8"><Button onClick={next} disabled={uses.length === 0 || !own}>{step === USE_KINDS.length - 1 ? 'ไปแต่งบ้านกัน' : 'ข้อถัดไป'}</Button></div>
    </Shell>
  )
}
