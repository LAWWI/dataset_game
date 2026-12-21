// Display-only "Home MBTI" computed at the end of the game by blending:
//   60% pre-game 12-item quiz (scoreQuiz)
//   20% pre-game speaker-use questions (type_uses) + products bought
//   20% home arrangement + shopping behavior (placed + visits)
// The raw quiz result saved to Supabase (mbti_type / axis_scores) stays untouched so research data stays pure.
import { SPOTS, type Category, type Product } from './catalog'
import { scoreQuiz, type Axis, type Pole, type QuizAnswer } from './mbti'
import { REAL_SPEAKER_BY_ID, tierOf } from './products'
import type { GameState } from './record'
import type { TypeUses } from './uses'

const WEIGHTS = { quiz: 0.6, items: 0.2, home: 0.2 } as const
type FirstPole = 'E' | 'S' | 'T' | 'J'
const AXES: [Axis, FirstPole, Pole][] = [
  ['EI', 'E', 'I'],
  ['SN', 'S', 'N'],
  ['TF', 'T', 'F'],
  ['JP', 'J', 'P'],
]

export const HOME_PERSONAS: Record<string, { title: string; summary: string }> = {
  INTJ: { title: 'สถาปนิกแห่งความเงียบ', summary: 'ทุกจุดในบ้านมีเหตุผล ชอบเสียงแม่นยำและดีไซน์เรียบเฉียบ' },
  INTP: { title: 'นักทดลองระบบเสียง', summary: 'ชอบเปรียบเทียบสเปกและลองจัดมุมบ้านตามไอเดียของตัวเอง' },
  ENTJ: { title: 'ผู้กำกับบ้านในฝัน', summary: 'วางโครงห้องชัดเจน เลือกของที่คุ้มและทรงพลังครบทุกมุม' },
  ENTP: { title: 'นักมิกซ์ข้ามสไตล์', summary: 'สนุกกับการลองของใหม่และสลับสไตล์จนได้มุมที่ไม่เหมือนใคร' },
  INFJ: { title: 'นักออกแบบบรรยากาศ', summary: 'เน้นความหมายและความสงบ บ้านคือพื้นที่พักใจที่มีเสน่ห์' },
  INFP: { title: 'เจ้าบ้านสายละมุน', summary: 'เลือกของตามความรู้สึก อบอุ่น มีกลิ่นอายส่วนตัวในทุกมุม' },
  ENFJ: { title: 'เจ้าบ้านสายต้อนรับ', summary: 'จัดบ้านให้ทั้งสวยและอบอุ่น พร้อมต้อนรับเพื่อนได้เสมอ' },
  ENFP: { title: 'นักแต่งบ้านสายพลัง', summary: 'ชอบสีสันและลูกเล่น เปลี่ยนบรรยากาศบ้านให้มีชีวิตชีวา' },
  ISTJ: { title: 'นักจัดระเบียบมืออาชีพ', summary: 'เน้นใช้งานจริง ทนทาน ทุกชิ้นวางเข้าที่เข้าทางอย่างพอดี' },
  ISFJ: { title: 'ผู้ดูแลความอบอุ่น', summary: 'ใส่ใจรายละเอียดเล็ก ๆ ทำให้บ้านน่าอยู่และสบายใจทุกมุม' },
  ESTJ: { title: 'เจ้าบ้านสายลงมือทำ', summary: 'ตัดสินใจไว เลือกของที่ตอบโจทย์การใช้งานครบทุกห้อง' },
  ESFJ: { title: 'เจ้าของปาร์ตี้แสนอบอุ่น', summary: 'จัดมุมนั่งเล่นและสังสรรค์ให้ทุกคนรู้สึกเหมือนอยู่บ้าน' },
  ISTP: { title: 'สายมินิมอลเน้นฟังก์ชัน', summary: 'ชอบของจริงจังไม่หวือหวา เสียงตรง ใช้งานสะดวกที่สุด' },
  ISFP: { title: 'ศิลปินประจำห้อง', summary: 'เลือกจากอารมณ์ โทนสี และความกลมกลืนมากกว่าตัวเลข' },
  ESTP: { title: 'สายลุยพลังจัดเต็ม', summary: 'เลือกของสนุก เสียงดังถึงใจ พร้อมเปิดตี้ได้ทุกสถานการณ์' },
  ESFP: { title: 'สายเอนเตอร์เทนตัวจริง', summary: 'บ้านต้องมีสีสัน แสงไฟ และเสียงเพลงที่ชวนขยับได้ตลอด' },
}

export interface HomeMbtiResult {
  type: string
  quizType: string
  shifted: boolean
  scores: Record<Pole, number>
  parts: {
    quiz: Record<Pole, number>
    items: Record<Pole, number>
    home: Record<Pole, number>
  }
  persona: { title: string; summary: string }
  reasons: string[]
}

const isPaSpeaker = (id: string) => {
  const s = REAL_SPEAKER_BY_ID[id]
  return Boolean(s && (s.shape === 'party' || s.id === 'P-BOSE-S1PROPLUS'))
}

function rgbOf(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function isWarmColor(hex: string): boolean {
  const rgb = rgbOf(hex)
  if (!rgb) return false
  const [r, g, b] = rgb
  return r - b > 35 || (r > 210 && g > 195 && b < 225)
}

function isNeutralDark(hex: string): boolean {
  const rgb = rgbOf(hex)
  if (!rgb) return false
  const [r, g, b] = rgb
  const spread = Math.max(r, g, b) - Math.min(r, g, b)
  const avg = (r + g + b) / 3
  return spread < 28 && avg < 155
}

const toPct = (pos: number, neg: number, smoothing = 2) => {
  const total = pos + neg + smoothing
  const delta = total > 0 ? (pos - neg) / total : 0
  return Math.max(0, Math.min(100, Math.round(50 + delta * 50)))
}

const fillPair = (first: Pole, second: Pole, firstPct: number, out: Record<Pole, number>) => {
  out[first] = firstPct
  out[second] = 100 - firstPct
}

const zeroPoles = (): Record<Pole, number> => ({ E: 50, I: 50, S: 50, N: 50, T: 50, F: 50, J: 50, P: 50 })

const SOCIAL_USES = new Set(['party', 'karaoke', 'outdoor'])
const SOLO_USES = new Set(['relax', 'work', 'music'])
const UTILITY_CATS = new Set<Category>(['clock', 'lamp', 'chair'])
const AESTHETIC_CATS = new Set<Category>(['art', 'scent', 'vase', 'rug', 'lights'])
const WARM_DECOR_CATS = new Set<Category>(['plant', 'scent', 'rug', 'vase'])
const UTILITY_SPOTS = new Set(['l_tv', 'b_desk', 'b_bedside'])
const AESTHETIC_SPOTS = new Set(['l_wall', 'b_wall', 'l_floor', 'o_garden'])
const COZY_SPOTS = new Set(['l_sofa', 'l_floor', 'b_window'])

/** Compute the display-only Home MBTI blended from quiz, speaker uses / bought products, and room layout. */
export function computeHomeMbti(
  quiz: QuizAnswer[],
  typeUses: TypeUses,
  state: GameState,
  index: Record<string, Product>,
): HomeMbtiResult {
  const base = scoreQuiz(quiz)
  const quizScores = zeroPoles()
  for (const [, x, y] of AXES) {
    fillPair(x, y, base.scores[x] ?? 50, quizScores)
  }

  // 1) Signal from pre-game speaker uses (A/B/C) + products bought
  const iPos = { E: 0, S: 0, T: 0, J: 0 }
  const iNeg = { E: 0, S: 0, T: 0, J: 0 }
  let hasSocialUse = false
  let hasSoloUse = false
  let hasPaPick = false
  let hasWarmDecor = false
  let hasMonitorOrMinimal = false

  for (const entry of Object.values(typeUses)) {
    if (!entry) continue
    for (const u of entry.uses) {
      if (SOCIAL_USES.has(u)) { iPos.E += 1.2; hasSocialUse = true }
      if (SOLO_USES.has(u)) { iNeg.E += 0.8; hasSoloUse = true }
      if (u === 'work' || u === 'game') iPos.T += 0.6
      if (u === 'relax' || u === 'music') iNeg.T += 0.5
      if (u === 'voice') iNeg.S += 0.5
      if (u === 'exercise' || u === 'movie') iPos.S += 0.4
    }
    if (entry.own === 'have') iPos.S += 0.4
    if (entry.own === 'want') iNeg.S += 0.3
  }
  if (typeUses.pa && typeUses.pa.own !== 'no') iPos.E += 1

  const placedEntries = Object.entries(state.placed)
    .map(([spot, id]) => ({ spot, product: index[id] }))
    .filter((x): x is { spot: string; product: Product } => Boolean(x.product))

  const speakerStyles = new Set<string>()
  const brands = new Set<string>()
  for (const { product } of placedEntries) {
    brands.add(product.brand)
    if (isWarmColor(product.tone)) { iNeg.T += 0.7; hasWarmDecor = true }
    if (isNeutralDark(product.tone)) iPos.T += 0.7

    if (product.isSpeaker) {
      const s = REAL_SPEAKER_BY_ID[product.id]
      if (!s) continue
      speakerStyles.add(s.style)
      if (isPaSpeaker(s.id)) { iPos.E += 2; hasPaPick = true }
      else if (s.kind === 'desktop') iNeg.E += 1
      else if (s.kind === 'portable') iPos.E += 0.4

      if (s.feature === 'wired' || s.feature === 'waterproof' || s.feature === 'battery') iPos.S += 0.8
      if (s.feature === 'assistant' || s.feature === 'multiroom' || s.feature === 'surround') iNeg.S += 0.8
      if (s.sound === 'balanced' || s.sound === 'vocal') { iPos.T += 0.8; iPos.S += 0.4 }
      if (s.sound === 'surround') iNeg.S += 0.4
      if (s.style === 'minimal') { iPos.T += 0.7; hasMonitorOrMinimal = true }
      if (s.style === 'retro') { iNeg.T += 0.8; iNeg.S += 0.8 }
      if (s.style === 'rgb') { iPos.E += 0.8; iNeg.S += 0.6 }
      if (tierOf(s.thb) === 'budget' || tierOf(s.thb) === 'mid') iPos.S += 0.5
      if (tierOf(s.thb) === 'premium') iNeg.S += 0.5
    } else {
      if (UTILITY_CATS.has(product.cat)) iPos.S += 0.6
      if (AESTHETIC_CATS.has(product.cat)) iNeg.S += 0.6
      if (WARM_DECOR_CATS.has(product.cat)) { iNeg.T += 0.8; hasWarmDecor = true }
      if (product.cat === 'lights') iPos.E += 0.5
    }
  }

  // Cohesive styles/brands -> J; mixed/exploratory -> P
  if (placedEntries.length >= 2) {
    if (speakerStyles.size === 1) iPos.J += 1.2
    else if (speakerStyles.size >= 2) iNeg.J += 1.0
    const brandRatio = brands.size / placedEntries.length
    if (brandRatio <= 0.6) iPos.J += 1.0
    else if (brandRatio >= 0.9 && placedEntries.length >= 4) iNeg.J += 0.8
  }

  // Browsing behavior across visits
  const totalViews = state.visits.reduce((s, v) => s + v.views.length, 0)
  const totalViewMs = state.visits.reduce((s, v) => s + v.views.reduce((a, ev) => a + ev.ms, 0), 0)
  const avgViewMs = totalViews ? totalViewMs / totalViews : 0
  if (avgViewMs >= 5000) iPos.T += 0.8
  if (totalViews >= 10) iNeg.J += 1.0
  else if (placedEntries.length >= 3 && totalViews <= placedEntries.length + 2) iPos.J += 1.0

  const itemsScores = zeroPoles()
  for (const [, x, y] of AXES) {
    fillPair(x, y, toPct(iPos[x], iNeg[x]), itemsScores)
  }

  // 2) Signal from home arrangement (room balance, spots filled, swapping behavior)
  const hPos = { E: 0, S: 0, T: 0, J: 0 }
  const hNeg = { E: 0, S: 0, T: 0, J: 0 }
  const roomCounts = { living: 0, bedroom: 0, outdoor: 0 }
  let decorCount = 0
  let speakerCount = 0

  for (const { spot, product } of placedEntries) {
    const meta = SPOTS.find(s => s.id === spot)
    if (meta) roomCounts[meta.room]++
    if (product.isSpeaker) speakerCount++
    else decorCount++

    if (meta?.room === 'outdoor') hPos.E += 1.2
    if (meta?.room === 'living' && spot !== 'l_floor') hPos.E += 0.3
    if (meta?.room === 'bedroom') hNeg.E += 1.1

    if (UTILITY_SPOTS.has(spot)) { hPos.S += 0.9; hPos.T += 0.7 }
    if (AESTHETIC_SPOTS.has(spot)) hNeg.S += 0.9
    if (COZY_SPOTS.has(spot)) hNeg.T += 0.9
  }

  if (decorCount >= speakerCount + 2) hNeg.T += 0.8
  else if (speakerCount >= decorCount && speakerCount > 0) hPos.T += 0.6

  const countsArr = [roomCounts.living, roomCounts.bedroom, roomCounts.outdoor]
  const spread = Math.max(...countsArr) - Math.min(...countsArr)
  if (placedEntries.length >= 6 && spread <= 1) hPos.J += 1.5
  else if (spread >= 2) hNeg.J += 1.2

  const swaps = state.visits.filter(v => Boolean(v.removed)).length
  if (swaps === 0 && placedEntries.length >= 4) hPos.J += 1.2
  else if (swaps >= 1) hNeg.J += Math.min(2.4, swaps * 1.1)

  const homeScores = zeroPoles()
  for (const [, x, y] of AXES) {
    fillPair(x, y, toPct(hPos[x], hNeg[x]), homeScores)
  }

  // Blend 60% quiz + 20% items/uses + 20% home layout
  const scores = zeroPoles()
  let type = ''
  for (const [, x, y] of AXES) {
    const pct = Math.max(0, Math.min(100, Math.round(
      WEIGHTS.quiz * quizScores[x] + WEIGHTS.items * itemsScores[x] + WEIGHTS.home * homeScores[x],
    )))
    fillPair(x, y, pct, scores)
    type += pct > 50 ? x : y
  }

  const reasons: string[] = []
  if (roomCounts.outdoor > roomCounts.bedroom) reasons.push('เน้นตกแต่งพื้นที่นอกบ้านและมุมสังคม (หนุนฝั่ง E)')
  else if (roomCounts.bedroom > roomCounts.outdoor) reasons.push('ให้ความสำคัญกับห้องนอนและมุมส่วนตัว (หนุนฝั่ง I)')
  if (hasPaPick) reasons.push('เลือกลำโพง PA / ปาร์ตี้ (แบบ C) ไว้ในบ้าน (หนุนฝั่ง E)')
  else if (hasSocialUse && !hasSoloUse) reasons.push('ระบุการใช้ลำโพงสายปาร์ตี้/กลางแจ้ง (หนุนฝั่ง E)')
  else if (hasSoloUse && !hasSocialUse) reasons.push('เน้นใช้ลำโพงฟังเพลง/ทำงาน/พักผ่อน (หนุนฝั่ง I)')
  if (hasWarmDecor) reasons.push('เลือกของแต่งบ้านโทนอุ่น ต้นไม้ หรือกลิ่นหอม (หนุนฝั่ง F)')
  else if (hasMonitorOrMinimal) reasons.push('เลือกสไตล์มินิมอลเน้นเสียงตรงและการใช้งาน (หนุนฝั่ง T)')
  if (swaps >= 1) reasons.push(`มีการเปลี่ยนของระหว่างจัดบ้าน ${swaps} ครั้ง (หนุนฝั่ง P)`)
  else if (placedEntries.length >= 6 && spread <= 1) reasons.push('จัดครบสมดุลทั้ง 3 ห้องแบบไม่ค่อยเปลี่ยนใจ (หนุนฝั่ง J)')

  return {
    type,
    quizType: base.type,
    shifted: type !== base.type,
    scores,
    parts: { quiz: quizScores, items: itemsScores, home: homeScores },
    persona: HOME_PERSONAS[type] ?? HOME_PERSONAS.INFP,
    reasons: reasons.slice(0, 4),
  }
}
