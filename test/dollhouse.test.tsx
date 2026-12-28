import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dollhouse } from '../src/components/Dollhouse'
import { SPOTS, buildShops, productIndex } from '../src/game/catalog'

describe('Dollhouse', () => {
  it('mounts cleanly without throwing when canvas context is null (jsdom) and renders all 21 House spots', () => {
    const onFocusRoom = vi.fn()
    const onSpotClick = vi.fn()
    const { container, rerender } = render(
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

    // Room-first UX: clicking a spot while zoomed out selects its room instead of opening the shop directly
    fireEvent.click(container.querySelector('[data-spot="l_tv"]')!)
    expect(onFocusRoom).toHaveBeenCalledWith('living')
    expect(onSpotClick).not.toHaveBeenCalled()

    rerender(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom="living"
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
        onSpotClick={onSpotClick}
      />,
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

  it('renders zero floating text labels or + badges on the clean overview', () => {
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    const spots = [...container.querySelectorAll('button[data-spot]')]
    expect(spots).toHaveLength(21)
    expect(spots.every(s => (s.textContent ?? '').trim() === '')).toBe(true)
  })

  it('lets the player pick up and move furniture onto valid tiles in moveMode', () => {
    const onFixturesChange = vi.fn()
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
        moveMode
        onFixturesChange={onFixturesChange}
      />,
    )

    // Pick dining table (gx:5, gy:3, 2x2)
    const tableTile = container.querySelector('[data-tile="5,3"]')
    expect(tableTile).not.toBeNull()
    fireEvent.click(tableTile!)

    // Move to open floor tile (gx:6, gy:8)
    const targetTile = container.querySelector('[data-tile="6,8"]')
    expect(targetTile).not.toBeNull()
    fireEvent.click(targetTile!)

    expect(onFixturesChange).toHaveBeenCalledTimes(1)
    const moved = onFixturesChange.mock.calls[0][0].find((it: { id: string }) => it.id === 'h_din')
    expect(moved).toMatchObject({ gx: 6, gy: 8 })
  })

  it('renders placed items as 1:1 Style B pixel canvases instead of floating product photos', () => {
    const shops = buildShops()
    const index = productIndex(shops)
    const speakerId = shops.l_tv.speaker![0].id
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom="living"
        onFocusRoom={() => {}}
        placed={{ l_tv: speakerId }}
        index={index}
      />,
    )
    const spotBtn = container.querySelector('button[data-spot="l_tv"]')!
    expect(container.querySelector('canvas[data-room-upgrade="l_tv"].px-canvas')).not.toBeNull()
    expect(spotBtn.querySelector('img')).toBeNull()
  })

  it('exposes House rear deck (patio) as a separate selectable zone from front porch (outdoor)', () => {
    const onFocusRoom = vi.fn()
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
      />,
    )
    const front = container.querySelector('[data-zone="outdoor"]')
    const rear = container.querySelector('[data-zone="patio"]')
    expect(front).not.toBeNull()
    expect(rear).not.toBeNull()
    fireEvent.click(rear!)
    expect(onFocusRoom).toHaveBeenCalledWith('patio')
  })

  it('renders crisp 1:1 Style B pixel avatar and accepts theme + itemColors props', () => {
    const shops = buildShops()
    const index = productIndex(shops)
    const speakerId = shops.l_tv.speaker![0].id
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="night"
        palette="pink"
        theme="lofi"
        itemColors={{ l_tv: '#f08aa8' }}
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{ l_tv: speakerId }}
        index={index}
        playerPos={{ gx: 5, gy: 9, look: { shirt: '#ff6b4a', hair: '#3d2224' } }}
      />,
    )
    const player = container.querySelector('[data-player]')!
    expect(player.querySelector('canvas.px-canvas')).not.toBeNull()
    expect(player.querySelector('svg')).toBeNull()
  })

  it('labels outdoor zone as "ระเบียงห้อง" in apartment and "หน้าบ้าน" in house', () => {
    const { container, rerender } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    expect(container.querySelector('[data-zone="outdoor"]')?.getAttribute('aria-label')).toContain('หน้าบ้าน')
    expect(container.textContent).toContain('หน้าบ้าน')

    rerender(
      <Dollhouse
        homeType="apartment"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    expect(container.querySelector('[data-zone="outdoor"]')?.getAttribute('aria-label')).toContain('ระเบียงห้อง')
    expect(container.textContent).toContain('ระเบียงห้อง')
    expect(container.textContent).not.toContain('หน้าบ้าน')
  })

  it('labels house rear zone as "สนามหลังบ้าน" and renders a separate blurred bg canvas', () => {
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    expect(container.querySelector('[data-zone="patio"]')?.getAttribute('aria-label')).toContain('สนามหลังบ้าน')
    expect(container.textContent).toContain('สนามหลังบ้าน')
    expect(container.textContent).not.toContain('ระเบียงหลังบ้าน')
    const bgCanvas = container.querySelector('canvas[data-bg-canvas]')
    expect(bgCanvas).not.toBeNull()
    expect(bgCanvas?.className).toContain('blur-[2px]')
  })

  it('shows only dashed outline on hover; lifts, dims, and lights ray+floor rim behind furniture on select', () => {
    const { container, rerender } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom={null}
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    const livingPoly = container.querySelector('[data-zone="living"]')!

    // Hovering in overview shows ONLY a dashed outline — no lift, no dim, no ray
    fireEvent.mouseEnter(livingPoly)
    const hoverDash = container.querySelector('[data-hover-dash="living"]')
    expect(hoverDash).not.toBeNull()
    expect(hoverDash?.getAttribute('stroke-dasharray')).toBe('6 4')
    expect(container.querySelector('[data-room-dim="living"]')).toBeNull()
    expect(container.querySelector('[data-lift-canvas="living"]')).toBeNull()
    expect(container.querySelector('[data-room-ray]')).toBeNull()

    // Focusing lifts, dark-dims other rooms, and renders ray + yellow floor rim behind liftRef (z-[5] < z-[6])
    rerender(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom="bedroom"
        onFocusRoom={() => {}}
        placed={{}}
        index={{}}
      />,
    )
    expect(container.querySelector('[data-room-dim="bedroom"]')).not.toBeNull()
    const dimRect = container.querySelector('[data-room-dim="bedroom"] > rect')
    expect(Number(dimRect?.getAttribute('fill-opacity'))).toBeGreaterThanOrEqual(0.5)
    const liftEl = container.querySelector('[data-lift-canvas="bedroom"]')!
    const rayEl = container.querySelector('[data-room-ray="bedroom"]')!
    expect(liftEl.getAttribute('style')).toContain('translateY(-2.5%)')
    expect(liftEl.getAttribute('class')).toContain('anim-room-float')
    expect(rayEl.getAttribute('class')).toContain('z-[5]')
    expect(rayEl.getAttribute('class')).toContain('anim-room-float')
    expect(liftEl.getAttribute('class')).toContain('z-[6]')
    expect(rayEl.querySelector('polygon[stroke="#ffd84d"]')).not.toBeNull()
    expect(rayEl.querySelectorAll('line').length).toBeGreaterThanOrEqual(2)
    expect(rayEl.querySelectorAll('[data-dust-mote]').length).toBeGreaterThanOrEqual(6)
  })

  it('covers past viewport edges with the dim overlay and zooms out when clicking outside a room', () => {
    const onFocusRoom = vi.fn()
    const { container } = render(
      <Dollhouse
        homeType="house"
        mood="day"
        palette="teal"
        focusedRoom="patio"
        onFocusRoom={onFocusRoom}
        placed={{}}
        index={{}}
      />,
    )
    const dimSvg = container.querySelector('[data-room-dim="patio"]')!
    expect(dimSvg.getAttribute('class')).toContain('overflow-visible')
    const dimRect = dimSvg.querySelector('rect[fill="#0a0612"]')!
    expect(Number(dimRect.getAttribute('x'))).toBeLessThan(0)
    expect(Number(dimRect.getAttribute('width'))).toBeGreaterThan(960)
    const maskEl = dimSvg.querySelector('mask')!
    expect(maskEl.getAttribute('maskUnits')).toBe('userSpaceOnUse')

    // Clicking another room switches to it without zooming out
    fireEvent.click(container.querySelector('[data-zone="bedroom"]')!)
    expect(onFocusRoom).toHaveBeenCalledWith('bedroom')

    // Clicking anywhere outside playable rooms zooms out
    onFocusRoom.mockClear()
    fireEvent.click(container.querySelector('[data-scene="patio"]')!)
    expect(onFocusRoom).toHaveBeenCalledWith(null)
  })
})
