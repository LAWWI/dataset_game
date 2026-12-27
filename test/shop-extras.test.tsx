import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Shop } from '../src/components/Shop'
import { SPOTS, buildShops, productIndex } from '../src/game/catalog'

function mountSpeakerShop() {
  const shops = buildShops()
  const index = productIndex(shops)
  const spot = SPOTS.find(s => s.id === 'l_tv')!
  const onClose = vi.fn()
  const since = { current: 0 }
  const view = render(
    <Shop
      spot={spot}
      tabs={shops[spot.id]}
      placed={null}
      index={index}
      total={0}
      since={since}
      onClose={onClose}
    />,
  )
  return { ...view, onClose }
}

describe('Shop interactive extras (UI-only)', () => {
  it('toggles wishlist heart and filters down to saved shortlist', () => {
    const { container } = mountSpeakerShop()
    const hearts = container.querySelectorAll('button[data-wish]')
    expect(hearts.length).toBeGreaterThanOrEqual(2)

    const targetId = (hearts[0] as HTMLElement).dataset.wish!
    fireEvent.click(hearts[0])

    fireEvent.click(screen.getByRole('button', { name: /ที่ชอบ \(/ }))
    const cards = [...container.querySelectorAll('button[data-item]')]
    expect(cards.map(c => (c as HTMLElement).dataset.item)).toEqual([targetId])
  })

  it('compares up to 2 speakers side-by-side and guards against selecting a 3rd', () => {
    const { container } = mountSpeakerShop()
    const cmpBtns = [...container.querySelectorAll('button[data-compare]')] as HTMLButtonElement[]
    expect(cmpBtns.length).toBeGreaterThanOrEqual(3)

    fireEvent.click(cmpBtns[0])
    fireEvent.click(cmpBtns[1])
    expect(cmpBtns[2].disabled).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: /เปรียบเทียบ \(2\)/ }))
    const modal = container.querySelector('[data-compare-modal]')
    expect(modal).not.toBeNull()
    expect(within(modal as HTMLElement).getByText('เปรียบเทียบสินค้า')).toBeTruthy()
  })

  it('opens Try-in-Room preview from product detail without triggering checkout or purchase', () => {
    const { container, onClose } = mountSpeakerShop()
    const firstItem = container.querySelector('button[data-item]')!
    fireEvent.click(firstItem)

    fireEvent.click(screen.getByRole('button', { name: /ลองวางในห้อง/ }))
    expect(container.querySelector('[data-room-preview]')).not.toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    expect(container.querySelector('[data-checkout]')).toBeNull()
  })
})
