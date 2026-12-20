// One way to read a speaker id from any catalog: the quiz's generic speakers (S01–S60, app 1.x–2.x)
// and the game's real products (P-/D-/T- ids, app 3.1+). Exports and analytics use this.
import { SPEAKERS, SPEAKER_BY_ID, speakerText, BRANDS } from '../data/products'
import { REAL_SPEAKERS, REAL_SPEAKER_BY_ID, colorEn, realSpeakerText, tierOf } from '../game/products'

export interface SpeakerInfo {
  id: string
  name: string
  /** Brand of a real product (the generic speakers had a brand drawn per person, kept on the label instead). */
  brand?: string
  type: string
  style: string
  sound: string
  price: string
  feature: string
  use: string
  size: string
  color: string
  thb: number
  /** English one-line description for fine-tuning. */
  text: (brand?: string | null) => string
  real: boolean
}

export function speakerInfo(id: string): SpeakerInfo | undefined {
  const r = REAL_SPEAKER_BY_ID[id]
  if (r) return {
    id, name: `${r.brand} ${r.model}`, brand: r.brand, type: r.kind, style: r.style, sound: r.sound, price: tierOf(r.thb), feature: r.feature,
    use: r.kind === 'portable' ? 'outdoor' : r.kind === 'desktop' ? 'desk' : 'room', size: r.size, color: colorEn(r), thb: r.thb,
    text: () => realSpeakerText(r), real: true,
  }
  const s = SPEAKER_BY_ID[id]
  if (s) return { ...s, text: (brand?: string | null) => speakerText(s, brand), real: false }
  return undefined
}

export const ALL_SPEAKER_IDS = [...REAL_SPEAKERS.map(s => s.id), ...SPEAKERS.map(s => s.id)]
export const ALL_BRANDS = [...new Set([...BRANDS, ...REAL_SPEAKERS.map(s => s.brand)])].sort()
export const REAL_IDS = new Set(REAL_SPEAKERS.map(s => s.id))
