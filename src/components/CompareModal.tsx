import type { Product } from '../game/catalog'
import { STAT_KEYS, STAT_META, itemStats } from '../game/homeStats'
import { KIND_TH } from '../game/products'
import { ProductArt } from './ProductArt'

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

export function CompareModal({ items, onClose, onRemove }: {
  items: Product[]
  onClose: () => void
  onRemove: (id: string) => void
}) {
  const itemSt = items.map(itemStats)
  const rows = [
    ['แบรนด์', ...items.map(p => p.brand)],
    ['ราคา', ...items.map(p => baht(p.thb))],
    ['ประเภท', ...items.map(p => (p.kind ? KIND_TH[p.kind] : '-'))],
    ['จุดเด่น', ...items.map(p => p.specs.join(' · ') || '-')],
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cmp-title"
      data-compare-modal
    >
      <div className="px-box anim-rise max-h-[90vh] w-full max-w-2xl overflow-y-auto p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 id="cmp-title" className="font-display text-xl">เปรียบเทียบสินค้า</h3>
          <button
            type="button"
            className="px-btn flex size-11 items-center justify-center text-base font-bold"
            onClick={onClose}
            aria-label="ปิดหน้าเปรียบเทียบ"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {items.map(p => (
            <div key={p.id} className="border-2 border-[var(--px-ink)] bg-white p-3 text-ink">
              <div className="aspect-square overflow-hidden bg-[#f6f3ee] p-3">
                <ProductArt p={p} big />
              </div>
              <p className="mt-2 text-xs font-bold uppercase tracking-wide text-[#24315e]">{p.brand}</p>
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{p.name}</p>
              <p className="mt-1 font-display text-lg text-coral">{baht(p.thb)}</p>
              <button
                type="button"
                className="mt-2 min-h-11 w-full border-2 border-[var(--px-ink)] bg-[#f6f3ee] px-2 text-xs font-semibold text-ink hover:bg-sun/30"
                onClick={() => onRemove(p.id)}
              >
                เอาออกจากการเทียบ
              </button>
            </div>
          ))}
        </div>

        <table className="mt-4 w-full border-2 border-[var(--px-ink)] bg-white text-sm text-ink">
          <tbody>
            {rows.map(([label, ...vals]) => (
              <tr key={label} className="border-t-2 border-[var(--px-ink)] first:border-t-0">
                <th scope="row" className="w-24 bg-[#f3e4cd] p-2 text-left text-xs font-bold text-ink">{label}</th>
                {vals.map((v, i) => (
                  <td key={i} className="border-l border-[var(--px-ink)]/20 p-2 text-xs text-ink sm:text-sm">{v}</td>
                ))}
              </tr>
            ))}
            {STAT_KEYS.map(key => {
              const meta = STAT_META[key]
              const vals = itemSt.map(s => s[key])
              const maxVal = Math.max(...vals)
              const hasWinner = vals.some(v => v < maxVal)
              return (
                <tr key={key} className="border-t-2 border-[var(--px-ink)]">
                  <th scope="row" className="w-24 bg-[#f3e4cd] p-2 text-left text-xs font-bold text-ink">
                    {meta.label}
                  </th>
                  {vals.map((v, i) => {
                    const win = hasWinner && v === maxVal
                    return (
                      <td
                        key={i}
                        className={`border-l border-[var(--px-ink)]/20 p-2 text-xs text-ink sm:text-sm ${
                          win ? 'bg-sun/25 font-bold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 flex-1 overflow-hidden border border-[var(--px-ink)]" style={{ background: meta.track }}>
                            <div className="h-full" style={{ width: `${v * 10}%`, background: meta.color }} />
                          </div>
                          <span className="shrink-0 tabular-nums">{v}/10{win ? ' ★' : ''}</span>
                        </div>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <button type="button" className="px-btn min-h-11 px-5 text-sm font-semibold" onClick={onClose}>
            ปิดหน้าต่างนี้
          </button>
        </div>
      </div>
    </div>
  )
}
