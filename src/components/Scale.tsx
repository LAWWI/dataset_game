import type { Item } from '../data/questions'
import { SCALE, SCALE_LABEL } from '../lib/scale'

export function ScaleHelp() {
  return <>แต่ละข้อมีข้อความ 2 ฝั่ง คือ <span className="font-semibold text-[#1f8a6f]">ฝั่ง A</span> และ <span className="font-semibold text-[#d2462a]">ฝั่ง B</span> แตะวงกลมที่ตรงกับคุณ ยิ่งเลือกวงที่ชิดฝั่งไหน แปลว่าคุณเป็นแบบนั้นมากเท่านั้น ถ้าพอ ๆ กันให้เลือกวงตรงกลาง</>
}

/** One two-sided personality item with five labelled circles (same look as 2.6.1). */
export function ScaleItem({ item, value, onChange }: { item: Item; value?: number; onChange: (v: number) => void }) {
  return (
    <fieldset className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/10 sm:p-5" data-item={item.id}>
      <legend className="sr-only">ฝั่ง A: {item.left.label} หรือ ฝั่ง B: {item.right.label}</legend>
      <div className="grid grid-cols-2 gap-3 text-sm sm:text-base">
        <p className="rounded-2xl border-l-4 border-mint bg-mint/10 px-3 py-2 font-semibold">
          <span className="mb-1 block text-xs font-bold text-[#1f8a6f]">ฝั่ง A</span>{item.left.label}
        </p>
        <p className="rounded-2xl border-r-4 border-coral bg-coral/10 px-3 py-2 text-right font-semibold">
          <span className="mb-1 block text-xs font-bold text-[#d2462a]">ฝั่ง B</span>{item.right.label}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-5 items-start gap-1">
        {SCALE.map(n => {
          const on = value === n
          const side = n < 3 ? 'A' : n > 3 ? 'B' : 'mid'
          const ring = side === 'A' ? 'border-mint' : side === 'B' ? 'border-coral' : 'border-ink/30'
          const fill = side === 'A' ? 'bg-mint' : side === 'B' ? 'bg-coral' : 'bg-plum'
          const size = n === 3 ? 36 : n === 1 || n === 5 ? 52 : 44
          return (
            <button key={n} type="button" onClick={() => onChange(n)} data-value={n} aria-pressed={on} aria-label={SCALE_LABEL[n - 1]}
              className="group flex flex-col items-center gap-1.5 rounded-2xl px-0.5 py-1">
              <span className={`flex items-center justify-center rounded-full border-2 transition ${on ? `${fill} ${ring} ring-4 ring-plum/25` : `bg-white ${ring} group-hover:scale-105`}`}
                style={{ width: size, height: size }}>
                {on ? <svg viewBox="0 0 24 24" className="size-5 text-white" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
              </span>
              <span className={`text-center text-[11px] leading-tight sm:text-xs ${on ? 'font-bold text-ink' : 'text-ink/60'}`}>{SCALE_LABEL[n - 1]}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 min-h-5 text-center text-sm text-ink/70" aria-live="polite">
        {value ? `คุณเลือก: ${SCALE_LABEL[value - 1]}` : 'ยังไม่ได้เลือก'}
      </p>
    </fieldset>
  )
}
