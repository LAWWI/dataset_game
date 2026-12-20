// Dataset quality statistics, computed live from the exported rows. No invented numbers:
// every figure below is a count or ratio over the rows passed in.
import { ALL_BRANDS, ALL_SPEAKER_IDS, REAL_IDS, speakerInfo } from './speakers'
import { TYPE_INFO } from '../data/types'
import { cleanRows, type Label } from './labels'

type Row = Record<string, any>
export interface Count { key: string; label: string; n: number; pct: number }

export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0)

const FLAG_TH: Record<string, string> = {
  failed_attention: 'ตอบข้อเช็กความตั้งใจผิด',
  too_fast: 'ตอบเร็วผิดปกติ',
  same_position: 'กดตำแหน่งเดิมทุกรอบ',
  all_none: 'กด "ไม่ชอบ" ทุกรอบ / ไม่ซื้ออะไรเลย',
  straight_line: 'ตอบ 8 ข้อตรงจุดเดียวกันหมด',
}
const BASIS_TH: Record<string, string> = {
  picked: 'Yes: เลือกตัวนี้',
  not_picked: 'No: เลือกลำโพงตัวอื่น',
  none_of_these: 'No: กดไม่ถูกใจสักอัน',
  other_item: 'No: เลือกของอื่นแทนลำโพง',
  bought: 'Yes: ซื้อในร้านของเกม',
  checkout: 'No: ไปถึงหน้าชำระเงินแล้วถอย',
  viewed: 'No: เปิดดูหน้าสินค้าแต่ไม่ซื้อ',
  listed: 'No: เห็นในรายการแต่ไม่ได้เปิดดู',
}
const TIME_BINS: [string, number, number][] = [
  ['ไม่ถึง 1 วิ', 0, 1000], ['1–2 วิ', 1000, 2000], ['2–3 วิ', 2000, 3000],
  ['3–5 วิ', 3000, 5000], ['5–10 วิ', 5000, 10000], ['10 วิขึ้นไป', 10000, Infinity],
]

function quantile(sorted: number[], q: number) {
  if (!sorted.length) return 0
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i)
  return Math.round(sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo))
}

function counts(keys: string[], values: string[], label: (k: string) => string = k => k): Count[] {
  const total = values.length
  return keys.map(k => { const n = values.filter(v => v === k).length; return { key: k, label: label(k), n, pct: pct(n, total) } })
}

export function computeStats(rows: Row[]) {
  const n = rows.length
  const okN = rows.filter(r => r.quality_ok === true).length
  const attKnown = rows.filter(r => typeof r.attention_passed === 'boolean')
  const attPassed = attKnown.filter(r => r.attention_passed).length
  const flags = Object.keys(FLAG_TH).map(f => {
    const c = rows.filter(r => (r.quality_flags ?? []).includes(f)).length
    return { key: f, label: FLAG_TH[f], n: c, pct: pct(c, n) }
  })

  const labels = rows.flatMap(r => (r.speaker_labels ?? []) as Label[])
  const clean = cleanRows(rows).flatMap(r => (r.speaker_labels ?? []) as Label[])
  const yn = (ls: Label[]) => {
    const yes = ls.filter(l => l.label === 'Yes').length
    return { yes, no: ls.length - yes, total: ls.length, yesPct: pct(yes, ls.length) }
  }
  const basis = counts(Object.keys(BASIS_TH), labels.map(l => l.basis ?? ''), k => BASIS_TH[k])

  // the catalog in use: real products once any game row (3.1+) is in, else the generic quiz speakers
  const real = labels.some(l => REAL_IDS.has(l.item))
  const catalog = ALL_SPEAKER_IDS.filter(id => REAL_IDS.has(id) === real)
  const speakers = catalog.map(id => {
    const mine = labels.filter(l => l.item === id)
    const liked = mine.filter(l => l.label === 'Yes').length
    return { id, name: speakerInfo(id)!.name, shown: mine.length, liked, rate: pct(liked, mine.length) }
  }).sort((a, b) => b.rate - a.rate || b.shown - a.shown)
  // brand shown on the card (2.4.0 on); older labels have none and are left out
  const branded = labels.filter(l => l.brand)
  const brands = ALL_BRANDS.map(b => {
    const mine = branded.filter(l => l.brand === b)
    const liked = mine.filter(l => l.label === 'Yes').length
    return { brand: b, shown: mine.length, liked, rate: pct(liked, mine.length) }
  }).filter(b => b.shown).sort((a, b) => b.rate - a.rate || b.shown - a.shown)
  const shownCounts = speakers.map(s => s.shown)
  const coverage = {
    catalog: catalog.length,
    seen: shownCounts.filter(x => x > 0).length,
    min: shownCounts.length ? Math.min(...shownCounts) : 0,
    max: shownCounts.length ? Math.max(...shownCounts) : 0,
    mean: shownCounts.length ? Math.round((shownCounts.reduce((a, b) => a + b, 0) / shownCounts.length) * 10) / 10 : 0,
  }

  const types = Object.keys(TYPE_INFO)
  const mbti = counts(types, rows.map(r => r.mbti_type)).sort((a, b) => b.n - a.n)

  const picks = rows.flatMap(r => (r.product_picks ?? []) as Row[])
  const times = picks.map(p => Number(p.ms)).filter(x => Number.isFinite(x)).sort((a, b) => a - b)
  const timeBins = TIME_BINS.map(([label, lo, hi]) => {
    const c = times.filter(t => t >= lo && t < hi).length
    return { key: label, label, n: c, pct: pct(c, times.length) }
  })
  const time = { picks: times.length, p25: quantile(times, 0.25), median: quantile(times, 0.5), p75: quantile(times, 0.75) }

  const withNone = picks.filter(p => p.kind !== 'check')
  const noneN = withNone.filter(p => p.picked === 'none').length
  const posPicks = picks.filter(p => p.picked !== 'none' && Array.isArray(p.shown) && p.shown.indexOf(p.picked) >= 0)
  const positions = counts(['1', '2', '3', '4', '5', '6', '7', '8'], posPicks.map(p => String(p.shown.indexOf(p.picked) + 1)), k => `ช่องที่ ${k}`)

  const durations = rows.map(r => Number(r.duration_sec)).filter(x => Number.isFinite(x)).sort((a, b) => a - b)
  const devices = counts(['mobile', 'tablet', 'desktop'], rows.map(r => r.device))
  const ages = counts(['18–22', '23–29', '30–39', '40 ขึ้นไป', ''], rows.map(r => r.age_range ?? ''), k => k || 'ไม่ระบุ')

  return {
    n, okN, okPct: pct(okN, n), filteredN: n - okN,
    attention: { known: attKnown.length, passed: attPassed, pct: pct(attPassed, attKnown.length) },
    flags, labels: yn(labels), clean: yn(clean), basis, speakers, brands, brandedLabels: branded.length, coverage, mbti,
    timeBins, time, none: { rounds: withNone.length, none: noneN, pct: pct(noneN, withNone.length) }, positions,
    durationMedianSec: quantile(durations, 0.5), devices, ages,
  }
}
export type Stats = ReturnType<typeof computeStats>

/** Plain-text summary for pasting into the report. */
export function statsText(s: Stats): string {
  const L: string[] = []
  L.push(`สรุปคุณภาพ Dataset (${new Date().toLocaleDateString('th-TH')})`)
  L.push(`ผู้ตอบทั้งหมด ${s.n} คน · ผ่านเกณฑ์คุณภาพ ${s.okN} คน (${s.okPct}%) · ถูกกรองออก ${s.filteredN} คน`)
  L.push(`ผ่านข้อเช็กความตั้งใจ ${s.attention.passed}/${s.attention.known} (${s.attention.pct}%)`)
  for (const f of s.flags) L.push(`ธง ${f.label}: ${f.n} คน (${f.pct}%)`)
  L.push(`ป้ายทั้งหมด ${s.labels.total} · Yes ${s.labels.yes} (${s.labels.yesPct}%) · No ${s.labels.no}`)
  L.push(`ป้ายชุดคุณภาพดี ${s.clean.total} · Yes ${s.clean.yes} (${s.clean.yesPct}%) · No ${s.clean.no}`)
  L.push(`ลำโพงที่ถูกแสดงอย่างน้อย 1 ครั้ง ${s.coverage.seen}/${s.coverage.catalog} รุ่น · แสดงต่อรุ่น ต่ำสุด ${s.coverage.min} สูงสุด ${s.coverage.max} เฉลี่ย ${s.coverage.mean}`)
  if (s.brands.length) L.push(`อัตราความชอบตามแบรนด์ (จาก ${s.brandedLabels} ป้ายที่มีแบรนด์): ${s.brands.map(b => `${b.brand} ${b.rate}% (${b.liked}/${b.shown})`).join(', ')}`)
  L.push(`เวลาต่อรอบ: มัธยฐาน ${(s.time.median / 1000).toFixed(1)} วิ (ควอไทล์ 1 ${(s.time.p25 / 1000).toFixed(1)} วิ, ควอไทล์ 3 ${(s.time.p75 / 1000).toFixed(1)} วิ) จาก ${s.time.picks} รอบ`)
  L.push(`กด "ไม่ถูกใจสักอัน" ${s.none.none}/${s.none.rounds} รอบ (${s.none.pct}%)`)
  L.push(`ตำแหน่งที่เลือก: ${s.positions.map(p => `${p.label} ${p.pct}%`).join(', ')} (ช่องที่ 1–6 มีทุกรอบ ช่องที่ 7–8 มีเฉพาะรอบ 8 ตัวเลือก)`)
  L.push(`บุคลิกภาพ: ${s.mbti.filter(m => m.n).map(m => `${m.key} ${m.n} (${m.pct}%)`).join(', ') || '-'}`)
  return L.join('\n')
}
