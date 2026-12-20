// What the game records, and how it becomes a saved row.
// Every shop visit is one entry in product_picks; every speaker a person saw in a shop is one label in speaker_labels.
// Like = bought. Not Like = looked at (opened its product page) but not bought, or only seen in the shop list.
import { REAL_SPEAKER_BY_ID, tierOf } from './products'
import type { QuizAnswer } from '../lib/mbti'
import { SPOT_BY_ID, type Category, type Product, type RoomId } from './catalog'

/** One product page the person opened, and how long they stayed on it. */
export interface ViewEv { item: string; ms: number; t: number }

/** One time the person opened the shop at a spot. */
export interface Visit {
  spot: string
  room: RoomId
  /** Seconds since the game started, when the shop opened. */
  t: number
  /** How long the shop stayed open. */
  ms: number
  /** Tabs (categories) the person looked at, in order. */
  tabs: Category[]
  /** Every product listed on the tabs the person looked at, in list order. */
  shown: string[]
  views: ViewEv[]
  bought: string | null
  /** The item that was at the spot before and got swapped out by this purchase or taken away. */
  removed: string | null
  /** Words typed in the shop's search box (40 characters at most each). */
  search?: string[]
  /** Filters and sorting used, in order, like "kind:portable", "brand:JBL", "sort:price_asc". */
  filters?: string[]
  /** Products the person took to checkout (bought or not). */
  checkouts?: string[]
}

export interface GameState {
  placed: Record<string, string>
  visits: Visit[]
}

export const spent = (placed: Record<string, string>, index: Record<string, Product>) =>
  Object.values(placed).reduce((s, id) => s + (index[id]?.thb ?? 0), 0)

/** Pick-compatible entry, so the picks CSV, the wide CSV and the analytics read old rounds and new shop visits alike. */
export interface ShopPick {
  round: string
  kind: 'shop'
  activity: RoomId
  field: null
  shown: string[]
  picked: string
  picked_value: Category | null
  picked_is_speaker: boolean
  ms: number
  brand?: string
  t: number
  tabs: Category[]
  views: { item: string; ms: number }[]
  removed?: string
  search?: string[]
  filters?: string[]
  checkouts?: string[]
}

export function toPicks(visits: Visit[], index: Record<string, Product>): ShopPick[] {
  return visits.map(v => {
    const p = v.bought ? index[v.bought] : undefined
    return {
      round: v.spot, kind: 'shop', activity: v.room, field: null, shown: v.shown,
      picked: v.bought ?? 'none', picked_value: p?.cat ?? null, picked_is_speaker: Boolean(p?.isSpeaker), ms: v.ms,
      ...(p?.isSpeaker ? { brand: p.brand } : {}),
      t: v.t, tabs: v.tabs, views: v.views.map(x => ({ item: x.item, ms: x.ms })),
      ...(v.removed ? { removed: v.removed } : {}),
      ...(v.search?.length ? { search: v.search } : {}),
      ...(v.filters?.length ? { filters: v.filters } : {}),
      ...(v.checkouts?.length ? { checkouts: v.checkouts } : {}),
    }
  })
}

/**
 * The database keeps product_picks under 16,000 bytes. Long sessions drop the oldest view details first, then the
 * listed ids, then the oldest visits that bought nothing; never a purchase. speaker_labels keeps every speaker seen either way.
 */
export const PICKS_LIMIT = 15000
export function fitPicks(picks: ShopPick[]): ShopPick[] {
  let out = picks
  const size = () => new TextEncoder().encode(JSON.stringify(out)).length
  for (let i = 0; size() > PICKS_LIMIT && i < out.length; i++) out = out.map((p, j) => (j === i ? { ...p, views: [], filters: undefined } : p))
  for (let i = 0; size() > PICKS_LIMIT && i < out.length; i++) out = out.map((p, j) => (j === i && p.picked === 'none' ? { ...p, shown: [] } : p))
  for (let i = 0; size() > PICKS_LIMIT && i < out.length; i++) out = out.map((p, j) => (j === i ? { ...p, shown: [] } : p))
  // last resort: drop the oldest visits that bought nothing (what was listed and opened stays in speaker_labels)
  while (size() > PICKS_LIMIT && out.some(p => p.picked === 'none')) out = out.filter((p, j) => j !== out.findIndex(x => x.picked === 'none'))
  return out
}

export type GameBasis = 'bought' | 'checkout' | 'viewed' | 'listed'
export interface GameLabel {
  round: string
  kind: 'shop'
  item: string
  label: 'Yes' | 'No'
  /**
   * bought = Yes · checkout = went to checkout and stepped back (the No closest to a Yes) · viewed = opened its page,
   * not bought · listed = only seen in the shop list (the weakest No).
   */
  basis: GameBasis
  /** Total time on the product page, over every visit. */
  ms: number
  brand: string
  room: RoomId
  /** Place in the shop list (1 = first). */
  position: number
  viewed: boolean
  views: number
  /** Still placed in the home at the end (a speaker bought and later swapped out is still Yes). */
  kept: boolean
  /** Went to checkout with it at least once. */
  checkout: boolean
  /** Speaker kind: portable, desktop or theater. */
  speaker_kind: string
}

export function buildGameLabels(state: GameState, index: Record<string, Product>): GameLabel[] {
  const out = new Map<string, GameLabel>()
  // A label's round (spot) is where its decision happened: where it was bought, else where it reached checkout,
  // else where it was first opened, else where it was first listed. The JSONL history leaves out labels from the
  // target's own round, so the products competing in one decision never explain each other.
  const moveTo = (l: GameLabel, v: Visit) => {
    if (l.round === v.spot) return
    const p = index[l.item]
    l.round = v.spot; l.room = v.room
    l.position = v.shown.filter(x => index[x]?.cat === p.cat).indexOf(l.item) + 1 || l.position
  }
  for (const v of state.visits) {
    v.shown.forEach((id, i) => {
      const p = index[id]
      if (!p?.isSpeaker || !REAL_SPEAKER_BY_ID[id]) return
      if (!out.has(id)) out.set(id, {
        round: v.spot, kind: 'shop', item: id, label: 'No', basis: 'listed', ms: 0, brand: p.brand, room: SPOT_BY_ID[v.spot].room,
        position: v.shown.filter(x => index[x]?.cat === p.cat).indexOf(id) + 1 || i + 1, viewed: false, views: 0, kept: false,
        checkout: false, speaker_kind: REAL_SPEAKER_BY_ID[id].kind,
      })
    })
    for (const ev of v.views) {
      const l = out.get(ev.item)
      if (!l) continue
      l.viewed = true; l.views++; l.ms += ev.ms
      if (l.basis === 'listed') { l.basis = 'viewed'; moveTo(l, v) }
    }
    for (const id of v.checkouts ?? []) {
      const l = out.get(id)
      if (l && l.basis !== 'bought') { l.checkout = true; if (l.basis !== 'checkout') { l.basis = 'checkout'; moveTo(l, v) } }
      else if (l) l.checkout = true
    }
    if (v.bought && out.has(v.bought)) {
      const l = out.get(v.bought)!
      if (l.basis !== 'bought') { l.label = 'Yes'; l.basis = 'bought'; moveTo(l, v) }
    }
  }
  const placed = new Set(Object.values(state.placed))
  for (const l of out.values()) l.kept = placed.has(l.item)
  return [...out.values()]
}

/**
 * The database keeps speaker_labels under 24,000 bytes. A person who pages through most of the store can see more
 * speakers than fit, so the weakest labels go first: "listed" ones (seen in a list, never opened), latest first.
 * Purchases, checkouts and opened products are always kept.
 */
export const LABELS_LIMIT = 22000
export function fitLabels(labels: GameLabel[]): GameLabel[] {
  const size = (xs: GameLabel[]) => new TextEncoder().encode(JSON.stringify(xs)).length
  if (size(labels) <= LABELS_LIMIT) return labels
  const keep = labels.filter(l => l.basis !== 'listed')
  const listed = labels.filter(l => l.basis === 'listed')
  while (listed.length && size([...keep, ...listed]) > LABELS_LIMIT) listed.pop()
  const ok = new Set([...keep, ...listed])
  return labels.filter(l => ok.has(l))
}

// ── quality ──
export const FAST_VIEW_MS = 1000
export const MIN_GAME_SEC = 120
export const FAST_MEDIAN_VIEW_MS = 1500

const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)
}

/**
 * Same columns as the quiz version. The game has no attention-check question, so attention_passed is null.
 * too_fast: the whole visit under 2 minutes, or product pages left in under 1.5 s on the median.
 * all_none: opened shops but bought nothing. straight_line: the 8 personality items all on one point.
 */
export function assessGame(state: GameState, durationSec: number, answers: QuizAnswer[]) {
  const views = state.visits.flatMap(v => v.views.map(x => x.ms))
  const median_pick_ms = median(views)
  const fast_rounds = views.filter(x => x < FAST_VIEW_MS).length
  const none_rounds = state.visits.filter(v => !v.bought).length
  const flags: string[] = []
  if (durationSec < MIN_GAME_SEC || (views.length >= 3 && median_pick_ms < FAST_MEDIAN_VIEW_MS)) flags.push('too_fast')
  if (state.visits.length && !state.visits.some(v => v.bought)) flags.push('all_none')
  if (answers.length >= 8 && answers.every(a => a.value === answers[0].value)) flags.push('straight_line')
  return { attention_passed: null, median_pick_ms, fast_rounds: Math.min(fast_rounds, 50), none_rounds: Math.min(none_rounds, 50), quality_flags: flags, quality_ok: flags.length === 0 }
}

/**
 * The speaker for the speaker_* columns: the one left on the TV stand, else any speaker still placed, else the first bought.
 * Columns use the real catalog: type = portable / desktop / theater, price = budget / mid / upper / premium by price.
 */
export function mainSpeaker(state: GameState, labels: GameLabel[]) {
  const id = (state.placed.l_tv && REAL_SPEAKER_BY_ID[state.placed.l_tv] ? state.placed.l_tv : undefined)
    ?? Object.values(state.placed).find(x => REAL_SPEAKER_BY_ID[x])
    ?? labels.find(l => l.label === 'Yes')?.item
  const s = id ? REAL_SPEAKER_BY_ID[id] : undefined
  if (!s) return undefined
  const use = s.kind === 'portable' ? 'outdoor' : s.kind === 'desktop' ? 'desk' : 'room'
  return { id: s.id, type: s.kind, style: s.style, sound: s.sound, price: tierOf(s.thb), feature: s.feature, use }
}
