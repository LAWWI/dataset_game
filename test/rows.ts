// Synthetic game rows built with the app's own functions, for the admin and stats tests.
import { buildShops, productIndex, SPOTS } from '../src/game/catalog'
import { assessGame, buildGameLabels, mainSpeaker, spent, toPicks, type GameState, type Visit } from '../src/game/record'

const shops = buildShops()
export const index = productIndex(shops)
export const tvList = shops.l_tv.speaker!.map(p => p.id)
const visit = (v: Partial<Visit> & { spot: string }): Visit =>
  ({ room: SPOTS.find(s => s.id === v.spot)!.room, t: 0, ms: 9000, tabs: ['speaker'], shown: [], views: [], bought: null, removed: null, ...v })

/** Careful: opens 3 TV speakers, buys the 2nd, and buys a party speaker. Careless: a 20-second visit that buys nothing. */
export function gameRow(id: string, careless = false): Record<string, any> {
  const party = [...tvList].reverse()
  const state: GameState = careless
    ? { placed: {}, visits: [visit({ spot: 'l_tv', shown: tvList.slice(0, 12), views: [{ item: tvList[0], ms: 300, t: 1 }] })] }
    : {
      placed: { l_tv: tvList[1], o_party: party[0] },
      visits: [
        visit({ spot: 'l_tv', shown: tvList.slice(0, 12), views: [0, 1, 2].map(i => ({ item: tvList[i], ms: 3000 + i * 500, t: i })), checkouts: [tvList[1]], bought: tvList[1] }),
        visit({ spot: 'o_party', shown: party.slice(0, 12), views: [{ item: party[0], ms: 4000, t: 30 }], bought: party[0] }),
      ],
    }
  const labels = buildGameLabels(state, index)
  const dur = careless ? 20 : 400
  const fav = mainSpeaker(state, labels)
  return {
    id, created_at: '2026-12-20T10:00:00Z', respondent_id: `p-${id}`, app_version: '3.3.0', catalog_version: 'real-v1', device: 'mobile', age_range: null,
    duration_sec: dur, product_picks: toPicks(state.visits, index), placed: state.placed, speaker_labels: labels, spent_thb: spent(state.placed, index),
    shop_visits: state.visits.length, speakers_bought: labels.filter(l => l.label === 'Yes').length, speaker_type: fav?.type ?? null,
    ...assessGame(state, dur),
  }
}
