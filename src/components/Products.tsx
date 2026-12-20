import { NONE_ID, type Option, type Round } from '../data/products'
import { ProductIcon } from './ProductIcon'

export interface Pick {
  round: string
  kind: string
  activity: string
  field: string | null
  shown: string[]
  picked: string
  picked_value: string | null
  picked_is_speaker: boolean
  ms: number
  /** Linked steps: the earlier pick this step built on (null if none / not linked). */
  built_on?: string | null
  /** Steps with a music item: true when it was swapped in because earlier picks showed an interest in music. */
  music?: boolean | null
  /** The brand shown on the picked speaker (absent when no speaker was picked, and in rows before 2.4.0). */
  brand?: string | null
}

/** One pick step: a grid of options (shuffled order given by the caller) and a "none" button. */
export function PickStep({ round, order, chosen, onChoose }: {
  round: Round; order: Option[]; chosen?: string; onChoose: (o: Option | null) => void
}) {
  const wide = order.length > 6
  return (
    <>
      {round.builtOnName ? <p className="mt-1 text-sm text-ink/60" data-built-on={round.builtOn ?? ''}>ต่อจากที่คุณเลือก “{round.builtOnName}”</p> : null}
      <h2 className="mt-1 font-display text-2xl leading-snug sm:text-3xl" data-round={round.id}>{round.prompt}</h2>
      <p className="mt-1 text-ink/60">{round.hint}</p>
      <div className={`mt-6 grid grid-cols-2 gap-3 ${wide ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
        {order.map(o => (
          <button key={o.id} onClick={() => onChoose(o)} data-option={o.id} aria-pressed={chosen === o.id}
            className={`group flex flex-col items-center rounded-3xl border-2 bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-coral sm:p-4 ${chosen === o.id ? 'border-coral' : 'border-ink/10'}`}>
            <div className="flex aspect-square w-full max-w-28 items-center justify-center rounded-2xl p-3" style={{ background: `${o.tone}22` }}>
              <ProductIcon icon={o.icon} tone={o.tone} />
            </div>
            {o.brand ? <span className="mt-2 text-xs font-bold uppercase tracking-wide text-ink/70" data-brand={o.brand}>{o.brand}</span> : null}
            <span className={`${o.brand ? 'mt-0.5' : 'mt-2'} font-semibold leading-snug`}>{o.name}</span>
            {o.detail ? <span className="mt-1 text-sm text-ink/60">{o.detail}</span> : null}
          </button>
        ))}
      </div>
      {round.noneLabel ? (
        <button onClick={() => onChoose(null)} data-option={NONE_ID} aria-pressed={chosen === NONE_ID}
          className="mt-3 min-h-12 w-full rounded-2xl border-2 border-dashed border-ink/20 bg-white/60 px-4 text-ink/70 transition hover:border-coral hover:text-ink">
          {round.noneLabel}
        </button>
      ) : null}
    </>
  )
}
