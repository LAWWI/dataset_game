import { screen, fireEvent, within } from '@testing-library/react'

/** The 12 personality items, 4 per page: value 1 (side A) for the first two on each page, 4 for the rest. */
export function answerProfile() {
  for (let page = 0; page < 3; page++) {
    const items = [...document.querySelectorAll('fieldset[data-item]')]
    items.forEach((f, i) => fireEvent.click(f.querySelector(`[data-value="${i < 2 ? 1 : 4}"]`)!))
    fireEvent.click(screen.getByRole('button', { name: /^(ต่อไป|ไปต่อ)$/ }))
  }
}

/** Answers a recommendation card if one is showing: "interested" for the first, "not interested" after. */
export let recAnswers = 0
export function answerRec() {
  const card = document.querySelector('[data-rec]') as HTMLElement | null
  if (!card) return
  fireEvent.click(within(card).getByRole('button', { name: recAnswers++ === 0 ? 'สนใจ' : 'ไม่สนใจ' }))
}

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
  answerProfile()
  answerUses()
  fireEvent.click(screen.getByRole('button', { name: 'เริ่มแต่งบ้าน' }))
}

export interface SpotPlan { spot: string; tab?: string; view?: number[]; buy?: number | null; sort?: 'asc' | 'desc' }

/** Opens a spot's shop directly on the whole-house dollhouse, views products, buys one (or closes). Returns listed ids. */
export function visit(plan: SpotPlan): string[] {
  fireEvent.click(document.querySelector(`[data-spot="${plan.spot}"]`)!)
  // Room-first UX: if clicking from overview or another room, first click selects the room, second opens its shop.
  if (!document.querySelector(`[data-shop="${plan.spot}"]`)) {
    fireEvent.click(document.querySelector(`[data-spot="${plan.spot}"]`)!)
  }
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
    answerRec()
  }
  return listed
}

export function finish(age?: string) {
  fireEvent.click(screen.getByRole('button', { name: 'แต่งเสร็จแล้ว' }))
  if (age) fireEvent.click(screen.getByText(age))
  fireEvent.click(screen.getByRole('button', { name: 'ส่งผลและดูบ้านของฉัน' }))
}
