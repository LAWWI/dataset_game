// The live database already holds rows saved by app 1.0.0 (catalog spk-v2, 12 pole questions, round ids r1_…).
// Exports and the dashboard must keep working with those rows mixed with new ones, and keep their answers.
import { it, expect } from 'vitest'
import { makeRow } from './walk'
import { TOTAL_SPEAKERS } from '../src/data/products'
import { extraColumns, flatten } from '../src/lib/flatten'
import { labelRows, toJsonl } from '../src/lib/labels'
import { computeStats } from '../src/lib/stats'

const oldRow = {
  id: 'old1', created_at: '2026-12-12T06:00:55Z', respondent_id: 'x', mbti_type: 'ENFP', app_version: '1.0.0', catalog_version: 'spk-v2',
  axis_scores: { E: 67, I: 33, S: 33, N: 67, T: 33, F: 67, J: 33, P: 67 },
  quiz_answers: [{ q: 'q1', axis: 'EI', pole: 'E', choice: 'a' }, { q: 'q2', axis: 'SN', pole: 'N', choice: 'b' }],
  product_picks: [
    { round: 'r2_spk_type', kind: 'speaker', field: 'speaker_type', shown: ['S01', 'S11', 'S21', 'S31'], picked: 'S11', picked_value: 'smart', picked_is_speaker: true, ms: 3000 },
    { round: 'r_check', kind: 'check', field: null, shown: ['a', 'b'], picked: 'a', picked_value: 'a', picked_is_speaker: false, ms: 2000 },
  ],
  speaker_labels: [
    { round: 'r2_spk_type', kind: 'speaker', item: 'S11', label: 'Yes', basis: 'picked', ms: 3000 },
    { round: 'r2_spk_type', kind: 'speaker', item: 'S01', label: 'No', basis: 'not_picked', ms: 3000 },
  ],
  speaker_type: 'smart', age_range: '18–22', device: 'mobile', duration_sec: 300,
  attention_passed: true, median_pick_ms: 3000, fast_rounds: 0, none_rounds: 0, quality_flags: [], quality_ok: true,
}

it('keeps rows from the older version usable in every export', () => {
  const rows = [oldRow, makeRow('new1')]
  const extra = extraColumns(rows)
  expect(extra.rounds).toEqual(['r2_spk_type', 'r_check'])
  expect(extra.legacyQs).toEqual(['q1', 'q2'])
  const flat = rows.map(r => flatten(r, extra))
  expect(Object.keys(flat[0])).toEqual(Object.keys(flat[1]))
  expect(flat[0].v1_q1).toBe('E')
  expect(flat[0].pick_r2_spk_type).toBe('S11')
  expect(flat[0].item_h1).toBe('')
  expect(flat[1].item_h1).not.toBe('')
  expect(flat[0].catalog_version).toBe('spk-v2')

  const labels = labelRows(rows)
  expect(labels.filter(l => l.response_id === 'old1')).toHaveLength(2)
  const jsonl = toJsonl(rows).trim().split('\n').map(l => JSON.parse(l))
  expect(jsonl).toHaveLength(2 + TOTAL_SPEAKERS)
  for (const j of jsonl) expect(j.input).not.toMatch(/undefined/)

  const s = computeStats(rows)
  expect(s).toBeTruthy()
})
