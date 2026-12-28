import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Shop } from '../src/components/Shop'
import { SPOTS, buildShops, productIndex } from '../src/game/catalog'

afterEach(() => cleanup())

function mountSpeakerShop(extra?: Partial<Parameters<typeof Shop>[0]>) {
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
      {...extra}
    />,
  )
  return { ...view, onClose, index, spot }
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

  it('shows a helpful empty wishlist message and recovers with one click', () => {
    mountSpeakerShop()
    fireEvent.click(screen.getByRole('button', { name: /ที่ชอบ \(0\)/ }))
    screen.getByText('ยังไม่มีสินค้าที่กดถูกใจ')
    fireEvent.click(screen.getByRole('button', { name: 'ดูสินค้าทั้งหมด' }))
    expect(screen.queryByText('ยังไม่มีสินค้าที่กดถูกใจ')).toBeNull()
  })

  it('compares up to 2 speakers side-by-side, guards against a 3rd, and supports clearing', () => {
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
    fireEvent.click(within(modal as HTMLElement).getByRole('button', { name: 'ปิดหน้าต่างนี้' }))

    fireEvent.click(screen.getByRole('button', { name: 'ล้างรายการเปรียบเทียบ' }))
    expect(screen.queryByRole('button', { name: /เปรียบเทียบ \(/ })).toBeNull()
  })

  it('uses real zone roomLabel instead of generic parent room name', () => {
    const { container } = mountSpeakerShop({
      spotZone: 'patio',
      roomLabel: 'สนามหลังบ้าน',
    })
    expect(container.querySelector('header')!.textContent).toContain('สนามหลังบ้าน')
    screen.getByText(/ของแต่งสนามหลังบ้าน/)
    fireEvent.click(container.querySelector('button[data-item]')!)
    screen.getByText(/ถึงสนามหลังบ้าน/)
  })

  it('filters by price tier and resets all active filters in one click', () => {
    const { container, index } = mountSpeakerShop()
    fireEvent.click(container.querySelector('[data-price="u3"]')!)
    const filteredIds = [...container.querySelectorAll('button[data-item]')].map(el => (el as HTMLElement).dataset.item!)
    expect(filteredIds.every(id => index[id].thb <= 3000)).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: /ล้างตัวกรอง/ }))
    expect(container.querySelector('[data-price="all"]')!.getAttribute('aria-pressed')).toBe('true')
  })

  it('shows live Dollhouse room preview and pixel sprite preview with pre-purchase color swatch', () => {
    const { container, onClose } = mountSpeakerShop({
      spotZone: 'patio',
      roomLabel: 'สนามหลังบ้าน',
      homeType: 'house',
      mood: 'day',
    })
    const firstItem = container.querySelector('button[data-item]')!
    const pickedId = (firstItem as HTMLElement).dataset.item!
    fireEvent.click(firstItem)

    expect(container.querySelector(`canvas[data-sprite-preview="${pickedId}"]`)).not.toBeNull()
    fireEvent.click(container.querySelector('button[data-swatch="pink"]')!)

    fireEvent.click(screen.getByRole('button', { name: /ลองวางในห้อง/ }))
    const preview = container.querySelector('[data-room-preview]')!
    expect(preview).not.toBeNull()
    expect(preview.querySelector('[data-scene="patio"]')).not.toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    expect(container.querySelector('[data-checkout]')).toBeNull()

    fireEvent.click(within(preview as HTMLElement).getByRole('button', { name: /กลางคืน/ }))
    expect(preview.querySelector('[data-light-canvas]')).not.toBeNull()

    fireEvent.click(within(preview as HTMLElement).getByRole('button', { name: 'ซื้อชิ้นนี้เลย' }))
    expect(container.querySelector(`[data-checkout="${pickedId}"]`)).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'ยืนยันการสั่งซื้อ' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][1]).toEqual({ bought: pickedId, removed: false, color: '#f08aa8' })
  })

  it('persists lifted wishlist and compare state across shop re-mounts', () => {
    const shops = buildShops()
    const index = productIndex(shops)
    const spot = SPOTS.find(s => s.id === 'l_tv')!
    const since = { current: 0 }

    function Harness() {
      const [open, setOpen] = useState(true)
      const [wished, setWished] = useState<string[]>([])
      const [compareIds, setCompareIds] = useState<string[]>([])
      return (
        <div>
          <button type="button" onClick={() => setOpen(o => !o)}>toggle</button>
          {open ? (
            <Shop
              spot={spot}
              tabs={shops[spot.id]}
              placed={null}
              index={index}
              total={0}
              since={since}
              wished={wished}
              onToggleWish={id => setWished(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])}
              compareIds={compareIds}
              onToggleCompare={id => setCompareIds(p => p.includes(id) ? p.filter(x => x !== id) : p.length < 2 ? [...p, id] : p)}
              onClose={() => setOpen(false)}
            />
          ) : null}
        </div>
      )
    }

    const { container } = render(<Harness />)
    fireEvent.click(container.querySelector('button[data-wish]')!)
    fireEvent.click(container.querySelector('button[data-compare]')!)
    fireEvent.click(screen.getByRole('button', { name: 'ปิดร้าน ไม่ซื้อตอนนี้' }))
    fireEvent.click(screen.getByRole('button', { name: 'toggle' }))
    screen.getByRole('button', { name: /ที่ชอบ \(1\)/ })
    screen.getByRole('button', { name: /เปรียบเทียบ \(1\)/ })
  })

  it('shows Comfort, Harmony, and Luxury stat chips on cards, bars and deltas on detail/checkout, and rows in CompareModal', () => {
    const { container, index } = mountSpeakerShop({ homeType: 'house' })
    const cards = [...container.querySelectorAll('button[data-item]')]
    const firstId = (cards[0] as HTMLElement).dataset.item!
    const statRow = container.querySelector(`[data-stat-summary="${firstId}"]`)
    expect(statRow).not.toBeNull()
    expect(statRow!.textContent).toMatch(/C\s*\d+/)
    expect(statRow!.textContent).toMatch(/H\s*\d+/)
    expect(statRow!.textContent).toMatch(/L\s*\d+/)

    // Compare modal rows
    const cmpBtns = [...container.querySelectorAll('button[data-compare]')] as HTMLButtonElement[]
    fireEvent.click(cmpBtns[0])
    fireEvent.click(cmpBtns[1])
    fireEvent.click(screen.getByRole('button', { name: /เปรียบเทียบ \(2\)/ }))
    const modal = container.querySelector('[data-compare-modal]') as HTMLElement
    expect(within(modal).getByText('Comfort')).toBeTruthy()
    expect(within(modal).getByText('Harmony')).toBeTruthy()
    expect(within(modal).getByText('Luxury')).toBeTruthy()
    fireEvent.click(within(modal).getByRole('button', { name: 'ปิดหน้าต่างนี้' }))

    // Detail stat bars + unconditional checkout & negative delta when replacing expensive theater speaker with cheapest portable
    const dear = Object.values(index).filter(p => p.isSpeaker && p.kind === 'theater').sort((a, b) => b.thb - a.thb)[0]
    const cheapPortable = Object.values(index).filter(p => p.isSpeaker && p.kind === 'portable').sort((a, b) => a.thb - b.thb)[0]
    const shopTabs = buildShops().l_tv
    const view = render(
      <Shop
        spot={SPOTS.find(s => s.id === 'l_tv')!}
        tabs={{ speaker: [cheapPortable, ...shopTabs.speaker!.filter(p => p.id !== cheapPortable.id)] }}
        placed={dear.id}
        allPlaced={{ l_tv: dear.id }}
        index={{ ...index, [dear.id]: dear, [cheapPortable.id]: cheapPortable }}
        total={dear.thb}
        since={{ current: 0 }}
        onClose={vi.fn()}
      />,
    )
    const detailBtn = view.container.querySelector(`button[data-item="${cheapPortable.id}"]`)!
    fireEvent.click(detailBtn)
    const productEl = view.container.querySelector('[data-product]') as HTMLElement
    const bars = productEl.querySelectorAll('[role="progressbar"][aria-valuemax="10"]')
    expect(bars.length).toBe(3)
    expect(within(productEl).getByText(/ผลต่อบ้านของคุณ/)).toBeTruthy()
    expect(productEl.textContent).toMatch(/Luxury −\d+/)

    fireEvent.click(within(productEl).getByRole('button', { name: 'ซื้อเลย' }))
    const checkoutEl = view.container.querySelector('[data-checkout]') as HTMLElement
    expect(within(checkoutEl).getByText('ผลต่อสถิติบ้าน')).toBeTruthy()
    expect(checkoutEl.textContent).toMatch(/L −\d+/)
  })
})
