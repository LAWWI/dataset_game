import type { ReactNode } from 'react'
import { DEMO } from '../lib/demo'

export function Shell({ children, step, total }: { children: ReactNode; step?: number; total?: number }) {
  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-[var(--px-ink)] bg-plum-dark text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <span className="flex items-center gap-2 font-display text-lg">แต่งบ้านในฝัน{DEMO ? <span className="border-2 border-[var(--px-ink)] bg-sun px-2 py-0.5 font-sans text-xs font-bold text-ink shadow-[2px_2px_0_#1f121d]">เดโม</span> : null}</span>
          {step !== undefined && total ? <span className="text-sm text-white/80">{step}/{total}</span> : null}
        </div>
        {step !== undefined && total ? (
          <div className="h-2 bg-white/15"><div className="h-full bg-sun transition-all" style={{ width: `${(step / total) * 100}%` }} /></div>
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
