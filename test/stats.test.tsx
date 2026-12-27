import { describe, it, expect } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { computeStats, statsText } from '../src/lib/stats'
import { Analytics } from '../src/components/Analytics'
import { gameRow } from './rows'

describe('dataset stats', () => {
  const rows = [...Array.from({ length: 8 }, (_, i) => gameRow(`r${i}`)), gameRow('x1', true), gameRow('x2', true)]
  const s = computeStats(rows)
  // Real brand names are fine in the text, even one spelt like a number word ("Infinity" is a speaker brand).
  const withoutBrands = (x: string) => s.brands.reduce((acc, b) => acc.split(b.brand).join(''), x)
  it('counts quality and like / history / no from the rows', () => {
    expect(s.n).toBe(10)
    expect(s.okN).toBe(8); expect(s.okPct).toBe(80)
    expect(s.flags.find(f => f.key === 'too_fast')!.n).toBe(2)
    expect(s.flags.find(f => f.key === 'all_none')!.n).toBe(2)
    // careful: 2 bought, 2 opened and not bought (history), the rest of 24 listed; careless: 1 history, 11 listed
    expect(s.clean).toMatchObject({ yes: 16, history: 16, total: 8 * 24 })
    expect(s.labels).toMatchObject({ yes: 16, history: 18, total: 8 * 24 + 2 * 12 })
    expect(s.labels.yes + s.labels.history + s.labels.no).toBe(s.labels.total)
    expect(s.speakers.reduce((a, x) => a + x.shown, 0)).toBe(s.labels.total)
    expect(s.brands.reduce((a, x) => a + x.liked, 0)).toBe(s.labels.yes)
    expect(s.time.views).toBe(8 * 4 + 2)
    expect(s.spentMedian).toBeGreaterThan(0)
    const t = withoutBrands(statsText(s))
    expect(t).not.toMatch(/NaN|undefined|Infinity|MBTI|บุคลิก/)
  })
  it('renders charts with data and an empty state with none', () => {
    render(<Analytics rows={rows} />)
    const text = withoutBrands(screen.getByTestId('analytics').textContent!)
    expect(text).not.toMatch(/NaN|undefined|Infinity|MBTI|บุคลิก|ความตั้งใจ/)
    expect(document.querySelectorAll('[data-brand-row]').length).toBe(s.brands.length)
    screen.getAllByText('80%')
    cleanup()
    render(<Analytics rows={[]} />)
    screen.getByTestId('analytics-empty')
    expect(computeStats([]).okPct).toBe(0)
    cleanup()
  })
})
