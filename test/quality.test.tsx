import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { buildRounds, resolveRound, SPEAKERS, SPEAKER_BY_ID, SPEAKER_SCENES, SCENE_SPEAKERS, fitsRound, MUSIC_CUES, SPEAKER_BRANDS, BRANDS, speakerText, TOTAL_SPEAKERS, ROUND_IDS, ACTIVITIES, type Round, type SceneRound } from '../src/data/products'
import { ProductIcon } from '../src/components/ProductIcon'
import { makeRow, playRounds } from './walk'
import { ITEMS } from '../src/data/questions'
import type { QuizAnswer } from '../src/lib/mbti'
import { assessQuality } from '../src/lib/quality'
import { buildLabels, labelRows, toJsonl, LABEL_COLUMNS } from '../src/lib/labels'

const SPK = /^S\d+$/
const random = (r: Round) => r.kind === 'check' ? r.expect! : Math.random() < 0.15 && r.noneLabel ? 'none' : r.options[Math.floor(Math.random() * r.options.length)].id

describe('rounds', () => {
  it('never repeats a speaker, keeps speakers where they fit and hides them among other things (3000 people)', () => {
    for (let n = 0; n < 3000; n++) {
      const { shown } = playRounds(buildRounds(), random)
      const ids = shown.flatMap(r => r.options.filter(o => o.isSpeaker).map(o => o.id))
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids).toHaveLength(TOTAL_SPEAKERS)
      for (const r of shown) {
        const spk = r.options.filter(o => o.isSpeaker)
        if (r.kind === 'check') expect(r.noneLabel).toBeUndefined()
        else expect(r.noneLabel).toBeTruthy()
        expect(r.kind).not.toBe('ask')
        expect(r.options.length).toBeGreaterThanOrEqual(4)
        expect(new Set(r.options.map(o => o.id)).size).toBe(r.options.length)
        if (r.id in SCENE_SPEAKERS) {
          const id = r.id as SceneRound
          expect(spk).toHaveLength(SCENE_SPEAKERS[id])
          if (id === 'home_speaker') {
            // the home activity has one step per kind of accessory: this one shows speakers only
            expect(r.kind).toBe('speaker')
            expect(spk).toHaveLength(r.options.length)
          } else {
            expect(r.kind).toBe('mixed')
            // in a mixed step speakers are never the majority: at least 4 other things sit beside them
            expect(r.options.length - spk.length).toBeGreaterThanOrEqual(4)
          }
          expect(spk.every(o => fitsRound(id, SPEAKER_BY_ID[o.id]))).toBe(true)
          // speakers of different types, so a pick says which type wins
          if (spk.length > 1) expect(new Set(spk.map(o => SPEAKER_BY_ID[o.id].type)).size).toBeGreaterThan(1)
          expect(spk.every(o => o.value === SPEAKER_BY_ID[o.id].type)).toBe(true)
        } else expect(spk).toHaveLength(0)
      }
    }
    // 3000 simulated people take about 2–6 s depending on the machine, past vitest's 5 s default on CI runners
  }, 30_000)
  it('puts every speaker only where it makes sense', () => {
    const scenes = (id: string) => SPEAKER_SCENES[id] ?? []
    for (const s of SPEAKERS) {
      const at = scenes(s.id)
      expect(at.length, s.id).toBeGreaterThan(0)
      if (/ครัว/.test(s.name)) expect(at, s.id).toEqual(['kitchen'])
      if (/สระ|ลอยน้ำ/.test(s.name)) expect(at, s.id).toEqual(['beach'])
      if (/คอม|เกมมิ่ง|มอนิเตอร์|ใต้จอ/.test(s.name)) expect(at.every(x => x === 'desk' || x === 'game'), s.id).toBe(true)
      if (/ลุยแคมป์|พกออกนอกบ้าน/.test(s.name)) expect(at, s.id).toContain('trip')
      if (/คาราโอเกะ/.test(s.name)) expect(at, s.id).toEqual(['party'])
      if (s.type === 'desktop') expect(at.some(x => x === 'trip' || x === 'beach' || x === 'party'), s.id).toBe(false)
      if (s.type === 'soundbar') expect(at.some(x => x === 'kitchen' || x === 'beach' || x === 'decor'), s.id).toBe(false)
      if (s.type === 'party') expect(at.some(x => x === 'desk' || x === 'kitchen' || x === 'decor' || x === 'game'), s.id).toBe(false)
      if (s.type === 'portable') expect(at.some(x => x === 'tv' || x === 'game'), s.id).toBe(false)
      if (s.size === 'large' && s.type !== 'desktop') expect(at.some(x => x === 'desk' || x === 'kitchen' || x === 'decor'), s.id).toBe(false)
      if (at.includes('beach')) expect(s.feature === 'waterproof' || s.use === 'outdoor', s.id).toBe(true)
    }
    // and no speaker in the workout step, whatever workout was picked
    for (const wo of ['wo_run', 'wo_gym', 'wo_yoga', 'wo_swim', 'wo_bike', 'wo_dance', 'none']) {
      const { shown } = playRounds(buildRounds(), r => r.id === 'workout_type' ? wo : random(r))
      expect(shown.find(r => r.id === 'workout_gear')!.options.some(o => o.isSpeaker)).toBe(false)
    }
  })
  it('never asks about music; only the home speaker step names speakers, and it shows speakers only', () => {
    for (let n = 0; n < 50; n++) for (const r of playRounds(buildRounds(), random).shown) {
      const text = `${r.prompt} ${r.hint} ${r.builtOnName ?? ''}`
      expect(text).not.toMatch(/เพลง|เสียง|หูฟัง/)
      if (r.id === 'home_speaker') {
        expect(r.options.every(o => o.isSpeaker)).toBe(true)
        // all six speaker types, one model of each, every one a model that suits a living room
        expect(r.options).toHaveLength(6)
        expect(new Set(r.options.map(o => o.value)).size).toBe(6)
        expect(r.options.every(o => { const s = SPEAKERS.find(x => x.id === o.id); return !!s && fitsRound('home_speaker', s) })).toBe(true)
      }
      else expect(text).not.toMatch(/ลำโพง/)
    }
  })
  it('splits the home activity into one step per kind of accessory, each showing only that kind', () => {
    const home = ROUND_IDS.filter(id => buildRounds().find(r => r.id === id)!.activity === 'home')
    expect(home).toEqual(['home_wall', 'home_light', 'home_plant', 'home_art', 'home_speaker', 'home_scent'])
    const rounds = buildRounds()
    const prefix: Record<string, RegExp> = { home_wall: /^wall_/, home_light: /^lamp_/, home_plant: /^plant_/, home_art: /^(art_|decor_guitar$)/, home_scent: /^scent_/ }
    for (const [id, re] of Object.entries(prefix)) {
      const r = rounds.find(x => x.id === id)!
      expect(r.options.every(o => re.test(o.id) && !o.isSpeaker), id).toBe(true)
      expect(r.options.length).toBeGreaterThanOrEqual(r.id === 'home_speaker' ? 6 : 8)
    }
  })
  it('has one pick step per screen, 8 activities, and 7 of them with a speaker scene', () => {
    const rounds = buildRounds()
    expect(rounds.map(r => r.id).sort()).toEqual([...ROUND_IDS].sort())
    expect(ACTIVITIES).toHaveLength(8)
    for (const a of ACTIVITIES) expect(rounds.some(r => r.activity === a.id && r.id in SCENE_SPEAKERS)).toBe(a.id !== 'workout')
    // every link points to a step that comes earlier
    for (const r of rounds) if (r.link) expect(ROUND_IDS.indexOf(r.link.round)).toBeLessThan(ROUND_IDS.indexOf(r.id))
  })
  it('every option, linked item, music item and activity has its own drawn icon', () => {
    const fallback = renderToStaticMarkup(<ProductIcon icon="__none__" tone="#000" />)
    const rounds = buildRounds()
    const icons = new Set([
      ...rounds.flatMap(r => r.options.map(o => o.icon)),
      ...rounds.flatMap(r => [...Object.values(r.link?.items ?? {}).flat(), ...(r.link?.fallback ?? [])].map(o => o.icon)),
      ...rounds.flatMap(r => (r.musicSwap ? [r.musicSwap.in.icon] : [])),
      ...ACTIVITIES.map(a => a.icon),
    ])
    for (const icon of icons) expect(renderToStaticMarkup(<ProductIcon icon={icon} tone="#000" />), icon).not.toBe(fallback)
  })
  it('a saved row stays inside the database size limits', () => {
    const row = makeRow('size')
    const pg = (x: unknown) => JSON.stringify(x).replace(/([,:])/g, '$1 ').length
    expect(pg(row.quiz_answers)).toBeLessThan(8000)
    expect(pg(row.product_picks)).toBeLessThan(16000)
    expect(pg(row.speaker_labels)).toBeLessThan(24000)
  })
})

describe('brands', () => {
  // Which kinds of speaker each brand really sells. A card may carry a brand only if it sells that kind.
  const MAKES: Record<string, string[]> = {
    JBL: ['portable', 'party', 'soundbar'], Sony: ['portable', 'party', 'soundbar'], LG: ['party', 'soundbar'], Samsung: ['soundbar'],
    Marshall: ['portable', 'smart', 'party', 'desktop'], Bose: ['portable', 'smart', 'party', 'soundbar', 'bookshelf'], Sonos: ['portable', 'smart', 'soundbar', 'bookshelf'],
    'Bang & Olufsen': ['portable'], 'Harman Kardon': ['portable', 'desktop'], 'Ultimate Ears': ['portable'], 'Anker Soundcore': ['portable', 'desktop'],
    Tribit: ['portable', 'desktop'], Xiaomi: ['portable', 'smart', 'soundbar', 'desktop'], Google: ['smart', 'desktop'], Amazon: ['smart', 'desktop'], Apple: ['smart'],
    Edifier: ['bookshelf', 'desktop', 'soundbar'], Microlab: ['bookshelf', 'desktop'], Yamaha: ['bookshelf', 'soundbar', 'desktop'], KEF: ['bookshelf'],
    Audioengine: ['bookshelf', 'desktop'], KRK: ['desktop'], Creative: ['bookshelf', 'desktop', 'soundbar'], Logitech: ['bookshelf', 'desktop'],
    Razer: ['soundbar', 'desktop'], Aiwa: ['party', 'bookshelf', 'soundbar'], Philips: ['party', 'bookshelf', 'soundbar'],
  }
  it('every speaker has 2–4 real brands, each one that sells that kind of speaker', () => {
    for (const s of SPEAKERS) {
      const list = SPEAKER_BRANDS[s.id]
      expect(list, s.id).toBeTruthy()
      expect(list.length, s.id).toBeGreaterThanOrEqual(2)
      expect(list.length, s.id).toBeLessThanOrEqual(4)
      expect(new Set(list).size, s.id).toBe(list.length)
      for (const b of list) expect(MAKES[b], `${s.id} ${b}`).toContain(s.type)
    }
    expect(Object.keys(SPEAKER_BRANDS).sort()).toEqual(SPEAKERS.map(s => s.id).sort())
    expect([...BRANDS].sort()).toEqual(Object.keys(MAKES).sort())
  })
  it('since 2.7.0 no card shows a brand', () => {
    for (let n = 0; n < 300; n++) for (const r of buildRounds()) for (const o of r.options) expect(o.brand).toBeUndefined()
    // the brand lists stay, so rows from 2.4.0–2.6.x (which showed one) can still be read
    for (const s of SPEAKERS) expect(SPEAKER_BRANDS[s.id].length).toBeGreaterThanOrEqual(2)
  })
  it('new rows leave the brand column empty; rows from 2.4.0–2.6.x keep their brand in the CSV and the fine-tuning text', () => {
    const row = makeRow('brand')
    expect(row.speaker_labels.every(l => l.brand === undefined)).toBe(true)
    expect(row.product_picks.every(p => p.brand === undefined)).toBe(true)
    expect(LABEL_COLUMNS).toContain('brand')
    expect(labelRows([{ ...row, id: 'r1' }]).every(c => c.brand === '')).toBe(true)
    for (const j of toJsonl([{ ...row, id: 'r1' }]).trim().split('\n').map(x => JSON.parse(x))) {
      const s = SPEAKER_BY_ID[j.meta.item_id]
      expect(j.meta.brand).toBeNull()
      expect(j.input).toContain(`target speaker "${speakerText(s)}"`)
    }
    // an older row that showed brands
    const old = { ...row, id: 'r0', speaker_labels: row.speaker_labels.map(l => ({ ...l, brand: SPEAKER_BRANDS[l.item][0] })) }
    expect(labelRows([old]).every(c => c.brand === SPEAKER_BRANDS[c.item_id][0])).toBe(true)
    for (const j of toJsonl([old]).trim().split('\n').map(x => JSON.parse(x))) {
      const s = SPEAKER_BY_ID[j.meta.item_id]
      expect(j.meta.brand).toBe(SPEAKER_BRANDS[s.id][0])
      expect(j.input).toContain(`target speaker "${speakerText(s, j.meta.brand)}"`)
    }
    expect(speakerText(SPEAKERS[0], 'JBL').startsWith('JBL portable speaker')).toBe(true)
    expect(speakerText(SPEAKERS[0]).startsWith('portable speaker')).toBe(true)
  })
})

describe('linked steps', () => {
  it('the workout gear follows the workout picked, and each set has exactly one audio item', () => {
    const expectFor: Record<string, string> = { wo_run: 'wg_runshoes', wo_gym: 'wg_gloves', wo_yoga: 'wg_block', wo_swim: 'wg_goggles', wo_bike: 'wg_helmet', wo_dance: 'wg_danceshoes', none: 'wg_mat' }
    for (const [wo, item] of Object.entries(expectFor)) {
      const { shown, picks } = playRounds(buildRounds(), r => r.id === 'workout_type' ? wo : random(r))
      const gear = shown.find(r => r.id === 'workout_gear')!
      expect(gear.options.map(o => o.id), wo).toContain(item)
      expect(gear.options).toHaveLength(4)
      expect(gear.options.filter(o => MUSIC_CUES.has(o.id)), wo).toHaveLength(1)
      expect(picks.find(p => p.round === 'workout_gear')!.built_on).toBe(wo === 'none' ? 'none' : wo)
      if (wo !== 'none') expect(gear.builtOnName).toBeTruthy()
    }
    // swimmers get earbuds made for the pool, cyclists ones that keep the ears open
    const swim = playRounds(buildRounds(), r => r.id === 'workout_type' ? 'wo_swim' : random(r)).shown.find(r => r.id === 'workout_gear')!
    expect(swim.options.map(o => o.id)).toContain('wg_swim_audio')
  })
  it('kitchen and beach steps add one item that fits the menu or the beach picked', () => {
    const k = playRounds(buildRounds(), r => r.id === 'kitchen_menu' ? 'menu_curry' : random(r)).shown.find(r => r.id === 'kitchen_gadget')!
    expect(k.options.map(o => o.id)).toContain('kit_mortar')
    const b = playRounds(buildRounds(), r => r.id === 'beach_spot' ? 'spot_island' : random(r)).shown.find(r => r.id === 'beach_pack')!
    expect(b.options.map(o => o.id)).toContain('bp_snorkel')
  })
  it('music lovers get a music item in place of an ordinary one; the speakers and the number of options stay the same', () => {
    const base = buildRounds()
    const noMusic = (r: Round) => r.kind === 'check' ? r.expect! : (r.options.find(o => !o.isSpeaker && !MUSIC_CUES.has(o.id)) ?? r.options[0]).id
    const a = playRounds(base, noMusic)
    // a speaker picked in the speaker-only step is not a sign (everyone is asked to choose one there),
    // and one sign is not enough (could be a stray click)…
    const one = playRounds(base, r => r.id === 'home_speaker' ? r.options[0].id : r.id === 'home_art' ? 'decor_guitar' : noMusic(r))
    expect(one.shown.find(r => r.id === 'desk_finish')!.music).toBe(false)
    // …two signs are: the guitar on the wall and a speaker picked over other things on the desk
    const b = playRounds(base, r => r.id === 'home_art' ? 'decor_guitar' : r.id === 'desk_finish' ? r.options.find(o => o.isSpeaker)!.id : noMusic(r))
    expect(b.shown.find(r => r.id === 'desk_finish')!.music).toBe(false)
    for (const id of ['trip_gear', 'beach_pack', 'game_setup', 'party_bring']) {
      const x = a.shown.find(r => r.id === id)!, y = b.shown.find(r => r.id === id)!
      expect(x.music, id).toBe(false); expect(y.music, id).toBe(true)
      expect(x.options.length).toBe(y.options.length)
      expect(y.options.map(o => o.id)).toContain(y.musicSwap!.in.id)
      expect(y.options.map(o => o.id)).not.toContain(y.musicSwap!.out)
      expect(x.options.map(o => o.id)).toContain(x.musicSwap!.out)
      const spk = (r: Round) => r.options.filter(o => SPK.test(o.id)).map(o => o.id).sort()
      expect(spk(y)).toEqual(spk(x))
      expect(b.picks.find(p => p.round === id)!.music).toBe(true)
    }
    // the labels carry which version the person saw
    const lb = buildLabels(b.shown, b.picks)
    expect(lb.filter(l => l.round === 'party_bring').every(l => l.music === true)).toBe(true)
    expect(lb.filter(l => l.round === 'home_speaker').every(l => l.music === undefined)).toBe(true)
  })
  it('a step looks the same when the person comes back to it with the same earlier picks', () => {
    const rounds = buildRounds()
    const { picks } = playRounds(rounds, random)
    const before = picks.slice(0, ROUND_IDS.indexOf('beach_pack'))
    const r = rounds.find(x => x.id === 'beach_pack')!
    expect(resolveRound(r, before, rounds).options.map(o => o.id)).toEqual(resolveRound(r, before, rounds).options.map(o => o.id))
  })
})

const answers = (how: 'mixed' | 'same', ms = 9000): QuizAnswer[] => ITEMS.map((it, i) =>
  ({ q: it.id, axis: it.axis, activity: it.activity, value: how === 'same' ? 4 : (i % 5) + 1, left: it.left.pole, lean: '-', ms }))

describe('quality flags', () => {
  const play = (how: (r: Round, i: number) => string, ms: number) => playRounds(buildRounds(), how, () => ms)
  it('careful answers pass', () => {
    const { shown, picks } = play((r, i) => r.kind === 'check' ? r.expect! : r.options[(i % 4) % r.options.length].id, 4000)
    expect(assessQuality(shown, picks, 400, answers('mixed')).quality_ok).toBe(true)
  })
  it('flags failed check, fast clicks, same position and all-none', () => {
    const a = play(r => (r.noneLabel ? 'none' : r.options[0].id === r.expect ? r.options[1].id : r.options[0].id), 300)
    const q = assessQuality(a.shown, a.picks, 20)
    expect(q.attention_passed).toBe(false)
    expect(q.quality_flags).toEqual(expect.arrayContaining(['failed_attention', 'too_fast', 'all_none']))
    expect(q.quality_ok).toBe(false)
    const b = play(r => r.options[0].id, 4000)
    expect(assessQuality(b.shown, b.picks, 400).quality_flags).toContain('same_position')
    const c = play((r, i) => r.kind === 'check' ? r.expect! : r.options[(i % 4) % r.options.length].id, 4000)
    expect(assessQuality(c.shown, c.picks, 400, answers('same')).quality_flags).toEqual(['straight_line'])
    expect(assessQuality(c.shown, c.picks, 400, answers('mixed', 1500)).quality_flags).toEqual(['too_fast'])
  })
  it('none labels every speaker in the round No', () => {
    const { shown, picks } = play(r => (r.noneLabel ? 'none' : r.options[0].id), 4000)
    const labels = buildLabels(shown, picks)
    expect(labels).toHaveLength(TOTAL_SPEAKERS)
    expect(labels.every(l => l.label === 'No' && l.basis === 'none_of_these')).toBe(true)
  })
  it('a non-speaker pick (e.g. the gaming headset) labels the speakers shown No (other_item)', () => {
    const { shown, picks } = play(r => r.id === 'home_art' ? 'decor_guitar' : r.id === 'desk_finish' ? r.options.find(o => o.isSpeaker)!.id : r.id === 'game_setup' ? 'gs_headset' : r.options[0].id, 4000)
    const game = buildLabels(shown, picks).filter(l => l.round === 'game_setup')
    expect(game).toHaveLength(SCENE_SPEAKERS.game_setup)
    expect(game.every(l => l.label === 'No' && l.basis === 'other_item' && l.music === true)).toBe(true)
  })
  it('in the speaker-only step the speaker picked is Yes and the other five are No (not_picked)', () => {
    const { shown, picks } = play(r => r.id === 'home_speaker' ? r.options[2].id : r.options[0].id, 4000)
    const home = buildLabels(shown, picks).filter(l => l.round === 'home_speaker')
    expect(home).toHaveLength(6)
    expect(home.filter(l => l.label === 'Yes')).toHaveLength(1)
    expect(home.filter(l => l.basis === 'not_picked')).toHaveLength(5)
    expect(home.every(l => l.kind === 'speaker')).toBe(true)
  })
  it('a speaker picked in a scene is Yes and the other speakers there are No (not_picked)', () => {
    const { shown, picks } = play(r => (r.options.find(o => o.isSpeaker) ?? r.options[0]).id, 4000)
    const beach = buildLabels(shown, picks).filter(l => l.round === 'beach_pack')
    expect(beach.filter(l => l.label === 'Yes')).toHaveLength(1)
    expect(beach.filter(l => l.basis === 'not_picked')).toHaveLength(SCENE_SPEAKERS.beach_pack - 1)
  })
})

describe('personality scoring', () => {
  it('ties go to I, N, F, P and both ends score 0/100', async () => {
    const { scoreQuiz } = await import('../src/lib/mbti')
    const mid = ITEMS.map(it => ({ q: it.id, axis: it.axis, activity: it.activity, value: 3, left: it.left.pole, lean: '-' as const, ms: 9000 }))
    expect(scoreQuiz(mid)).toEqual({ type: 'INFP', scores: { E: 50, I: 50, S: 50, N: 50, T: 50, F: 50, J: 50, P: 50 } })
    const estj = ITEMS.map(it => ({ q: it.id, axis: it.axis, activity: it.activity, value: 'ESTJ'.includes(it.left.pole) ? 1 : 5, left: it.left.pole, lean: '-' as const, ms: 9000 }))
    expect(scoreQuiz(estj).type).toBe('ESTJ')
    expect(scoreQuiz(estj).scores.E).toBe(100)
  })
  it('has 12 items per dichotomy, half with the first pole on the left, and every activity covers all four', () => {
    for (const ax of ['EI', 'SN', 'TF', 'JP']) {
      const xs = ITEMS.filter(i => i.axis === ax)
      expect(xs).toHaveLength(12)
      expect(xs.filter(i => i.left.pole === ax[0])).toHaveLength(6)
    }
    for (const a of ACTIVITIES) expect(new Set(ITEMS.filter(i => i.activity === a.id).map(i => i.axis)).size).toBe(4)
  })
  it('shows every personality item exactly once', () => {
    const shown = SCREENS.flatMap(s => (s.type === 'items' ? s.items : []))
    expect([...shown].sort()).toEqual(ITEMS.map(i => i.id).sort())
  })
})

import { buildRounds as buildRounds2, SCREENS } from '../src/data/products'
it('shuffles option order, so the speaker in a mixed round is not always in the same slot', () => {
  const slots = new Set<number>()
  for (let i = 0; i < 200; i++) {
    const mixed = buildRounds2().find(r => r.id === 'desk_finish')!
    for (const [k, o] of mixed.options.entries()) if (o.isSpeaker) slots.add(k)
  }
  expect(slots.size).toBe(buildRounds2().find(r => r.id === 'desk_finish')!.options.length)
})
