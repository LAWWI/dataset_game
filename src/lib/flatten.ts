// One row per person for the wide CSV. Kept out of Admin.tsx so the page file only exports components.
import { SPOTS } from '../game/catalog'
import { labelOf, type Label } from './labels'
import { USE_KINDS } from '../game/uses'

type Row = Record<string, any>
export const SPEAKER_COLS = ['speaker_type', 'speaker_style', 'speaker_sound', 'speaker_price', 'speaker_feature', 'speaker_use']

export function flatten(r: Row): Row {
  const out: Row = { id: r.id, created_at: r.created_at, respondent_id: r.respondent_id, app_version: r.app_version, catalog_version: r.catalog_version }
  // personality profile (3.6.0): type and the percent toward each pole
  out.mbti_type = r.mbti_type ?? ''
  for (const pole of ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P']) out[`mbti_${pole}`] = r.axis_scores?.[pole] ?? ''
  for (const c of SPEAKER_COLS) out[c] = r[c]
  Object.assign(out, { spent_thb: r.spent_thb ?? '', shop_visits: r.shop_visits ?? '', speakers_viewed: r.speakers_viewed ?? '', speakers_bought: r.speakers_bought ?? '' })
  // speaker kinds A/B/C: uses (codes joined by |) and whether they have one, from app 3.5.0
  for (const k of USE_KINDS) {
    const u = r.type_uses?.[k.kind]
    out[`uses_${k.kind}`] = u ? (u.uses ?? []).join('|') : ''
    out[`own_${k.kind}`] = u?.own ?? ''
  }
  // recommendation cards (3.6.0): items answered "interested" / "not interested", and by which basis
  const recs = (r.rec_feedback ?? []) as { item: string; basis: string; answer: string }[]
  const rec = (a: string, b?: string) => recs.filter(x => x.answer === a && (!b || x.basis === b)).map(x => x.item).join('|')
  Object.assign(out, { rec_yes: rec('yes'), rec_no: rec('no'), rec_similar_yes: rec('yes', 'similar'), rec_similar_no: rec('no', 'similar'), rec_random_yes: rec('yes', 'random'), rec_random_no: rec('no', 'random') })
  // the home set up in the game and its Comfort / Harmony / Luxury score (3.14.0)
  const hs = r.home_setup ?? {}, st = r.home_stats ?? {}
  Object.assign(out, {
    home_type: hs.home_type ?? '', home_theme: hs.theme ?? '', home_palette: hs.palette ?? '', home_mood: hs.mood ?? '',
    home_comfort: st.comfort ?? '', home_harmony: st.harmony ?? '', home_luxury: st.luxury ?? '', home_vibe: st.vibe ?? '',
  })
  for (const s of SPOTS) out[`placed_${s.id}`] = r.placed?.[s.id] ?? ''
  const lab = (r.speaker_labels ?? []) as Label[]
  const of = (v: string) => lab.filter(l => labelOf(l) === v).map(l => l.item).join('|')
  Object.assign(out, { speakers_liked: of('Yes'), speakers_history: of('History'), speakers_listed: of('No') })
  Object.assign(out, {
    median_pick_ms: r.median_pick_ms, fast_rounds: r.fast_rounds, none_rounds: r.none_rounds,
    quality_flags: (r.quality_flags ?? []).join('|'), quality_ok: r.quality_ok,
  })
  Object.assign(out, { age_range: r.age_range, device: r.device, duration_sec: r.duration_sec, consent_version: r.consent_version, consent_at: r.consent_at })
  return out
}
