// Product pictures for the in-game store. A real photo the team added (src/assets/products/) is used when a product
// has one, and the drawing if it is missing or fails to load. Maker photos are copyrighted, so none is bundled.
import { useState } from 'react'
import type { Product } from '../game/catalog'
import { ProductIcon } from './ProductIcon'

const ink = '#1b1530'
const s = { stroke: ink, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const grille = (cx: number, cy: number, r: number) => <><circle cx={cx} cy={cy} r={r} fill="#fff" {...s} /><circle cx={cx} cy={cy} r={r * 0.45} fill={ink} opacity={0.75} /></>

function SpeakerDrawing({ shape, c }: { shape: NonNullable<Product['shape']>; c: string }) {
  switch (shape) {
    case 'tube':
      return <><rect x="22" y="10" width="36" height="60" rx="18" fill={c} {...s} /><rect x="27" y="22" width="26" height="36" rx="13" fill="#000" opacity={0.18} />{grille(40, 40, 7)}<rect x="34" y="62" width="12" height="4" rx="2" fill="#fff" {...s} /></>
    case 'box':
      return <><rect x="12" y="22" width="56" height="38" rx="10" fill={c} {...s} /><path d="M24 22v-6h32v6" fill="none" {...s} />{grille(28, 41, 8)}{grille(52, 41, 8)}<circle cx="40" cy="30" r="2" fill="#fff" /></>
    case 'mini':
      return <><rect x="24" y="26" width="32" height="36" rx="9" fill={c} {...s} /><path d="M32 26c0-6 4-10 8-10s8 4 8 10" fill="none" {...s} />{grille(40, 45, 9)}</>
    case 'retro':
      return <><rect x="14" y="16" width="52" height="48" rx="6" fill={c} {...s} /><rect x="18" y="20" width="44" height="30" rx="3" fill="#2b2b2b" {...s} />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M21 ${24 + i * 4.5}h38`} stroke="#555" strokeWidth={1.2} />)}<text x="40" y="58" textAnchor="middle" fontSize="6" fontFamily="serif" fill="#f4e3c1">♪</text><circle cx="24" cy="57" r="2.5" fill="#f4e3c1" /><circle cx="56" cy="57" r="2.5" fill="#f4e3c1" /></>
    case 'pebble':
      return <><ellipse cx="40" cy="62" rx="22" ry="4" fill="#000" opacity={0.12} /><path d="M16 46c0-18 10-28 24-28s24 10 24 28c0 10-10 14-24 14s-24-4-24-14z" fill={c} {...s} />{grille(40, 42, 9)}</>
    case 'pair':
      return <><rect x="8" y="18" width="26" height="46" rx="5" fill={c} {...s} /><rect x="46" y="18" width="26" height="46" rx="5" fill={c} {...s} />{grille(21, 30, 4.5)}{grille(21, 50, 8)}{grille(59, 30, 4.5)}{grille(59, 50, 8)}</>
    case 'woodpair':
      return <><rect x="8" y="16" width="26" height="48" rx="3" fill="#a8743d" {...s} /><rect x="46" y="16" width="26" height="48" rx="3" fill="#a8743d" {...s} /><rect x="11" y="19" width="20" height="42" rx="2" fill={c} {...s} /><rect x="49" y="19" width="20" height="42" rx="2" fill={c} {...s} />{grille(21, 29, 4)}{grille(21, 48, 7.5)}{grille(59, 29, 4)}{grille(59, 48, 7.5)}</>
    case 'bar':
      return <><rect x="4" y="34" width="72" height="16" rx="8" fill={c} {...s} />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <circle key={i} cx={12 + i * 5.6} cy={42} r={1.3} fill="#fff" opacity={0.6} />)}<path d="M8 54h64" stroke="#000" opacity={0.12} strokeWidth={3} /></>
    case 'tower':
      return <><rect x="12" y="4" width="22" height="72" rx="3" fill={c} {...s} /><rect x="46" y="4" width="22" height="72" rx="3" fill={c} {...s} /><path d="M17 10h12l-3 8h-6z" fill="#c4683f" {...s} /><path d="M51 10h12l-3 8h-6z" fill="#c4683f" {...s} />{grille(23, 34, 6.5)}{grille(23, 56, 6.5)}{grille(57, 34, 6.5)}{grille(57, 56, 6.5)}</>
    case 'party':
      return <><rect x="16" y="6" width="48" height="68" rx="8" fill={c} {...s} />{grille(40, 26, 11)}{grille(40, 54, 13)}<path d="M28 6v-2h24v2" fill="none" {...s} /></>
    case 'barsub':
      return <><rect x="2" y="26" width="52" height="12" rx="6" fill={c} {...s} />{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <circle key={i} cx={9 + i * 5.6} cy={32} r={1.2} fill="#fff" opacity={0.6} />)}<rect x="52" y="34" width="24" height="34" rx="5" fill={c} {...s} />{grille(64, 52, 8)}</>
  }
}

export function ProductArt({ p, big = false }: { p: Product; big?: boolean }) {
  const [broken, setBroken] = useState(false)
  if (p.img && !broken) return <img src={p.img} alt={p.name} className="size-full rounded-xl object-contain" loading="lazy" decoding="async" onError={() => setBroken(true)} />
  if (p.shape) return (
    <svg viewBox="0 0 80 80" className="size-full" role="img" aria-label={p.name}>
      <SpeakerDrawing shape={p.shape} c={p.tone} />
      {big ? <text x="40" y="78" textAnchor="middle" fontSize="5" fill={ink} opacity={0.55}>{p.brand}</text> : null}
    </svg>
  )
  return <ProductIcon icon={p.icon} tone={p.tone} />
}
