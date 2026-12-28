import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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

describe('Game intro home setup & play HUD', () => {
  it('lets player choose home type, theme, and color on intro with live preview, then locks them in play', () => {
    const { container } = render(<Game shops={buildShops()} onDone={vi.fn()} saving={false} error={null} />)
    const preview = container.querySelector('[data-intro-preview]')!
    expect(preview).not.toBeNull()
    expect(preview.querySelector('[data-scene="house"]')).not.toBeNull()
    expect(container.querySelectorAll('canvas[data-avatar-sprite]').length).toBe(5)

    fireEvent.click(screen.getByRole('button', { name: /อพาร์ตเมนต์/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Retro' }))
    fireEvent.click(screen.getByRole('button', { name: 'โทนสี Pink' }))
    expect(preview.querySelector('[data-scene="apartment"]')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'เริ่มแต่งบ้าน' }))

    // Locked to apartment once game starts; home type / theme / color selectors are gone
    expect(container.querySelector('[data-scene="apartment"]')).not.toBeNull()
    expect(container.querySelector('[data-intro-preview]')).toBeNull()
    expect(container.querySelector('[data-style-toggle]')).toBeNull()
    expect(container.querySelector('[data-style-panel]')).toBeNull()
    expect(screen.queryByRole('group', { name: 'แบบบ้าน' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'สไตล์ห้อง' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'โทนสี' })).toBeNull()

    // Only time cycle + lights toggle remain inline
    const timeBar = container.querySelector('[data-time-controls]') as HTMLElement
    expect(timeBar).not.toBeNull()
    expect(within(timeBar).getByRole('button', { name: /กลางวัน/ })).toBeTruthy()
    expect(within(timeBar).getByRole('button', { name: /เย็น/ })).toBeTruthy()
    expect(within(timeBar).getByRole('button', { name: /กลางคืน/ })).toBeTruthy()
    expect(timeBar.querySelector('[data-lights-toggle]')).not.toBeNull()

    fireEvent.click(within(timeBar).getByRole('button', { name: /กลางคืน/ }))
    expect(container.querySelector('[data-mood="night"]')).not.toBeNull()
  })

  it('renders live Comfort/Harmony/Luxury gauges and closes quests on Escape without unfocusing the room', () => {
    const { container } = mountGame()
    const statsStrip = container.querySelector('[data-home-stats]')
    expect(statsStrip).not.toBeNull()
    expect(statsStrip!.querySelectorAll('[role="progressbar"]').length).toBe(3)

    fireEvent.click(container.querySelector('[data-zone="living"]')!)
    expect(container.querySelector('[data-scene="living"]')).not.toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'ภารกิจ' }))
    expect(screen.getByText('ภารกิจขึ้นบ้านใหม่')).toBeTruthy()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByText('ภารกิจขึ้นบ้านใหม่')).toBeNull()
    expect(container.querySelector('[data-scene="living"]')).not.toBeNull()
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
