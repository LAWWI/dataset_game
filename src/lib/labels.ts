// Speaker labels from the room game, for the CSV and for TALLRec-style fine-tuning.
//   bought (bought it to put in the home)                → Yes = like
//   viewed / checkout (opened its page, did not buy)      → History: what the person looked at; never a target
//   listed (only seen in the shop list, never opened)    → No
// The label is read from basis, so rows saved by 3.0–3.2 (which stored viewed as "No") read the same way.
// For fine-tuning only (toTallRecJson), History is the negative: bought = "Yes", opened and not bought = "No";
// speakers only listed are left out (chosen by the team on 20 Dec 2026). The CSV keeps Like / History / No.
import { REAL_SPEAKER_BY_ID } from '../game/products'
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

const INSTRUCTION = "Based on the provided context items and their scores, predict if the user will like the target product. Answer with 'Yes' or 'No'."

/** Clean subset: responses with no quality flag. */
export function cleanRows(rows: Row[]): Row[] {
  return rows.filter(r => r.quality_ok === true)
}

const cleanName = (name: string) => name.replace(/\s*\([^)]*[\u0E00-\u0E7F][^)]*\)\s*/g, '').trim()

/** Map catalog speakers to CE69-30 TALLRec types: A = compact/desktop/portable, B = home theater, C = PA/party. */
const typeCode = (id: string): 'A' | 'B' | 'C' => {
  const r = REAL_SPEAKER_BY_ID[id]
  if (!r) return 'A'
  if (r.shape === 'party' || r.id === 'P-BOSE-S1PROPLUS') return 'C'
  if (r.kind === 'theater') return 'B'
  return 'A'
}

/**
 * Deterministic heuristic score (0.00–1.00) derived from in-game actions to match D:\TALLRec Context items:
 * bought & kept = 0.90, bought then swapped out = 0.75, checkout & backed out = 0.55,
 * viewed (not bought) = 0.20–0.45 scaled by dwell time (0–5 s+).
 */
const interestScore = (l: Label): number => {
  if (l.basis === 'bought') return l.kept === false ? 0.75 : 0.9
  if (l.basis === 'checkout') return 0.55
  const raw = 0.2 + Math.min(0.25, Math.max(0, l.ms ?? 0) / 20000)
  return Math.round(raw * 100) / 100
}

/**
 * JSON array aligned with D:\TALLRec (instruction / input / output + meta for filtering & user-grouped splits).
 * Targets: bought = "Yes", opened and not bought (History) = "No"; speakers only listed are left out.
 * Context items come only from the person's OTHER spots, preventing same-spot answer leaks.
 */
export function toTallRecJson(rows: Row[]): string {
  const out: Row[] = []
  for (const r of rows) {
    const labels = labelsOf(r)
    for (const t of labels) {
      if (t.label === 'No') continue
      const s = speakerInfo(t.item)!
      const targetName = cleanName(s.name)
      const byItem = new Map<string, { name: string; score: number; type: 'A' | 'B' | 'C' }>()
      for (const o of labels) {
        if (o.round === t.round || o.item === t.item || o.label === 'No') continue
        const score = interestScore(o)
        const prev = byItem.get(o.item)
        if (!prev || score > prev.score) {
          byItem.set(o.item, { name: cleanName(speakerInfo(o.item)!.name), score, type: typeCode(o.item) })
        }
      }
      const ctx = [...byItem.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      const ctxLines = ctx.length
        ? ctx.map(c => `- ${c.name} (Score: ${c.score.toFixed(2)}, Type: ${c.type})`).join('\n')
        : '- none'
      out.push({
        instruction: INSTRUCTION,
        input: `Context items:\n${ctxLines}\n\nTarget Product: ${targetName}`,
        output: t.label === 'Yes' ? 'Yes' : 'No',
        meta: { response_id: r.id, round: t.round, item_id: s.id, brand: t.brand ?? s.brand, basis: t.basis, page_ms: t.ms,
          median_pick_ms: r.median_pick_ms, quality_flags: r.quality_flags ?? [], quality_ok: r.quality_ok },
      })
    }
  }
  return JSON.stringify(out, null, 2) + '\n'
}
