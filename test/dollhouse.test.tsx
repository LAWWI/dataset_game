import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dollhouse } from '../src/components/Dollhouse'
import { SPOTS } from '../src/game/catalog'

describe('Dollhouse', () => {
  it('mounts cleanly without throwing when canvas context is null (jsdom) and renders all 12 spot pins', () => {
    const onFocusRoom = vi.fn()
    const onSpotClick = vi.fn()
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
        onSpotClick={onSpotClick}
      />,
    )

    const spots = [...container.querySelectorAll('button[data-spot]')]
    expect(spots.map(b => (b as HTMLElement).dataset.spot).sort()).toEqual(
      SPOTS.map(s => s.id).sort(),
    )

    fireEvent.click(container.querySelector('[data-spot="l_tv"]')!)
    expect(onSpotClick).toHaveBeenCalledWith('l_tv')
  })

  it('allows clicking a room polygon to focus it and switching directly to another room while focused', () => {
    const onFocusRoom = vi.fn()
    const { container, rerender } = render(
      <Dollhouse
        homeType="apartment"
        mood="golden"
        palette="matcha"
        focusedRoom={null}
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
      />,
    )

    const livingZone = container.querySelector('[data-zone="living"]')
    expect(livingZone).not.toBeNull()
    fireEvent.click(livingZone!)
    expect(onFocusRoom).toHaveBeenCalledWith('living')

    rerender(
      <Dollhouse
        homeType="apartment"
        mood="golden"
        palette="matcha"
        focusedRoom="living"
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
      />,
    )

    const bedroomZone = container.querySelector('[data-zone="bedroom"]')
    expect(bedroomZone).not.toBeNull()
    fireEvent.click(bedroomZone!)
    expect(onFocusRoom).toHaveBeenCalledWith('bedroom')
  })

  it('renders non-interactive snapshot cleanly for Result page', () => {
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="night"
        palette="plum"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
        interactive={false}
      />,
    )
    expect(container.querySelectorAll('button[data-spot]').length).toBe(0)
    expect(container.querySelector('canvas')).not.toBeNull()
  })
})
