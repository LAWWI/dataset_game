import { describe, it, expect } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { buildRounds, TOTAL_SPEAKERS, SPEAKER_BRANDS } from '../src/data/products'
import { buildLabels } from '../src/lib/labels'
import { assessQuality } from '../src/lib/quality'
import { computeStats, statsText } from '../src/lib/stats'
import { Analytics } from '../src/components/Analytics'
import { playRounds } from './walk'

// synthetic respondents built with the app's own functions: careful ones and careless ones
function fake(i: number, careless: boolean) {
  const { shown: rounds, picks } = playRounds(buildRounds(), (r, k) => careless ? (r.noneLabel ? 'none' : r.options[0].id === r.expect ? r.options[1].id : r.options[0].id)
    : r.kind === 'check' ? r.expect! : r.options[((i + k) % 4) % r.options.length].id, k => (careless ? 400 : 2500 + k * 300))
  const dur = careless ? 25 : 400
  return { id: `r${i}`, mbti_type: i % 2 ? 'INTJ' : 'ENFP', device: 'mobile', age_range: null, duration_sec: dur, product_picks: picks,
    speaker_labels: buildLabels(rounds, picks), ...assessQuality(rounds, picks, dur) }
}

describe('dataset stats', () => {
  const rows = [...Array.from({ length: 8 }, (_, i) => fake(i, false)), ...Array.from({ length: 2 }, (_, i) => fake(100 + i, true))]
  const s = computeStats(rows)
  it('counts quality from the rows', () => {
    expect(s.n).toBe(10)
    expect(s.okN).toBe(8); expect(s.okPct).toBe(80)
    expect(s.attention.passed).toBe(8); expect(s.attention.pct).toBe(80)
    expect(s.flags.find(f => f.key === 'too_fast')!.n).toBe(2)
    expect(s.flags.find(f => f.key === 'all_none')!.n).toBe(2)
    expect(s.labels.total).toBe(10 * TOTAL_SPEAKERS)
    expect(s.clean.total).toBeLessThanOrEqual(304)
    expect(s.clean.yes + s.clean.no).toBe(s.clean.total)
    expect(s.speakers.reduce((a, x) => a + x.shown, 0)).toBe(10 * TOTAL_SPEAKERS)
    // since 2.7.0 cards show no brand, so new rows stay out of the brand table
    expect(s.brandedLabels).toBe(0)
    expect(s.brands).toHaveLength(0)
    // rows from 2.4.0–2.6.x carry the brand on each label and still fill the brand table
    const branded = computeStats(rows.map(r => ({ ...r, speaker_labels: r.speaker_labels.map(l => ({ ...l, brand: SPEAKER_BRANDS[l.item][0] })) })))
    expect(branded.brandedLabels).toBe(10 * TOTAL_SPEAKERS)
    expect(branded.brands.reduce((a, x) => a + x.shown, 0)).toBe(10 * TOTAL_SPEAKERS)
    expect(branded.brands.reduce((a, x) => a + x.liked, 0)).toBe(branded.labels.yes)
    expect(s.positions.reduce((a, p) => a + p.n, 0)).toBe(s.time.picks - s.none.none)
    expect(s.mbti.find(m => m.key === 'INTJ')!.n + s.mbti.find(m => m.key === 'ENFP')!.n).toBe(10)
    const t = statsText(s)
    expect(t).not.toMatch(/NaN|undefined|Infinity/)
    console.log(t)
  })
  it('renders charts with data and an empty state with none', () => {
    render(<Analytics rows={rows} />)
    expect(screen.getByTestId('analytics').textContent).not.toMatch(/NaN|undefined|Infinity/)
    expect(document.querySelectorAll('[data-brand-row]').length).toBe(s.brands.length)
    expect(screen.getAllByText('80%').length).toBeGreaterThanOrEqual(2)
    cleanup()
    render(<Analytics rows={[]} />)
    screen.getByTestId('analytics-empty')
    expect(computeStats([]).okPct).toBe(0)
    cleanup()
  })
})
