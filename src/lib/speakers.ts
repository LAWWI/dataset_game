// One way to read a speaker id from the game's real catalog (P-/D-/T- ids). Exports and analytics use this.
import { REAL_SPEAKER_BY_ID, colorEn, realSpeakerText, tierOf } from '../game/products'
import { SHOP_SPEAKERS } from '../game/catalog'

export interface SpeakerInfo {
  id: string
  name: string
  brand: string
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
  text: () => string
}

export function speakerInfo(id: string): SpeakerInfo | undefined {
  const r = REAL_SPEAKER_BY_ID[id]
  if (!r) return undefined
  return {
    id, name: `${r.brand} ${r.model}`, brand: r.brand, type: r.kind, style: r.style, sound: r.sound, price: tierOf(r.thb), feature: r.feature,
    use: r.kind === 'portable' ? 'outdoor' : r.kind === 'desktop' ? 'desk' : 'room', size: r.size, color: colorEn(r), thb: r.thb,
    text: () => realSpeakerText(r),
  }
}

/** The speakers the shop sells now (only models with a real photo); coverage and brand charts count these. */
export const ALL_SPEAKER_IDS = SHOP_SPEAKERS.map(s => s.id)
export const ALL_BRANDS = [...new Set(SHOP_SPEAKERS.map(s => s.brand))].sort()
