import { useMemo, useState, type ReactNode } from 'react'
import { computeStats, statsText, type Count } from '../lib/stats'
import { toCsv, download } from '../lib/csv'
import { Button } from './ui'

type Row = Record<string, any>

function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10">
      <h3 className="font-display text-lg">{title}</h3>
      {note ? <p className="mt-0.5 text-sm text-ink/60">{note}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/10">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 font-display text-3xl tabular-nums">{value}</p>
      {sub ? <p className="text-xs text-ink/60">{sub}</p> : null}
    </div>
  )
}

/** Horizontal bars, each labelled with its count and percent. */
function Bars({ data, color = 'var(--color-plum)', ref25 }: { data: Count[]; color?: string; ref25?: boolean }) {
  const max = Math.max(1, ...data.map(d => (ref25 ? Math.max(d.pct, 25) : d.pct)))
  return (
    <ul className="space-y-1.5" role="list">
      {data.map(d => (
        <li key={d.key} className="grid grid-cols-[8.5rem_1fr_5.5rem] items-center gap-2 text-sm">
          <span className="truncate" title={d.label}>{d.label}</span>
          <span className="relative h-4 rounded bg-ink/5">
            <span className="absolute inset-y-0 left-0 rounded" style={{ width: `${(d.pct / max) * 100}%`, background: color }} />
            {ref25 ? <span className="absolute inset-y-[-3px] w-0.5 bg-ink/50" style={{ left: `${(17 / max) * 100}%` }} title="≈17% (1 ใน 6)" /> : null}
          </span>
          <span className="text-right tabular-nums">{d.n.toLocaleString('th-TH')} · {d.pct}%</span>
        </li>
      ))}
    </ul>
  )
}

/** One stacked bar: Yes / No (or kept / filtered). */
function Split({ a, b, la, lb }: { a: number; b: number; la: string; lb: string }) {
  const t = a + b
  const pa = t ? Math.round((a / t) * 1000) / 10 : 0
  return (
    <div>
      <div className="flex h-6 overflow-hidden rounded-full bg-ink/5" aria-label={`${la} ${pa}%`}>
        <div style={{ width: `${pa}%`, background: 'var(--color-mint)' }} />
        <div style={{ width: `${t ? 100 - pa : 0}%`, background: 'var(--color-coral)' }} />
      </div>
      <div className="mt-1 flex justify-between text-sm tabular-nums">
        <span><span className="mr-1 inline-block size-2.5 rounded-full bg-mint" />{la} {a.toLocaleString('th-TH')} ({pa}%)</span>
        <span>{lb} {b.toLocaleString('th-TH')} ({t ? Math.round((100 - pa) * 10) / 10 : 0}%)<span className="ml-1 inline-block size-2.5 rounded-full bg-coral" /></span>
      </div>
    </div>
  )
}

export function Analytics({ rows }: { rows: Row[] }) {
  const s = useMemo(() => computeStats(rows), [rows])
  const [copied, setCopied] = useState('')
  const [allSpk, setAllSpk] = useState(false)

  if (!s.n) return (
    <div className="mt-4 rounded-3xl bg-white p-6 text-ink/70 ring-1 ring-ink/10" data-testid="analytics-empty">
      ยังไม่มีคำตอบ กราฟและสถิติจะขึ้นเมื่อมีคนทำแบบทดสอบอย่างน้อย 1 คน
    </div>
  )

  const copy = async () => {
    try { await navigator.clipboard.writeText(statsText(s)); setCopied('ok') } catch { setCopied('fail') }
  }
  const spkCsv = () => toCsv(s.speakers.map(x => ({ item_id: x.id, item_name: x.name, shown: x.shown, liked: x.liked, like_rate_pct: x.rate })),
    ['item_id', 'item_name', 'shown', 'liked', 'like_rate_pct'])
  const spk = allSpk ? s.speakers : s.speakers.slice(0, 10)

  return (
    <div className="mt-4 space-y-4" data-testid="analytics">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="ผู้ตอบทั้งหมด" value={s.n.toLocaleString('th-TH')} sub={`มัธยฐานใช้เวลา ${s.durationMedianSec} วิ/คน`} />
        <Tile label="ผ่านเกณฑ์คุณภาพ" value={`${s.okPct}%`} sub={`${s.okN} คน · กรองออก ${s.filteredN} คน`} />
        <Tile label="ผ่านข้อเช็กความตั้งใจ" value={`${s.attention.pct}%`} sub={`${s.attention.passed} จาก ${s.attention.known} คน`} />
        <Tile label="สัดส่วน Yes (ชุดคุณภาพดี)" value={`${s.clean.yesPct}%`} sub={`${s.clean.total.toLocaleString('th-TH')} ป้าย`} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="ghost" onClick={copy}>คัดลอกสรุปสถิติ (ใช้ในเล่มรายงาน)</Button>
        <Button variant="ghost" onClick={() => download(`speaker_like_rate_${new Date().toLocaleDateString('sv-SE')}.csv`, spkCsv())}>CSV อัตราความชอบรายรุ่น</Button>
      </div>
      {copied ? <p role="status" className="text-sm">{copied === 'ok' ? 'คัดลอกสรุปแล้ว วางในรายงานได้เลย' : 'คัดลอกไม่สำเร็จ'}</p> : null}

      <Card title="เก็บไว้ใช้ vs ถูกกรอง" note="คำตอบที่ติดธงยังอยู่ในฐานข้อมูล แค่ไม่เข้าชุดคุณภาพดี">
        <Split a={s.okN} b={s.filteredN} la="ผ่านเกณฑ์" lb="ติดธง" />
        <p className="mt-4 text-sm font-semibold">ธงแต่ละแบบ (คนหนึ่งติดได้หลายธง)</p>
        <div className="mt-2"><Bars data={s.flags} color="var(--color-coral)" /></div>
      </Card>

      <Card title="ป้าย Like / Not Like" note="Yes = ลำโพงที่เลือก, No = ลำโพงที่เห็นแต่ไม่เลือก">
        <p className="text-sm font-semibold">ข้อมูลทั้งหมด ({s.labels.total.toLocaleString('th-TH')} ป้าย)</p>
        <div className="mt-1"><Split a={s.labels.yes} b={s.labels.no} la="Yes" lb="No" /></div>
        <p className="mt-4 text-sm font-semibold">ชุดคุณภาพดี ({s.clean.total.toLocaleString('th-TH')} ป้าย)</p>
        <div className="mt-1"><Split a={s.clean.yes} b={s.clean.no} la="Yes" lb="No" /></div>
        <p className="mt-4 text-sm font-semibold">ที่มาของป้าย</p>
        <div className="mt-2"><Bars data={s.basis} /></div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="เวลาที่ใช้ต่อรอบ" note={`มัธยฐาน ${(s.time.median / 1000).toFixed(1)} วิ · ควอไทล์ 1–3: ${(s.time.p25 / 1000).toFixed(1)}–${(s.time.p75 / 1000).toFixed(1)} วิ`}>
          <Bars data={s.timeBins} color="var(--color-mint)" />
        </Card>
        <Card title="ตำแหน่งที่ถูกเลือก" note={`ลำดับการ์ดสุ่มทุกรอบ ส่วนใหญ่มี 6 ตัวเลือก ถ้าไม่มีอคติตำแหน่งควรใกล้ 17% (เส้นดำ) · กด "ไม่ถูกใจสักอัน" ${s.none.pct}% ของรอบ`}>
          <Bars data={s.positions} ref25 />
        </Card>
      </div>

      {s.mbti.some(m => m.n) ? (
        <Card title="การกระจายของบุคลิกภาพ (MBTI)" note={`พบ ${s.mbti.filter(m => m.n).length} จาก 16 แบบ · มีเฉพาะแถวก่อนรุ่น 3.2.0`}>
          <Bars data={s.mbti.filter(m => m.n)} />
        </Card>
      ) : null}

      <Card title="ลำโพงแต่ละรุ่น: ถูกแสดงกี่ครั้ง ถูกเลือกกี่ %" note={`แสดงแล้ว ${s.coverage.seen} จาก ${s.coverage.catalog} รุ่น · ต่อรุ่น ต่ำสุด ${s.coverage.min} สูงสุด ${s.coverage.max} เฉลี่ย ${s.coverage.mean} ครั้ง`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-ink/60"><th className="p-1.5">รุ่น</th><th className="p-1.5 text-right">แสดง</th><th className="p-1.5 text-right">เลือก</th><th className="p-1.5 w-1/3">อัตราความชอบ</th></tr></thead>
            <tbody>
              {spk.map(x => (
                <tr key={x.id} className="border-t border-ink/10">
                  <td className="p-1.5"><span className="font-mono text-xs text-ink/50">{x.id}</span> {x.name}</td>
                  <td className="p-1.5 text-right tabular-nums">{x.shown}</td>
                  <td className="p-1.5 text-right tabular-nums">{x.liked}</td>
                  <td className="p-1.5">
                    <div className="flex items-center gap-2"><span className="h-3 flex-1 rounded bg-ink/5"><span className="block h-3 rounded bg-plum" style={{ width: `${x.rate}%` }} /></span><span className="w-12 text-right tabular-nums">{x.rate}%</span></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="mt-2 min-h-11 text-sm underline" onClick={() => setAllSpk(!allSpk)}>{allSpk ? 'แสดงแค่ 10 อันดับแรก' : `แสดงทั้งหมด ${s.speakers.length} รุ่น`}</button>
      </Card>

      <Card title="แบรนด์: ถูกแสดงกี่ครั้ง ถูกเลือกกี่ %" note={s.brands.length ? `จาก ${s.brandedLabels} ป้ายที่มีแบรนด์ (เฉพาะรุ่น 2.4.0–2.6.x ตั้งแต่ 2.7.0 การ์ดไม่มีแบรนด์แล้ว) · แบรนด์ของแต่ละรุ่นสุ่มจาก 2–4 แบรนด์ที่ขายลำโพงแบบนั้นจริง` : 'ไม่มีคำตอบที่มีแบรนด์ (แสดงแบรนด์เฉพาะรุ่น 2.4.0–2.6.x)'}>
        {s.brands.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-ink/60"><th className="p-1.5">แบรนด์</th><th className="p-1.5 text-right">แสดง</th><th className="p-1.5 text-right">เลือก</th><th className="p-1.5 w-1/3">อัตราความชอบ</th></tr></thead>
              <tbody>
                {s.brands.map(x => (
                  <tr key={x.brand} className="border-t border-ink/10" data-brand-row={x.brand}>
                    <td className="p-1.5">{x.brand}</td>
                    <td className="p-1.5 text-right tabular-nums">{x.shown}</td>
                    <td className="p-1.5 text-right tabular-nums">{x.liked}</td>
                    <td className="p-1.5">
                      <div className="flex items-center gap-2"><span className="h-3 flex-1 rounded bg-ink/5"><span className="block h-3 rounded bg-mint" style={{ width: `${x.rate}%` }} /></span><span className="w-12 text-right tabular-nums">{x.rate}%</span></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="อุปกรณ์"><Bars data={s.devices} /></Card>
        <Card title="ช่วงอายุ"><Bars data={s.ages} /></Card>
      </div>
    </div>
  )
}
