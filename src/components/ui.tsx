import type { ReactNode } from 'react'
import { STAT_KEYS, STAT_META, type HomeVibe, type ItemStats } from '../game/homeStats'
import { DEMO } from '../lib/demo'

export function Shell({ children, step, total }: { children: ReactNode; step?: number; total?: number }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--px-bg)' }}>
      <header className="border-b-2 border-[var(--px-ink)] bg-plum-dark text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <span className="flex items-center gap-2 font-display text-lg">
            แต่งบ้านในฝัน
            {DEMO ? (
              <span className="border-2 border-[var(--px-ink)] bg-sun px-2 py-0.5 font-sans text-xs font-bold text-ink shadow-[2px_2px_0_#1f121d]">
                เดโม
              </span>
            ) : null}
          </span>
          {step !== undefined && total ? (
            <span className="border-2 border-[var(--px-ink)] bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
              {step}/{total}
            </span>
          ) : null}
        </div>
        {step !== undefined && total ? (
          <div className="h-2.5 border-t-2 border-[var(--px-ink)] bg-white/15">
            <div className="h-full border-r-2 border-[var(--px-ink)] bg-sun transition-all" style={{ width: `${(step / total) * 100}%` }} />
          </div>
        ) : null}
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">{children}</main>
    </div>
  )
}

export function Button({ children, onClick, disabled, variant = 'primary', type = 'button' }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; variant?: 'primary' | 'ghost'; type?: 'button' | 'submit'
}) {
  const base = 'px-btn min-h-11 rounded-none px-6 py-2.5 font-semibold disabled:cursor-not-allowed disabled:opacity-40'
  const look = variant === 'primary'
    ? 'bg-coral! text-white! shadow-[inset_2px_2px_0_rgba(255,255,255,0.35),inset_-2px_-2px_0_#c2452a,3px_3px_0_var(--px-ink)]!'
    : ''
  return <button type={type} className={`${base} ${look}`} onClick={onClick} disabled={disabled}>{children}</button>
}

export function VibeBadge({ vibe, className = '' }: { vibe: HomeVibe; className?: string }) {
  return (
    <span
      data-home-vibe={vibe.id}
      className={`inline-flex items-center gap-1 border-2 border-[var(--px-ink)] bg-sun px-2.5 py-0.5 text-xs font-bold text-ink shadow-[2px_2px_0_var(--px-ink)] ${className}`}
    >
      <span aria-hidden="true">{vibe.icon}</span>
      <span>{vibe.label}</span>
    </span>
  )
}

export function StatBars({
  stats,
  max = 100,
  compact = false,
  deltas,
  showThai = false,
}: {
  stats: ItemStats
  max?: number
  compact?: boolean
  deltas?: ItemStats
  showThai?: boolean
}) {
  return (
    <ul className={compact ? 'grid gap-2 sm:grid-cols-3 sm:gap-3' : 'space-y-2.5'}>
      {STAT_KEYS.map(key => {
        const meta = STAT_META[key]
        const val = stats[key]
        const pct = max > 0 ? Math.max(0, Math.min(100, (val / max) * 100)) : 0
        const d = deltas?.[key] ?? 0
        return (
          <li key={key} className="min-w-0">
            <div className={`flex items-center justify-between gap-2 ${compact ? 'text-[11px]' : 'text-xs'} font-bold`}>
              <span className="flex min-w-0 items-center gap-1 truncate">
                <span aria-hidden="true">{meta.icon}</span>
                <span>{meta.label}</span>
                {showThai ? <span className="font-medium opacity-70">({meta.labelTh})</span> : null}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                <span>{val}{max === 10 ? `/${max}` : ''}</span>
                {d !== 0 ? (
                  <span
                    className={`border border-[var(--px-ink)] px-1 text-[10px] font-bold leading-tight ${
                      d > 0 ? 'bg-mint text-white' : 'bg-coral text-white'
                    }`}
                  >
                    {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
                  </span>
                ) : null}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${meta.label} (${meta.labelTh})`}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={val}
              className={`${compact ? 'mt-1 h-2.5' : 'mt-1 h-3.5'} w-full overflow-hidden border-2 border-[var(--px-ink)]`}
              style={{ background: meta.track }}
            >
              <div
                className="relative h-full transition-all duration-300"
                style={{ width: `${pct}%`, background: meta.color }}
              >
                <span className="absolute inset-x-0 top-0 h-1 bg-white/35" aria-hidden="true" />
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
