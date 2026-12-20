// The player character: a small drawn figure. Colours only; no photo or likeness of anyone.
export function AvatarFigure({ shirt, hair, facing = 1 }: { shirt: string; hair: string; facing?: 1 | -1 }) {
  const s = { stroke: '#1b1530', strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  return (
    <svg viewBox="0 0 40 60" className="h-full w-full overflow-visible" aria-hidden="true" style={{ transform: `scaleX(${facing})` }}>
      <ellipse cx="20" cy="57" rx="11" ry="3" fill="#1b1530" opacity="0.18" />
      <path d="M15 44v10M25 44v10" {...s} />
      <rect x="11" y="26" width="18" height="20" rx="7" fill={shirt} {...s} />
      <path d="M11 32l-4 8M29 32l4 8" {...s} />
      <circle cx="20" cy="17" r="11" fill="#f6d2b4" {...s} />
      <path d="M9 16c0-8 5-12 11-12s11 4 11 12c-3-4-7-5-11-5s-8 1-11 5z" fill={hair} {...s} />
      <circle cx="23" cy="18" r="1.5" fill="#1b1530" />
      <circle cx="16" cy="18" r="1.5" fill="#1b1530" />
      <path d="M17 23c2 1.5 4 1.5 6 0" {...s} fill="none" />
    </svg>
  )
}
