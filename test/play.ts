import { screen, fireEvent, within } from '@testing-library/react'
import { SPOTS } from '../src/game/catalog'

/** The 3 questions before the game (app 3.5.0): kind A music+party/have, B work/want, C movie/no. */
export const USE_PLAN = [[['music', 'party'], 'have'], [['work'], 'want'], [['movie'], 'no']] as const
export function answerUses() {
  for (const [uses, own] of USE_PLAN) {
    for (const u of uses) fireEvent.click(document.querySelector(`[data-use="${u}"]`)!)
    fireEvent.click(document.querySelector(`[data-own="${own}"]`)!)
    fireEvent.click(screen.getByRole('button', { name: /ข้อถัดไป|ไปแต่งบ้านกัน/ }))
  }
}

/** Consent → the 3 speaker-kind questions → the game (no personality items since 3.2.0). */
export function start() {
  const btn = screen.getByRole('button', { name: 'เริ่มเล่น' }) as HTMLButtonElement
  const boxes = screen.getAllByRole('checkbox')
  fireEvent.click(boxes[0]); fireEvent.click(boxes[1])
  fireEvent.click(btn)
  answerUses()
  fireEvent.click(screen.getByRole('button', { name: 'เริ่มแต่งบ้าน' }))
}

export interface SpotPlan { spot: string; tab?: string; view?: number[]; buy?: number | null; sort?: 'asc' | 'desc' }

/** Opens a spot's shop, looks at the listed products by position (0-based), buys one (or closes). Returns the listed ids. */
export function visit(plan: SpotPlan): string[] {
  const s = SPOTS.find(x => x.id === plan.spot)!
  fireEvent.click(document.querySelector(`[data-room="${s.room}"]`)!)
  fireEvent.click(document.querySelector(`[data-spot="${plan.spot}"]`)!)
  const shop = document.querySelector(`[data-shop="${plan.spot}"]`) as HTMLElement
  if (plan.tab) fireEvent.click(shop.querySelector(`[data-tab="${plan.tab}"]`)!)
  if (plan.sort) fireEvent.change(shop.querySelector('[data-sort]')!, { target: { value: plan.sort } })
  const ids = () => [...shop.querySelectorAll('button[data-item]')].map(b => (b as HTMLElement).dataset.item!)
  const listed = ids()
  for (const i of plan.view ?? []) {
    fireEvent.click(shop.querySelector(`button[data-item="${listed[i]}"]`)!)
    fireEvent.click(within(shop).getByRole('button', { name: 'กลับไปดูสินค้าอื่น' }))
  }
  if (plan.buy === undefined || plan.buy === null) {
    fireEvent.click(within(shop).getByRole('button', { name: 'ปิดร้าน ไม่ซื้อตอนนี้' }))
  } else {
    fireEvent.click(shop.querySelector(`button[data-item="${listed[plan.buy]}"]`)!)
    fireEvent.click(within(shop).getByRole('button', { name: 'ซื้อเลย' }))
    fireEvent.click(within(shop).getByRole('button', { name: 'ยืนยันการสั่งซื้อ' }))
  }
  return listed
}

export function finish(age?: string) {
  fireEvent.click(screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }))
  if (age) fireEvent.click(screen.getByText(age))
  fireEvent.click(screen.getByRole('button', { name: 'ส่งผลและดูบ้านของฉัน' }))
}
