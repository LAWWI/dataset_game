// Implicit Like / Not Like labels for fine-tuning.
// In every round that shows speakers: the speaker the person picked = "Yes",
// every speaker shown in that round but not picked = "No".
// basis says why: picked / not_picked (another speaker was picked) / none_of_these (person pressed
// "none") / other_item (a non-speaker item was picked in a mixed round, the weakest kind of No).
// The room game (app 3.x, src/game/record.ts) writes labels of kind "shop": bought = Yes; viewed (opened the
// product page, did not buy) and listed (only seen in the shop list, the weakest No) = No.
import { type Round } from '../data/products'
import { speakerInfo } from './speakers'
import type { Pick } from '../components/Products'

export type Basis = 'picked' | 'not_picked' | 'none_of_these' | 'other_item' | 'bought' | 'checkout' | 'viewed' | 'listed'
export interface Label {
  round: string; kind: string; item: string; label: 'Yes' | 'No'; basis: Basis; ms: number
  /** Steps with a music item: whether it was swapped in for this person (absent in other steps and older rows). */
  music?: boolean
  /** The brand shown on this speaker's card for this person (absent in rows before 2.4.0). */
  brand?: string
  /** Room game only: area, place in the shop list, whether the product page was opened (and how often), still placed at the end. */
  room?: string
  position?: number
  viewed?: boolean
  views?: number
  kept?: boolean
  checkout?: boolean
  speaker_kind?: string
}

export function buildLabels(rounds: Round[], picks: Pick[]): Label[] {
  const out: Label[] = []
  for (const p of picks) {
    const r = rounds.find(x => x.id === p.round)
    if (!r) continue
    const none = p.picked === 'none'
    for (const o of r.options) {
      if (!o.isSpeaker) continue
      const yes = o.id === p.picked
      const basis: Basis = yes ? 'picked' : none ? 'none_of_these' : p.picked_is_speaker ? 'not_picked' : 'other_item'
      const music = typeof p.music === 'boolean' ? { music: p.music } : {}
      const brand = o.brand ? { brand: o.brand } : {}
      out.push({ round: r.id, kind: r.kind, item: o.id, label: yes ? 'Yes' : 'No', basis, ms: p.ms, ...music, ...brand })
    }
  }
  return out
}

type Row = Record<string, any>

export const LABEL_COLUMNS = ['response_id', 'created_at', 'mbti_type', 'age_range', 'round', 'round_kind', 'item_id', 'item_name', 'brand',
  'type', 'style', 'sound', 'price', 'feature', 'use', 'size', 'color', 'price_thb', 'label', 'like', 'basis', 'round_ms', 'music_variant',
  'attention_passed', 'median_pick_ms', 'none_rounds', 'quality_flags', 'quality_ok', 'room', 'position', 'viewed', 'views', 'kept', 'checkout']

const flagText = (r: Row) => ((r.quality_flags ?? []) as string[]).join('|')

export function labelRows(rows: Row[]): Row[] {
  const out: Row[] = []
  for (const r of rows) for (const l of (r.speaker_labels ?? []) as Label[]) {
    const s = speakerInfo(l.item)
    if (!s) continue
    out.push({ response_id: r.id, created_at: r.created_at, mbti_type: r.mbti_type, age_range: r.age_range, round: l.round, round_kind: l.kind,
      item_id: s.id, item_name: s.name, brand: l.brand ?? s.brand ?? '', type: s.type, style: s.style, sound: s.sound, price: s.price, feature: s.feature, use: s.use, size: s.size, color: s.color,
      price_thb: s.thb, label: l.label, like: l.label === 'Yes' ? 1 : 0, basis: l.basis ?? '', round_ms: l.ms ?? '', music_variant: l.music === undefined ? '' : l.music ? 1 : 0,
      attention_passed: r.attention_passed, median_pick_ms: r.median_pick_ms, none_rounds: r.none_rounds,
      quality_flags: flagText(r), quality_ok: r.quality_ok,
      room: l.room ?? '', position: l.position ?? '', viewed: l.viewed === undefined ? '' : l.viewed ? 1 : 0, views: l.views ?? '', kept: l.kept === undefined ? '' : l.kept ? 1 : 0, checkout: l.checkout === undefined ? '' : l.checkout ? 1 : 0 })
  }
  return out
}

const INSTRUCTION = 'Given the user\'s personality type, the speakers the user liked and the speakers the user did not like, identify whether the user will like the target speaker by answering "Yes." or "No.".'

/**
 * Clean subset: responses with no quality flag, without "other_item" labels (a non-speaker was picked) and without
 * "listed" labels (a speaker only seen in a shop list, never opened), the two weakest kinds of No.
 */
export function cleanRows(rows: Row[]): Row[] {
  return rows.filter(r => r.quality_ok === true)
    .map(r => ({ ...r, speaker_labels: ((r.speaker_labels ?? []) as Label[]).filter(l => l.basis !== 'other_item' && l.basis !== 'listed') }))
}

/**
 * One JSON line per shown speaker, in the instruction / input / output layout used by TALLRec-style tuning.
 * No answer leak: the user's history in the input comes only from OTHER steps, never from the step the
 * target speaker was shown in. Every step has exactly one pick, so if same-step speakers were in the history,
 * the length of the liked list (or seeing the step's winner there) would give the label away. With this rule,
 * every speaker of one step gets the same history, so the input differs only by the target speaker.
 */
export function toJsonl(rows: Row[]): string {
  const lines: string[] = []
  // a model is shown once per person, so each item has one brand: the one on its first label
  const uniq = (xs: Label[]) => {
    const seen = new Map<string, string | undefined>()
    for (const x of xs) if (!seen.has(x.item)) seen.set(x.item, x.brand)
    return [...seen].map(([id, brand]) => `"${speakerInfo(id)!.text(brand)}"`)
  }
  for (const r of rows) {
    const labels = ((r.speaker_labels ?? []) as Label[]).filter(l => speakerInfo(l.item))
    for (const t of labels) {
      const s = speakerInfo(t.item)!
      const others = labels.filter(o => o.round !== t.round && o.item !== t.item)
      const liked = uniq(others.filter(o => o.label === 'Yes'))
      const notLiked = uniq(others.filter(o => o.label === 'No' && !others.some(y => y.item === o.item && y.label === 'Yes')))
      lines.push(JSON.stringify({
        instruction: INSTRUCTION,
        input: `${r.mbti_type ? `User personality (MBTI): ${r.mbti_type}\n` : ''}User Preference: ${liked.join(', ') || 'none'}\nUser Unpreference: ${notLiked.join(', ') || 'none'}\nWhether the user will like the target speaker "${s.text(t.brand)}"?`,
        output: t.label === 'Yes' ? 'Yes.' : 'No.',
        meta: { response_id: r.id, round: t.round, round_kind: t.kind, item_id: s.id, brand: t.brand ?? s.brand ?? null, basis: t.basis, round_ms: t.ms, music_variant: t.music ?? null,
          attention_passed: r.attention_passed, median_pick_ms: r.median_pick_ms, quality_flags: r.quality_flags ?? [], quality_ok: r.quality_ok },
      }))
    }
  }
  return lines.join('\n') + (lines.length ? '\n' : '')
}
