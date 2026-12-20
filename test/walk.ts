import { screen, fireEvent } from '@testing-library/react'
import { ITEM_BY_ID } from '../src/data/questions'

/** Drives the participant journey from the first activity intro to the age screen. */
export function walkJourney(aim: string, pickFor: (round: string, options: HTMLElement[], none?: HTMLElement) => HTMLElement) {
  const seenRounds: string[] = []
  const speakers: string[] = []
  for (let guard = 0; guard < 150; guard++) {
    if (screen.queryByText('ครบทุกกิจกรรมแล้ว!')) return { seenRounds, speakers }
    const start = screen.queryByRole('button', { name: 'เริ่มกิจกรรม' })
    if (start) { fireEvent.click(start); continue }
    const items = [...document.querySelectorAll('[data-item]')] as HTMLElement[]
    if (items.length) {
      for (const f of items) {
        const it = ITEM_BY_ID[f.dataset.item!]
        const v = aim.includes(it.left.pole) ? 1 : 5
        // every circle says what it means, and the choice is spelled out after a tap
        const labels = [...f.querySelectorAll('[data-value]')].map(b => b.getAttribute('aria-label'))
        if (labels.join('|') !== 'ใช่ฝั่ง A มาก|ค่อนไปทาง A|พอ ๆ กัน|ค่อนไปทาง B|ใช่ฝั่ง B มาก') throw new Error(`scale labels: ${labels.join('|')}`)
        fireEvent.click(f.querySelector(`[data-value="${v}"]`)!)
        if (!f.textContent!.includes(`คุณเลือก: ${v === 1 ? 'ใช่ฝั่ง A มาก' : 'ใช่ฝั่ง B มาก'}`)) throw new Error('choice not shown')
      }
      fireEvent.click(screen.getByRole('button', { name: 'ต่อไป' }))
      continue
    }
    const round = (document.querySelector('[data-round]') as HTMLElement).dataset.round!
    seenRounds.push(round)
    const all = [...document.querySelectorAll('[data-option]')] as HTMLElement[]
    const opts = all.filter(o => o.dataset.option !== 'none')
    for (const o of opts) if (/^S\d+$/.test(o.dataset.option!)) speakers.push(o.dataset.option!)
    fireEvent.click(pickFor(round, opts, all.find(o => o.dataset.option === 'none')))
  }
  throw new Error('journey did not finish')
}

import { buildRounds, CATALOG_VERSION, resolveRound, ROUND_IDS, type Round } from '../src/data/products'
import type { Pick } from '../src/components/Products'
import { ITEMS } from '../src/data/questions'
import { buildLabels } from '../src/lib/labels'
import { assessQuality } from '../src/lib/quality'
import { scoreQuiz, leanOf, type QuizAnswer } from '../src/lib/mbti'

/**
 * Plays the pick steps in screen order the way the app does: each step is worked out from the picks before it
 * (linked items, music swap), then `how` chooses. Returns the steps as shown and the picks.
 */
export function playRounds(rounds: Round[], how: (r: Round, k: number) => string, ms: (k: number) => number = () => 4000) {
  const shown: Round[] = [], picks: Pick[] = []
  ROUND_IDS.forEach((id, k) => {
    const r = resolveRound(rounds.find(x => x.id === id)!, picks, rounds)
    const picked = how(r, k)
    const o = r.options.find(x => x.id === picked)
    shown.push(r)
    picks.push({ round: r.id, kind: r.kind, activity: r.activity, field: r.field ?? null, shown: r.options.map(x => x.id), picked,
      picked_value: o?.value ?? null, picked_is_speaker: Boolean(o?.isSpeaker), ms: ms(k), ...(o?.brand ? { brand: o.brand } : {}),
      ...(r.link ? { built_on: r.builtOn ?? null } : {}), ...(r.musicSwap ? { music: r.music ?? null } : {}) })
  })
  return { shown, picks }
}

/** A saved response built with the app's own functions (no browser): a speaker picked whenever shown, "none" in one step. */
export function makeRow(id: string) {
  const { shown: rounds, picks } = playRounds(buildRounds(), (r, k) => {
    const spk = r.options.find(o => o.isSpeaker)
    return r.kind === 'check' ? r.expect! : r.id === 'party_bring' ? 'none' : (spk ?? r.options[k % r.options.length]).id
  }, k => 3000 + k * 200)
  const answers: QuizAnswer[] = ITEMS.map((it, i) => {
    const value = (i % 5) + 1
    return { q: it.id, axis: it.axis, activity: it.activity, value, left: it.left.pole, lean: leanOf(it.left.pole, it.right.pole, value), ms: 9000 }
  })
  const { type, scores } = scoreQuiz(answers)
  return { id, created_at: new Date().toISOString(), mbti_type: type, axis_scores: scores, quiz_answers: answers, product_picks: picks,
    speaker_labels: buildLabels(rounds, picks), catalog_version: CATALOG_VERSION, speaker_in_mixed: 5, mixed_rounds: 6,
    device: 'mobile', age_range: '23–29', duration_sec: 420, ...assessQuality(rounds, picks, 420, answers) }
}
