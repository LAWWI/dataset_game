import type { ReactNode } from 'react'
import { DEMO } from '../lib/demo'

export function Shell({ children, step, total }: { children: ReactNode; step?: number; total?: number }) {
  return (
    <div className="min-h-screen">
      <header className="bg-plum-dark text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <span className="flex items-center gap-2 font-display text-lg">คุณเป็นคนแบบไหน?{DEMO ? <span className="rounded-full bg-sun px-2 py-0.5 font-sans text-xs font-bold text-ink">เดโม</span> : null}</span>
          {step !== undefined && total ? <span className="text-sm text-white/80">{step}/{total}</span> : null}
        </div>
        {step !== undefined && total ? (
          <div className="h-1.5 bg-white/15"><div className="h-full bg-sun transition-all" style={{ width: `${(step / total) * 100}%` }} /></div>
        ) : null}
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">{children}</main>
    </div>
  )
}

export function Button({ children, onClick, disabled, variant = 'primary', type = 'button' }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; variant?: 'primary' | 'ghost'; type?: 'button' | 'submit'
}) {
  const base = 'min-h-11 rounded-full px-6 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40'
  const look = variant === 'primary'
    ? 'bg-coral text-white shadow-[0_4px_0_#c2452a] hover:brightness-105 active:translate-y-0.5 active:shadow-none'
    : 'border-2 border-ink/15 bg-white text-ink hover:border-ink/40'
  return <button type={type} className={`${base} ${look}`} onClick={onClick} disabled={disabled}>{children}</button>
}
