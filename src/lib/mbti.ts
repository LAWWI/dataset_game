import { ITEMS, type Axis, type Pole } from '../data/questions'

/** value: 1 = fully the left description, 3 = in between, 5 = fully the right description. */
export interface QuizAnswer { q: string; axis: Axis; activity: string; value: number; left: Pole; lean: Pole | '-'; ms: number }

const PAIRS: [Pole, Pole][] = [['E', 'I'], ['S', 'N'], ['T', 'F'], ['J', 'P']]

/** Which pole an answer leans to, or '-' for the middle point. */
export function leanOf(left: Pole, right: Pole, value: number): Pole | '-' {
  return value < 3 ? left : value > 3 ? right : '-'
}

/**
 * Per dichotomy, each answer gives 0–4 points toward the first pole (E, S, T, J) and the rest toward the second.
 * Percent = points / max points. A tie (exactly 50%) goes to I, N, F or P, as in the official MBTI rule.
 */
export function scoreQuiz(answers: QuizAnswer[]) {
  const scores: Record<string, number> = {}
  let type = ''
  for (const [x, y] of PAIRS) {
    const mine = answers.filter(a => a.axis === `${x}${y}`)
    const pts = mine.reduce((s, a) => s + (a.left === x ? 5 - a.value : a.value - 1), 0)
    const max = mine.length * 4 || 1
    scores[x] = Math.round((pts / max) * 100)
    scores[y] = 100 - scores[x]
    type += pts * 2 > max ? x : y
  }
  return { type, scores }
}

export const TOTAL_ITEMS = ITEMS.length
