import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Game } from '../src/components/Game'
import { Result } from '../src/components/Result'
import { buildShops, productIndex } from '../src/game/catalog'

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

  it('keeps Result cards pinned to light parchment mood while preserving the night dollhouse', () => {
    const shops = buildShops()
    const index = productIndex(shops)
    const spk = Object.values(index).find(p => p.isSpeaker)!
    const view = render(
      <Result
        state={{ placed: { l_tv: spk.id }, visits: [], recs: [] }}
        index={index}
        respondent="test-resp-1234"
        quiz={[]}
        typeUses={{}}
        homePrefs={{ homeType: 'house', mood: 'night', palette: 'teal', theme: 'japandi', itemColors: {}, lightsOn: true }}
        onRestart={vi.fn()}
      />,
    )
    const resultStats = view.container.querySelector('[data-result-stats]')!
    expect(resultStats.closest('[data-mood="day"]')).not.toBeNull()
    expect(view.container.querySelector('[data-scene="house"]')).not.toBeNull()
  })

  it('uses an opaque high-contrast Harmony synergy pill inside night-mood Game HUD', () => {
    const shops = buildShops()
    const game = render(
      <Game
        shops={shops}
        homePrefs={{ homeType: 'house', mood: 'night', palette: 'teal', theme: 'japandi', itemColors: {}, lightsOn: true }}
        onDone={vi.fn()}
        saving={false}
        error={null}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มแต่งบ้าน' }))
    const clickTraySpot = (label: string) => {
      const tray = game.container.querySelector('[data-room-tray]')!
      const btn = [...tray.querySelectorAll('button')].find(b => b.textContent?.includes(label))!
      fireEvent.click(btn)
    }
    fireEvent.click(game.container.querySelector('[data-zone="living"]')!)
    clickTraySpot('ลำโพง')
    fireEvent.click(game.container.querySelector('button[data-item]')!)
    fireEvent.click(screen.getByRole('button', { name: 'ซื้อเลย' }))
    fireEvent.click(screen.getByRole('button', { name: 'ยืนยันการสั่งซื้อ' }))

    fireEvent.click(game.container.querySelector('[data-zone="bedroom"]')!)
    clickTraySpot('ต้นไม้')
    fireEvent.click(game.container.querySelector('button[data-item]')!)
    fireEvent.click(screen.getByRole('button', { name: 'ซื้อเลย' }))
    fireEvent.click(screen.getByRole('button', { name: 'ยืนยันการสั่งซื้อ' }))

    const strip = game.container.querySelector('[data-home-stats]')!
    expect(strip.innerHTML).not.toContain('bg-mint/25')
    expect(strip.innerHTML).toContain('bg-[#d4f3ea]')
  })
})
