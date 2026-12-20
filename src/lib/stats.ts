// Dataset quality statistics, computed live from the exported rows. No invented numbers:
// every figure below is a count or ratio over the rows passed in.
import { ALL_BRANDS, ALL_SPEAKER_IDS, speakerInfo } from './speakers'
import { cleanRows, labelOf, type Label } from './labels'
import { AGE_RANGES } from '../game/catalog'

type Row = Record<string, any>
export interface Count { key: string; label: string; n: number; pct: number }

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0)

const FLAG_TH: Record<string, string> = {
  too_fast: 'เล่นเร็วผิดปกติ',
  all_none: 'ไม่ซื้ออะไรเลย',
}
const BASIS_TH: Record<string, string> = {
  bought: 'Like: ซื้อมาแต่งบ้าน',
  checkout: 'History: ไปถึงหน้าชำระเงินแล้วถอย',
  viewed: 'History: เปิดดูหน้าสินค้าแต่ไม่ซื้อ',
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

const tally = (ls: Label[]) => {
  const yes = ls.filter(l => labelOf(l) === 'Yes').length
  const history = ls.filter(l => labelOf(l) === 'History').length
  return { yes, history, no: ls.length - yes - history, total: ls.length, yesPct: pct(yes, ls.length) }
}

export function computeStats(rows: Row[]) {
  const n = rows.length
  const okN = rows.filter(r => r.quality_ok === true).length
  const flags = Object.keys(FLAG_TH).map(f => {
    const c = rows.filter(r => (r.quality_flags ?? []).includes(f)).length
    return { key: f, label: FLAG_TH[f], n: c, pct: pct(c, n) }
  })

  const labels = rows.flatMap(r => (r.speaker_labels ?? []) as Label[]).filter(l => speakerInfo(l.item))
  const clean = cleanRows(rows).flatMap(r => (r.speaker_labels ?? []) as Label[]).filter(l => speakerInfo(l.item))
  const basis = counts(Object.keys(BASIS_TH), labels.map(l => l.basis ?? ''), k => BASIS_TH[k])

  // like rate per speaker and per brand: bought out of every time the speaker was seen in a shop
  const speakers = ALL_SPEAKER_IDS.map(id => {
    const mine = labels.filter(l => l.item === id)
    const liked = mine.filter(l => labelOf(l) === 'Yes').length
    const looked = mine.filter(l => labelOf(l) === 'History').length
    return { id, name: speakerInfo(id)!.name, shown: mine.length, looked, liked, rate: pct(liked, mine.length) }
  }).sort((a, b) => b.rate - a.rate || b.shown - a.shown)
  const brands = ALL_BRANDS.map(b => {
    const mine = labels.filter(l => (l.brand ?? speakerInfo(l.item)!.brand) === b)
    const liked = mine.filter(l => labelOf(l) === 'Yes').length
    return { brand: b, shown: mine.length, liked, rate: pct(liked, mine.length) }
  }).filter(b => b.shown).sort((a, b) => b.rate - a.rate || b.shown - a.shown)
  const shownCounts = speakers.map(s => s.shown)
  const coverage = {
    catalog: ALL_SPEAKER_IDS.length,
    seen: shownCounts.filter(x => x > 0).length,
    min: shownCounts.length ? Math.min(...shownCounts) : 0,
    max: shownCounts.length ? Math.max(...shownCounts) : 0,
    mean: shownCounts.length ? Math.round((shownCounts.reduce((a, b) => a + b, 0) / shownCounts.length) * 10) / 10 : 0,
  }

  // time on each product page the person opened
  const views = rows.flatMap(r => ((r.product_picks ?? []) as Row[]).flatMap(p => (p.views ?? []) as Row[]))
  const times = views.map(v => Number(v.ms)).filter(x => Number.isFinite(x)).sort((a, b) => a - b)
  const timeBins = TIME_BINS.map(([label, lo, hi]) => {
    const c = times.filter(t => t >= lo && t < hi).length
    return { key: label, label, n: c, pct: pct(c, times.length) }
  })
  const time = { views: times.length, p25: quantile(times, 0.25), median: quantile(times, 0.5), p75: quantile(times, 0.75) }
  const spent = rows.map(r => Number(r.spent_thb)).filter(x => Number.isFinite(x)).sort((a, b) => a - b)

  const durations = rows.map(r => Number(r.duration_sec)).filter(x => Number.isFinite(x)).sort((a, b) => a - b)
  const devices = counts(['mobile', 'tablet', 'desktop'], rows.map(r => r.device))
  const ages = counts([...AGE_RANGES, ''], rows.map(r => r.age_range ?? ''), k => k || 'ไม่ระบุ')
  // recommendation cards (3.6.0): how often each basis got "interested"
  const recAll = rows.flatMap(r => (r.rec_feedback ?? []) as { basis: string; answer: string }[])
  const recs = (['similar', 'random'] as const).map(b => {
    const m = recAll.filter(x => x.basis === b), yes = m.filter(x => x.answer === 'yes').length
    return { basis: b, n: m.length, yes, pct: pct(yes, m.length) }
  })
  const types = Object.entries(rows.reduce<Record<string, number>>((a, r) => (r.mbti_type ? { ...a, [r.mbti_type]: (a[r.mbti_type] ?? 0) + 1 } : a), {})).sort((a, b) => b[1] - a[1])

  return {
    n, okN, okPct: pct(okN, n), filteredN: n - okN,
    flags, labels: tally(labels), clean: tally(clean), basis, speakers, brands, coverage,
    timeBins, time, spentMedian: quantile(spent, 0.5),
    durationMedianSec: quantile(durations, 0.5), devices, ages, recs, types,
  }
}
export type Stats = ReturnType<typeof computeStats>

/** Plain-text summary for pasting into the report. */
export function statsText(s: Stats): string {
  const L: string[] = []
  L.push(`สรุปคุณภาพ Dataset (${new Date().toLocaleDateString('th-TH')})`)
  L.push(`ผู้เล่นทั้งหมด ${s.n} คน · ผ่านเกณฑ์คุณภาพ ${s.okN} คน (${s.okPct}%) · ถูกกรองออก ${s.filteredN} คน`)
  for (const f of s.flags) L.push(`ธง ${f.label}: ${f.n} คน (${f.pct}%)`)
  L.push(`ป้ายทั้งหมด ${s.labels.total} · Like ${s.labels.yes} (${s.labels.yesPct}%) · History ${s.labels.history} · No ${s.labels.no}`)
  L.push(`ป้ายชุดคุณภาพดี ${s.clean.total} · Like ${s.clean.yes} (${s.clean.yesPct}%) · History ${s.clean.history} · No ${s.clean.no}`)
  L.push(`ลำโพงที่ถูกแสดงอย่างน้อย 1 ครั้ง ${s.coverage.seen}/${s.coverage.catalog} รุ่น · แสดงต่อรุ่น ต่ำสุด ${s.coverage.min} สูงสุด ${s.coverage.max} เฉลี่ย ${s.coverage.mean}`)
  if (s.brands.length) L.push(`อัตราการซื้อตามแบรนด์: ${s.brands.map(b => `${b.brand} ${b.rate}% (${b.liked}/${b.shown})`).join(', ')}`)
  L.push(`เวลาดูหน้าสินค้า: มัธยฐาน ${(s.time.median / 1000).toFixed(1)} วิ (ควอไทล์ 1 ${(s.time.p25 / 1000).toFixed(1)} วิ, ควอไทล์ 3 ${(s.time.p75 / 1000).toFixed(1)} วิ) จาก ${s.time.views} ครั้ง`)
  for (const r of s.recs) if (r.n) L.push(`สินค้าแนะนำแบบ${r.basis === 'similar' ? 'จากประวัติ' : 'สุ่ม'}: ตอบสนใจ ${r.yes}/${r.n} ครั้ง (${r.pct}%)`)
  if (s.types.length) L.push(`บุคลิกภาพ (แบบย่อ): ${s.types.map(([t, c]) => `${t} ${c}`).join(', ')}`)
  L.push(`ยอดซื้อรวมต่อคน มัธยฐาน ฿${s.spentMedian.toLocaleString('th-TH')}`)
  return L.join('\n')
}
