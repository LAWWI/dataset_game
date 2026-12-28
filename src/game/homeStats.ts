// UI-only home stat engine: derives Comfort, Harmony, and Luxury ratings (1..10) per product,
// aggregates placed homes with a Harmony synergy bonus, and classifies a Home Vibe badge.
// Never stored in Visit or Supabase.
import { SPOT_BY_ID, type Category, type Product } from './catalog'
import { SPOT_COORDS, type HomeType } from './pixel/plans'

export type StatKey = 'comfort' | 'harmony' | 'luxury'

export interface ItemStats {
  comfort: number
  harmony: number
  luxury: number
}

export interface StatMeta {
  key: StatKey
  label: string
  labelTh: string
  short: string
  icon: string
  color: string
  track: string
}

export interface HomeVibe {
  id: 'empty' | 'dream' | 'balanced' | 'comfort' | 'harmony' | 'luxury'
  icon: string
  label: string
}

export interface HomeStatsSummary {
  raw: ItemStats
  synergyBonus: number
  synergyReasons: string[]
  totals: ItemStats
  /** Normalized 0..100 display gauges for HUD and Result meters. */
  gauges: ItemStats
  vibe: HomeVibe
}

export const STAT_KEYS: readonly StatKey[] = ['comfort', 'harmony', 'luxury']
export const STAT_GAUGE_TARGET = 70

export const STAT_META: Record<StatKey, StatMeta> = {
  comfort: {
    key: 'comfort',
    label: 'Comfort',
    labelTh: 'ความสบาย',
    short: 'C',
    icon: '🛋',
    color: '#ff8c42',
    track: '#ffe4cc',
  },
  harmony: {
    key: 'harmony',
    label: 'Harmony',
    labelTh: 'ความกลมกลืน',
    short: 'H',
    icon: '🌿',
    color: '#2fbf9b',
    track: '#d4f3ea',
  },
  luxury: {
    key: 'luxury',
    label: 'Luxury',
    labelTh: 'ความหรูหรา',
    short: 'L',
    icon: '✨',
    color: '#6c46a6',
    track: '#e5dcf3',
  },
}

const CAT_BASE: Record<Category, ItemStats> = {
  rug: { comfort: 7, harmony: 5, luxury: 3 },
  chair: { comfort: 7, harmony: 4, luxury: 4 },
  lamp: { comfort: 6, harmony: 5, luxury: 4 },
  scent: { comfort: 6, harmony: 6, luxury: 4 },
  plant: { comfort: 4, harmony: 7, luxury: 2 },
  vase: { comfort: 3, harmony: 6, luxury: 5 },
  art: { comfort: 3, harmony: 6, luxury: 5 },
  clock: { comfort: 3, harmony: 6, luxury: 4 },
  lights: { comfort: 5, harmony: 6, luxury: 4 },
  speaker: { comfort: 4, harmony: 4, luxury: 5 },
}

const COMFORT_KW = /นุ่ม|สบาย|ขนยาว|อุ่น|แสงวอร์ม|ผ่อนคลาย|หมอน|เบาะ|โซลาร์|นอน|warm|cozy|soft|ambient/i
const HARMONY_KW = /ธรรมชาติ|ไม้|หวาย|เซรามิก|ดินเผา|เงียบ|เรียบ|ญี่ปุ่น|ดูแลง่าย|ทน|natural|wood|ceramic|minimal|calm|silent|e-ink/i
const LUXURY_KW = /ดีไซน์|ทำมือ|เป่ามือ|พรีเมียม|หรู|โลหะ|อะลูมิเนียม|เหล็กหล่อ|คริสตัล|ทอง|โปร|อัจฉริยะ|design|pro|hi-fi|studio|smart|brass|leather|dolby|atmos|airplay/i

const clampStat = (n: number) => Math.max(1, Math.min(10, Math.round(n)))
const toGauge = (n: number) => Math.min(100, Math.round((n * 100) / STAT_GAUGE_TARGET))

/** Computes deterministic integer Comfort/Harmony/Luxury ratings in [1, 10] without mutating Product. */
export function itemStats(p: Product): ItemStats {
  const b = CAT_BASE[p.cat]
  let comfort = b.comfort
  let harmony = b.harmony
  let luxury = b.luxury

  if (p.isSpeaker) {
    if (p.kind === 'portable') {
      comfort += 1
      luxury -= 1
    } else if (p.kind === 'desktop') {
      harmony += 1
      luxury += 1
    } else if (p.kind === 'theater') {
      comfort += 1
      harmony -= 1
      luxury += 3
    }
  }

  const text = `${p.name} ${p.blurb} ${p.specs.join(' ')}`
  if (COMFORT_KW.test(text)) comfort += 1
  if (HARMONY_KW.test(text)) harmony += 1
  if (LUXURY_KW.test(text)) luxury += 1

  if (p.thb > 25000) {
    comfort += 2
    luxury += 4
  } else if (p.thb > 12000) {
    comfort += 1
    luxury += 3
  } else if (p.thb > 4000) {
    comfort += 1
    harmony += 1
    luxury += 2
  } else if (p.thb > 1500) {
    comfort += 1
    harmony += 1
    luxury += 1
  } else if (p.thb > 500) {
    harmony += 1
  }

  return {
    comfort: clampStat(comfort),
    harmony: clampStat(harmony),
    luxury: clampStat(luxury),
  }
}

function classifyVibe(count: number, totals: ItemStats, gauges: ItemStats): HomeVibe {
  if (count === 0) return { id: 'empty', icon: '🏠', label: 'ห้องโล่ง ๆ' }
  if (gauges.comfort >= 75 && gauges.harmony >= 75 && gauges.luxury >= 75) {
    return { id: 'dream', icon: '👑', label: 'บ้านในฝัน' }
  }
  const vals = [totals.comfort, totals.harmony, totals.luxury]
  if (count >= 2 && Math.max(...vals) - Math.min(...vals) <= 10) {
    return { id: 'balanced', icon: '🌿', label: 'บ้านสมดุล' }
  }
  if (totals.comfort >= totals.harmony && totals.comfort >= totals.luxury) {
    return { id: 'comfort', icon: '🛋', label: 'บ้านสายชิล' }
  }
  if (totals.harmony >= totals.luxury) {
    return { id: 'harmony', icon: '🍃', label: 'บ้านกลมกลืน' }
  }
  return { id: 'luxury', icon: '✨', label: 'บ้านลักซูรี' }
}

/** Aggregates placed items into Comfort, Harmony (with synergy bonus), Luxury totals, gauges, and vibe. */
export function homeStats(
  placed: Record<string, string>,
  index: Record<string, Product>,
  itemColors: Record<string, string> = {},
  homeType: HomeType = 'house',
): HomeStatsSummary {
  const entries = Object.entries(placed)
    .map(([spotId, pid]) => [spotId, index[pid]] as const)
    .filter((entry): entry is readonly [string, Product] => Boolean(entry[1]))

  const raw: ItemStats = { comfort: 0, harmony: 0, luxury: 0 }
  const cats = new Set<Category>()
  const zones = new Set<string>()
  const colorCounts = new Map<string, number>()

  for (const [spotId, p] of entries) {
    const s = itemStats(p)
    raw.comfort += s.comfort
    raw.harmony += s.harmony
    raw.luxury += s.luxury
    cats.add(p.cat)
    const zone = SPOT_COORDS[homeType][spotId]?.zone ?? SPOT_BY_ID[spotId]?.room
    if (zone) zones.add(zone)
    const hex = (itemColors[spotId] ?? '').trim().toLowerCase()
    if (hex) colorCounts.set(hex, (colorCounts.get(hex) ?? 0) + 1)
  }

  let synergyBonus = 0
  const synergyReasons: string[] = []

  if (cats.size > 2) {
    const pts = Math.min(20, (cats.size - 2) * 4)
    synergyBonus += pts
    synergyReasons.push(`หมวดของแต่งหลากหลาย (+${pts})`)
  }
  if (zones.size > 1) {
    const pts = Math.min(9, (zones.size - 1) * 3)
    synergyBonus += pts
    synergyReasons.push(`ตกแต่งต่อเนื่องหลายห้อง (+${pts})`)
  }
  const maxColorCount = colorCounts.size ? Math.max(...colorCounts.values()) : 0
  if (maxColorCount >= 2) {
    const pts = Math.min(8, (maxColorCount - 1) * 2)
    synergyBonus += pts
    synergyReasons.push(`คุมโทนสีเข้ากัน (+${pts})`)
  }

  const totals: ItemStats = {
    comfort: raw.comfort,
    harmony: raw.harmony + synergyBonus,
    luxury: raw.luxury,
  }
  const gauges: ItemStats = {
    comfort: toGauge(totals.comfort),
    harmony: toGauge(totals.harmony),
    luxury: toGauge(totals.luxury),
  }

  return {
    raw,
    synergyBonus,
    synergyReasons,
    totals,
    gauges,
    vibe: classifyVibe(entries.length, totals, gauges),
  }
}

/** Computes before/after totals and exact delta (including synergy shifts) for placing candidate at spotId. */
export function previewStatDelta(
  placed: Record<string, string>,
  index: Record<string, Product>,
  spotId: string,
  candidate: Product,
  currentColor = '',
  itemColors: Record<string, string> = {},
  homeType: HomeType = 'house',
): { before: HomeStatsSummary; after: HomeStatsSummary; delta: ItemStats } {
  const before = homeStats(placed, index, itemColors, homeType)
  const nextPlaced = { ...placed, [spotId]: candidate.id }
  const nextIndex = index[candidate.id] ? index : { ...index, [candidate.id]: candidate }
  const nextColors = { ...itemColors }
  if (currentColor) nextColors[spotId] = currentColor
  else delete nextColors[spotId]
  const after = homeStats(nextPlaced, nextIndex, nextColors, homeType)
  return {
    before,
    after,
    delta: {
      comfort: after.totals.comfort - before.totals.comfort,
      harmony: after.totals.harmony - before.totals.harmony,
      luxury: after.totals.luxury - before.totals.luxury,
    },
  }
}
