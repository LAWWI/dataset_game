// One row per person for the wide CSV. Kept out of Admin.tsx so the page file only exports components.
type Row = Record<string, any>
import { ITEMS, ITEM_BY_ID } from '../data/questions'
import { ROUND_IDS } from '../data/products'
import { SPOTS } from '../game/catalog'

export const SPEAKER_COLS = ['speaker_type', 'speaker_style', 'speaker_sound', 'speaker_price', 'speaker_feature', 'speaker_use']
const POLES = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P']

// Rows saved by an older version of the site (app 1.x, catalog spk-v2) used other question and round ids.
// Their answers still get their own columns, so nothing collected earlier is lost from the wide CSV.
interface Extra { rounds: string[]; legacyQs: string[] }
export function extraColumns(rows: Row[]): Extra {
  const rounds = new Set<string>(), legacyQs = new Set<string>()
  for (const r of rows) {
    for (const p of r.product_picks ?? []) if (p.round && p.kind !== 'shop' && !ROUND_IDS.includes(p.round)) rounds.add(p.round)
    for (const a of r.quiz_answers ?? []) if (a.q && !ITEM_BY_ID[a.q]) legacyQs.add(a.q)
  }
  return { rounds: [...rounds].sort(), legacyQs: [...legacyQs].sort() }
}

export function flatten(r: Row, extra: Extra = { rounds: [], legacyQs: [] }): Row {
  const out: Row = {
    id: r.id, created_at: r.created_at, respondent_id: r.respondent_id, app_version: r.app_version, catalog_version: r.catalog_version, mbti_type: r.mbti_type,
  }
  for (const p of POLES) out[`pct_${p}`] = r.axis_scores?.[p]
  // personality items: 1 = left description … 5 = right description (see src/data/questions.ts)
  for (const q of ITEMS) out[`item_${q.id}`] = (r.quiz_answers ?? []).find((a: Row) => a.q === q.id)?.value ?? ''
  // older version: one pole letter per question
  for (const q of extra.legacyQs) out[`v1_${q}`] = (r.quiz_answers ?? []).find((a: Row) => a.q === q)?.pole ?? ''
  for (const c of SPEAKER_COLS) out[c] = r[c]
  out.speaker_in_mixed = r.speaker_in_mixed
  out.mixed_rounds = r.mixed_rounds
  // room game (app 3.x): money, shop visits, and what was left at each spot
  Object.assign(out, { budget_thb: r.budget_thb ?? '', spent_thb: r.spent_thb ?? '', shop_visits: r.shop_visits ?? '', speakers_viewed: r.speakers_viewed ?? '', speakers_bought: r.speakers_bought ?? '' })
  for (const s of SPOTS) out[`placed_${s.id}`] = r.placed?.[s.id] ?? ''
  for (const id of [...ROUND_IDS, ...extra.rounds]) out[`pick_${id}`] = (r.product_picks ?? []).find((p: Row) => p.round === id)?.picked ?? ''
  const lab = r.speaker_labels ?? []
  out.speakers_liked = lab.filter((l: Row) => l.label === 'Yes').map((l: Row) => l.item).join('|')
  out.speakers_not_liked = lab.filter((l: Row) => l.label === 'No').map((l: Row) => l.item).join('|')
  Object.assign(out, {
    attention_passed: r.attention_passed, median_pick_ms: r.median_pick_ms, fast_rounds: r.fast_rounds, none_rounds: r.none_rounds,
    quality_flags: (r.quality_flags ?? []).join('|'), quality_ok: r.quality_ok,
  })
  Object.assign(out, { age_range: r.age_range, device: r.device, duration_sec: r.duration_sec, consent_version: r.consent_version, consent_at: r.consent_at })
  return out
}
