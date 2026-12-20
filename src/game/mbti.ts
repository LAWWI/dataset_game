// Short personality profile before the game (app 3.6.0), back by the team's request on 20 Dec 2026.
// 12 two-sided items, 3 per dichotomy (E–I, S–N, T–F, J–P), each a 5-point scale between two opposite behaviours,
// the same format as the open-source OEJTS. Items 1–8 are the "what kind of resident are you" items of app 3.1.0;
// 9–12 come from the desk items of app 2.x. Half put the first pole (E, S, T, J) on side A and half on side B,
// so answering one side every time doesn't push one way. Three items per dichotomy make an exact tie rare.
// Not an official MBTI® test.
export type Axis = 'EI' | 'SN' | 'TF' | 'JP'
export type Pole = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P'

export interface Item { id: string; axis: Axis; left: { label: string; pole: Pole }; right: { label: string; pole: Pole } }
const it = (id: string, axis: Axis, lp: Pole, l: string, rp: Pole, r: string): Item => ({ id, axis, left: { label: l, pole: lp }, right: { label: r, pole: rp } })

export const MBTI_ITEMS: Item[] = [
  it('h1', 'EI', 'E', 'ชวนเพื่อนมาช่วยแต่ง แล้วฉลองบ้านใหม่กัน', 'I', 'ค่อย ๆ แต่งเองเงียบ ๆ ตามจังหวะตัวเอง'),
  it('h3', 'SN', 'S', 'จัดตามการใช้งานจริง ของอยู่ตรงไหนหยิบง่าย', 'N', 'จัดตามบรรยากาศหรือคอนเซปต์ที่นึกภาพไว้'),
  it('h5', 'TF', 'T', 'เลือกของจากความคุ้มค่าและการใช้งาน', 'F', 'เลือกของที่ทำให้รู้สึกอบอุ่นและมีความหมาย'),
  it('h7', 'JP', 'J', 'วางผังห้องและงบไว้ครบก่อนซื้อ', 'P', 'เจอชิ้นไหนถูกใจก็ซื้อ แล้วค่อยปรับไปเรื่อย ๆ'),
  it('h2', 'EI', 'I', 'อยากให้บ้านเป็นมุมส่วนตัวไว้พักใจ', 'E', 'อยากให้บ้านเป็นที่ที่เพื่อนแวะมาได้บ่อย ๆ'),
  it('h4', 'SN', 'N', 'ชอบลองไอเดียแปลกใหม่ที่ยังไม่เคยเห็น', 'S', 'ชอบแบบที่เห็นมาแล้วว่าใช้ได้ดีจริง'),
  it('h6', 'TF', 'F', 'คนในบ้านซื้อของที่ไม่เข้ากับห้องมา ก็วางไว้เพราะไม่อยากให้เขาเสียใจ', 'T', 'คนในบ้านซื้อของที่ไม่เข้ากับห้องมา ก็บอกตรง ๆ แล้วหาทางอื่น'),
  it('h8', 'JP', 'P', 'ห้องเปลี่ยนไปเรื่อย ๆ ตามอารมณ์ก็สนุกดี', 'J', 'จัดเสร็จแล้วชอบให้ทุกอย่างอยู่ที่เดิม'),
  it('d1', 'EI', 'E', 'ทำงานได้ดีในที่ที่มีคนรอบตัว เช่น คาเฟ่', 'I', 'ทำงานได้ดีในมุมเงียบ ๆ ไม่มีใครรบกวน'),
  it('d4', 'SN', 'N', 'สนใจว่างานนี้จะไปต่อยอดอะไรได้อีก', 'S', 'สนใจว่างานนี้ต้องทำอะไรบ้างให้เสร็จจริง'),
  it('d5', 'TF', 'T', 'รับคำติแบบตรง ๆ ชัด ๆ ได้สบาย', 'F', 'ชอบคำติที่พูดอย่างใส่ใจความรู้สึก'),
  it('d8', 'JP', 'P', 'โต๊ะรก ๆ หน่อย แต่รู้ว่าของอยู่ตรงไหน', 'J', 'โต๊ะเป็นระเบียบ ของทุกชิ้นมีที่ของมัน'),
]

export const SCALE = [1, 2, 3, 4, 5]
/** What each circle means (the stored value stays 1–5: 1 = side A, 5 = side B). */
export const SCALE_LABEL = ['ใช่ฝั่ง A มาก', 'ค่อนไปทาง A', 'พอ ๆ กัน', 'ค่อนไปทาง B', 'ใช่ฝั่ง B มาก']

/** value: 1 = fully side A, 3 = in between, 5 = fully side B. */
export interface QuizAnswer { q: string; axis: Axis; value: number; left: Pole; lean: Pole | '-'; ms: number }

const PAIRS: [Pole, Pole][] = [['E', 'I'], ['S', 'N'], ['T', 'F'], ['J', 'P']]
export const leanOf = (left: Pole, right: Pole, value: number): Pole | '-' => (value < 3 ? left : value > 3 ? right : '-')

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
