// Speaker labels from the room game, for the CSV and for TALLRec-style fine-tuning.
//   bought (bought it to put in the home)                → Yes = like
//   viewed / checkout (opened its page, did not buy)      → History: what the person looked at; never a target
//   listed (only seen in the shop list, never opened)    → No
// The label is read from basis, so rows saved by 3.0–3.2 (which stored viewed as "No") read the same way.
// For fine-tuning only (toJsonl), History is the negative: bought = "Yes.", opened and not bought = "No.";
// speakers only listed are left out (chosen by the team on 20 Dec 2026). The CSV keeps Like / History / No.
import { speakerInfo } from './speakers'

export type LabelValue = 'Yes' | 'History' | 'No'
export type Basis = 'bought' | 'checkout' | 'viewed' | 'listed'
export interface Label {
  round: string; kind: string; item: string; label: LabelValue; basis: Basis; ms: number
  brand?: string
  /** Area, place in the shop list, whether the product page was opened (and how often), still placed at the end. */
  room?: string
  position?: number
  viewed?: boolean
  views?: number
  kept?: boolean
  checkout?: boolean
  speaker_kind?: string
}

export const labelOf = (l: Pick<Label, 'basis'>): LabelValue =>
  l.basis === 'bought' ? 'Yes' : l.basis === 'viewed' || l.basis === 'checkout' ? 'History' : 'No'

type Row = Record<string, any>
const labelsOf = (r: Row) => ((r.speaker_labels ?? []) as Label[]).filter(l => speakerInfo(l.item)).map(l => ({ ...l, label: labelOf(l) }))

export const LABEL_COLUMNS = ['response_id', 'created_at', 'age_range', 'round', 'item_id', 'item_name', 'brand',
  'type', 'style', 'sound', 'price', 'feature', 'use', 'size', 'color', 'price_thb', 'label', 'like', 'history', 'basis', 'page_ms',
  'median_pick_ms', 'none_rounds', 'quality_flags', 'quality_ok', 'room', 'position', 'viewed', 'views', 'kept', 'checkout']

const flagText = (r: Row) => ((r.quality_flags ?? []) as string[]).join('|')
const bit = (x?: boolean) => (x === undefined ? '' : x ? 1 : 0)

export function labelRows(rows: Row[]): Row[] {
  const out: Row[] = []
  for (const r of rows) for (const l of labelsOf(r)) {
    const s = speakerInfo(l.item)!
    out.push({ response_id: r.id, created_at: r.created_at, age_range: r.age_range, round: l.round,
      item_id: s.id, item_name: s.name, brand: l.brand ?? s.brand, type: s.type, style: s.style, sound: s.sound, price: s.price, feature: s.feature, use: s.use, size: s.size, color: s.color,
      price_thb: s.thb, label: l.label, like: l.label === 'Yes' ? 1 : 0, history: l.label === 'History' ? 1 : 0, basis: l.basis, page_ms: l.ms ?? '',
      median_pick_ms: r.median_pick_ms, none_rounds: r.none_rounds, quality_flags: flagText(r), quality_ok: r.quality_ok,
      room: l.room ?? '', position: l.position ?? '', viewed: bit(l.viewed), views: l.views ?? '', kept: bit(l.kept), checkout: bit(l.checkout) })
  }
  return out
}

const INSTRUCTION = 'Given the speakers the user liked and the speakers the user did not like, identify whether the user will like the target speaker by answering "Yes." or "No.".'

/** Clean subset: responses with no quality flag. */
export function cleanRows(rows: Row[]): Row[] {
  return rows.filter(r => r.quality_ok === true)
}

/**
 * One JSON line per target speaker, in the instruction / input / output layout used by TALLRec-style tuning.
 * Targets: bought = "Yes." (like), opened and not bought (History) = "No."; speakers only listed are left out.
 * Input: User Preference = bought, User Unpreference = opened and not bought, both from the person's OTHER spots only,
 * so the products that competed in one decision never explain each other (no answer leak).
 */
export function toJsonl(rows: Row[]): string {
  const lines: string[] = []
  const names = (xs: Label[]) => [...new Set(xs.map(x => x.item))].map(id => `"${speakerInfo(id)!.text()}"`)
  for (const r of rows) {
    const labels = labelsOf(r)
    for (const t of labels) {
      if (t.label === 'No') continue
      const s = speakerInfo(t.item)!
      const others = labels.filter(o => o.round !== t.round && o.item !== t.item)
      const liked = names(others.filter(o => o.label === 'Yes'))
      const notLiked = names(others.filter(o => o.label === 'History'))
      lines.push(JSON.stringify({
        instruction: INSTRUCTION,
        input: `User Preference: ${liked.join(', ') || 'none'}\nUser Unpreference: ${notLiked.join(', ') || 'none'}\nWhether the user will like the target speaker "${s.text()}"?`,
        output: t.label === 'Yes' ? 'Yes.' : 'No.',
        meta: { response_id: r.id, round: t.round, item_id: s.id, brand: t.brand ?? s.brand, basis: t.basis, page_ms: t.ms,
          median_pick_ms: r.median_pick_ms, quality_flags: r.quality_flags ?? [], quality_ok: r.quality_ok },
      }))
    }
  }
  return lines.join('\n') + (lines.length ? '\n' : '')
}
