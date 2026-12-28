import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Game } from '../src/components/Game'
import { buildShops } from '../src/game/catalog'

afterEach(() => cleanup())

function mountGame() {
  const view = render(<Game shops={buildShops()} onDone={vi.fn()} saving={false} error={null} />)
  fireEvent.click(screen.getByRole('button', { name: 'เริ่มแต่งบ้าน' }))
  return view
}

describe('Game HUD & collapsible style panel', () => {
  it('renders live Comfort/Harmony/Luxury gauges and keeps style panel collapsed by default', () => {
    const { container } = mountGame()
    const statsStrip = container.querySelector('[data-home-stats]')
    expect(statsStrip).not.toBeNull()
    expect(statsStrip!.querySelectorAll('[role="progressbar"]').length).toBe(3)
    expect(container.querySelector('[data-style-panel]')).toBeNull()
    expect(container.querySelector('[data-style-toggle]')!.getAttribute('aria-expanded')).toBe('false')
  })

  it('toggles style panel open with lights toggle inside and closes it on Escape without unfocusing the room', () => {
    const { container } = mountGame()
    fireEvent.click(container.querySelector('[data-zone="living"]')!)
    expect(container.querySelector('[data-scene="living"]')).not.toBeNull()

    const toggle = container.querySelector('[data-style-toggle]')!
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    const panel = container.querySelector('[data-style-panel]')!
    expect(panel).not.toBeNull()
    expect(panel.querySelector('[data-lights-toggle]')).not.toBeNull()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(container.querySelector('[data-style-panel]')).toBeNull()
    expect(container.querySelector('[data-scene="living"]')).not.toBeNull()
    expect(container.querySelector('[data-room-tray="living"]')).not.toBeNull()
  })
})
