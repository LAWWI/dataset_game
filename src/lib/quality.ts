// Quality flags for each response. Nothing is dropped: rows keep every answer and carry flags
// so the dataset can be filtered later.
import type { Pick } from '../components/Products'
import type { Round } from '../data/products'
import type { QuizAnswer } from './mbti'

export const FAST_ROUND_MS = 1000      // a pick faster than this is counted as a fast round
export const FAST_MEDIAN_MS = 1500     // median pick time below this flags the whole response
export const FAST_ROUNDS_LIMIT = 4     // this many fast rounds flags the whole response
export const MIN_DURATION_SEC = 120    // whole visit (consent to submit) shorter than this
export const FAST_ITEM_PAGE_MS = 4000  // median time on a page of 4 personality items below this

export type QualityFlag = 'failed_attention' | 'too_fast' | 'same_position' | 'all_none' | 'straight_line'

export interface Quality {
  attention_passed: boolean
  median_pick_ms: number
  fast_rounds: number
  none_rounds: number
  quality_flags: QualityFlag[]
  quality_ok: boolean
}

const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)
}

export function assessQuality(rounds: Round[], picks: Pick[], durationSec: number, answers: QuizAnswer[] = []): Quality {
  const check = rounds.find(r => r.kind === 'check')
  const checkPick = picks.find(p => p.round === check?.id)
  const attention_passed = Boolean(check && checkPick && checkPick.picked === check.expect)
  const times = picks.map(p => p.ms)
  const median_pick_ms = median(times)
  const fast_rounds = times.filter(t => t < FAST_ROUND_MS).length
  const withNone = picks.filter(p => rounds.find(r => r.id === p.round)?.noneLabel)
  const none_rounds = withNone.filter(p => p.picked === 'none').length
  // same position on screen every round (button 1 every time etc.), "none" counted as its own position
  const positions = picks.map(p => (p.picked === 'none' ? 99 : p.shown.indexOf(p.picked)))
  // personality items: same point on the scale for every item, or pages answered too fast to read
  const values = answers.map(a => a.value)
  const straight = values.length >= 8 && values.every(v => v === values[0])
  const pageMs = [...new Set(answers.map(a => `${a.ms}`))].length ? median(answers.map(a => a.ms)) : Infinity
  const flags: QualityFlag[] = []
  if (!attention_passed) flags.push('failed_attention')
  if (median_pick_ms < FAST_MEDIAN_MS || fast_rounds >= FAST_ROUNDS_LIMIT || durationSec < MIN_DURATION_SEC || (answers.length > 0 && pageMs < FAST_ITEM_PAGE_MS)) flags.push('too_fast')
  if (positions.length > 3 && positions.every(x => x === positions[0])) flags.push('same_position')
  if (withNone.length && none_rounds === withNone.length) flags.push('all_none')
  if (straight) flags.push('straight_line')
  return { attention_passed, median_pick_ms, fast_rounds, none_rounds, quality_flags: flags, quality_ok: flags.length === 0 }
}
