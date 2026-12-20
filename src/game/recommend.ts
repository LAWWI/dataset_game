// In-game recommendations (app 3.6.0). Once the person has placed some things and has a shop history with speakers,
// the game shows one speaker they have not seen yet and asks "interested / not interested". Each card is either
// picked from their history (basis "similar": closest to the speakers they bought or opened) or picked at random
// (basis "random", a control group), 50/50 per card, so the two can be compared. The card's words are the same for both.
import type { Product } from './catalog'
import { REAL_SPEAKER_BY_ID, tierOf } from './products'
import type { Visit } from './record'

export interface RecAnswer {
  item: string
  basis: 'similar' | 'random'
  /** The history items the pick was based on (bought first, then opened); empty for random. */
  from: string[]
  answer: 'yes' | 'no'
  /** Things in the home when the card was shown. */
  placed: number
  ms: number
  /** Seconds since the game started, when the card was shown. */
  t: number
}

/** Show a card when the home reaches these counts of things, if the person has any speaker history. */
export const REC_AT = [3, 6, 9]
export const MAX_RECS = REC_AT.length

/** Speakers the person bought or opened, most telling first (bought, then opened, newest first). */
export function speakerHistory(visits: Visit[]): string[] {
  const bought = visits.map(v => v.bought).filter((x): x is string => !!x && !!REAL_SPEAKER_BY_ID[x])
  const viewed = visits.flatMap(v => v.views.map(e => e.item)).filter(x => REAL_SPEAKER_BY_ID[x])
  return [...new Set([...bought.reverse(), ...viewed.reverse()])]
}

/** How alike two speakers are: kind 3, brand 2, sound 1, style 1, price tier 1, main feature 1. */
export function similarity(a: string, b: string): number {
  const x = REAL_SPEAKER_BY_ID[a], y = REAL_SPEAKER_BY_ID[b]
  if (!x || !y) return 0
  return (x.kind === y.kind ? 3 : 0) + (x.brand === y.brand ? 2 : 0) + (x.sound === y.sound ? 1 : 0) + (x.style === y.style ? 1 : 0)
    + (tierOf(x.thb) === tierOf(y.thb) ? 1 : 0) + (x.feature === y.feature ? 1 : 0)
}

/**
 * The next card, or null. Candidates are shop speakers the person has not had listed, opened, bought or been shown
 * on a card. "similar" scores each candidate against the history (bought counts double) and takes the best,
 * ties broken at random; "random" takes any candidate.
 */
export function nextRec(speakers: Product[], visits: Visit[], asked: string[], rnd = Math.random): { item: string; basis: RecAnswer['basis']; from: string[] } | null {
  const history = speakerHistory(visits)
  if (!history.length) return null
  const seen = new Set([...visits.flatMap(v => [...v.shown, ...v.views.map(e => e.item), v.bought ?? '']), ...asked])
  const pool = speakers.filter(p => !seen.has(p.id))
  if (!pool.length) return null
  const basis = rnd() < 0.5 ? 'similar' : 'random'
  if (basis === 'random') return { item: pool[Math.floor(rnd() * pool.length)].id, basis, from: [] }
  const bought = new Set(visits.map(v => v.bought).filter(Boolean))
  const from = history.slice(0, 5)
  const scored = pool.map(p => ({ id: p.id, s: from.reduce((n, h) => n + similarity(p.id, h) * (bought.has(h) ? 2 : 1), 0) + rnd() * 0.01 }))
  scored.sort((a, b) => b.s - a.s)
  return { item: scored[0].id, basis, from }
}
