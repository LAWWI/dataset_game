// "How homely is it": a game score for feedback only. It never changes the budget, the shop or what is saved,
// so it can't push anyone toward any product.
import { ROOMS, SPOTS, type Product } from './catalog'

export const MIN_PER_ROOM = 2
export const LEVELS = ['ห้องโล่ง ๆ', 'เริ่มน่าอยู่', 'อบอุ่นขึ้นแล้ว', 'น่าอยู่มาก', 'บ้านในฝัน'] as const

export function homeScore(placed: Record<string, string>, index: Record<string, Product>) {
  const items = Object.values(placed).map(id => index[id]).filter(Boolean)
  const cats = new Set(items.map(p => p.cat)).size
  const roomsDone = ROOMS.filter(r => SPOTS.filter(s => s.room === r.id && placed[s.id]).length >= MIN_PER_ROOM).length
  const points = items.length * 10 + cats * 5 + roomsDone * 10
  const stars = Math.min(5, Math.floor(points / 35))
  return { points, stars, level: LEVELS[Math.max(0, stars - 1)] ?? LEVELS[0], cats, roomsDone }
}

/** Side goals shown as a checklist. Only the first one is needed to finish; none mentions any kind of product. */
export function quests(placed: Record<string, string>, index: Record<string, Product>) {
  const count = (room: string) => SPOTS.filter(s => s.room === room && placed[s.id]).length
  const s = homeScore(placed, index)
  return [
    ...ROOMS.map(r => ({ id: `room_${r.id}`, text: `แต่ง${r.name}อย่างน้อย ${MIN_PER_ROOM} ชิ้น`, done: count(r.id) >= MIN_PER_ROOM, need: true, progress: `${Math.min(count(r.id), MIN_PER_ROOM)}/${MIN_PER_ROOM}` })),
    { id: 'variety', text: 'ใช้ของต่างหมวดกันอย่างน้อย 5 หมวด', done: s.cats >= 5, need: false, progress: `${Math.min(s.cats, 5)}/5` },
    { id: 'full', text: 'แต่งให้ครบทุกจุดในห้องใดห้องหนึ่ง', done: ROOMS.some(r => count(r.id) === SPOTS.filter(x => x.room === r.id).length), need: false, progress: '' },
  ]
}
