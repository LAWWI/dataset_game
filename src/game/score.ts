// "How homely is it": feedback & finish rule.
// Finish requires at least MIN_ITEMS total placed items AND at least MIN_SPEAKERS speakers
// so any custom floorplan layout stays completable while guaranteeing rich TALLRec speaker data.
import type { Product } from './catalog'

export const MIN_ITEMS = 6
export const MIN_SPEAKERS = 2
export const LEVELS = ['ห้องโล่ง ๆ', 'เริ่มน่าอยู่', 'อบอุ่นขึ้นแล้ว', 'น่าอยู่มาก', 'บ้านในฝัน'] as const

export function homeScore(placed: Record<string, string>, index: Record<string, Product>) {
  const items = Object.values(placed).map(id => index[id]).filter(Boolean)
  const speakers = items.filter(p => p.isSpeaker).length
  const cats = new Set(items.map(p => p.cat)).size
  const goalDone = items.length >= MIN_ITEMS && speakers >= MIN_SPEAKERS
  const points = items.length * 10 + cats * 6 + speakers * 6
  const stars = Math.min(5, Math.floor(points / 32))
  return { points, stars, level: LEVELS[Math.max(0, stars - 1)] ?? LEVELS[0], cats, speakers, count: items.length, goalDone }
}

/** Side goals shown as a checklist. */
export function quests(placed: Record<string, string>, index: Record<string, Product>) {
  const s = homeScore(placed, index)
  return [
    {
      id: 'min_items',
      text: `วางของแต่งบ้านอย่างน้อย ${MIN_ITEMS} ชิ้น`,
      done: s.count >= MIN_ITEMS,
      need: true,
      progress: `${Math.min(s.count, MIN_ITEMS)}/${MIN_ITEMS}`,
    },
    {
      id: 'min_speakers',
      text: `เลือกลำโพงอย่างน้อย ${MIN_SPEAKERS} รุ่น`,
      done: s.speakers >= MIN_SPEAKERS,
      need: true,
      progress: `${Math.min(s.speakers, MIN_SPEAKERS)}/${MIN_SPEAKERS}`,
    },
    {
      id: 'variety',
      text: 'ใช้ของต่างหมวดกันอย่างน้อย 4 หมวด',
      done: s.cats >= 4,
      need: false,
      progress: `${Math.min(s.cats, 4)}/4`,
    },
  ]
}
