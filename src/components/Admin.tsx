import { useMemo, useState, type FormEvent } from 'react'
import { RPC, getSupabase } from '../lib/supabase'
import { toCsv, download } from '../lib/csv'
import { extraColumns, flatten, SPEAKER_COLS } from '../lib/flatten'
import { labelRows, toJsonl, cleanRows, LABEL_COLUMNS } from '../lib/labels'
import { Button, Shell } from './ui'
import { Analytics } from './Analytics'
import { DEMO, demoRows, demoClear } from '../lib/demo'
import { CAT_TH, DECOR, speakerProduct } from '../game/catalog'
import { KIND_TH, REAL_SPEAKERS } from '../game/products'
import { creditOf } from '../game/photos'

type Row = Record<string, any>

export function Admin() {
  const [key, setKey] = useState('')
  const [rows, setRows] = useState<Row[] | null>(DEMO ? demoRows() : null)
  const [copied, setCopied] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = async (e?: FormEvent) => {
    e?.preventDefault()
    if (DEMO) { setRows(demoRows()); return }
    setBusy(true); setError(null)
    const { data, error } = await (await getSupabase()).rpc(RPC.export, { p_key: key })
    setBusy(false)
    if (error) { setError(error.message.includes('invalid admin key') ? 'รหัสผู้ดูแลไม่ถูกต้อง' : `โหลดข้อมูลไม่สำเร็จ: ${error.message}`); return }
    setRows((data as Row[]) ?? [])
  }

  const flat = useMemo(() => { const extra = extraColumns(rows ?? []); return (rows ?? []).map(r => flatten(r, extra)) }, [rows])
  const byType = useMemo(() => {
    const m: Record<string, Row> = {}
    for (const r of rows ?? []) {
      const t = (m[r.mbti_type] ??= { n: 0 })
      t.n++
      const st = r.speaker_type ?? 'none'
      t[st] = (t[st] ?? 0) + 1
    }
    return Object.entries(m).sort((a, b) => b[1].n - a[1].n)
  }, [rows])

  const stamp = new Date().toLocaleDateString('sv-SE')
  const wideCsv = () => toCsv(flat, flat[0] ? Object.keys(flat[0]) : ['id'])
  const exportWide = () => download(`game_dataset_${stamp}.csv`, wideCsv())
  const picksCsv = () => {
    const long: Row[] = []
    for (const r of rows ?? []) for (const p of r.product_picks ?? []) long.push({
      response_id: r.id, created_at: r.created_at, mbti_type: r.mbti_type, round: p.round, kind: p.kind, field: p.field,
      picked: p.picked, picked_value: p.picked_value, picked_is_speaker: p.picked_is_speaker,
      picked_position: p.picked === 'none' ? 0 : (p.shown ?? []).indexOf(p.picked) + 1, shown: (p.shown ?? []).join('|'), ms: p.ms,
      picked_brand: p.brand ?? '', built_on: p.built_on ?? '', music_variant: p.music === undefined || p.music === null ? '' : p.music ? 1 : 0,
      quality_flags: (r.quality_flags ?? []).join('|'), quality_ok: r.quality_ok,
      room: p.kind === 'shop' ? p.activity : '', tabs: (p.tabs ?? []).join('|'), views: (p.views ?? []).map((v: Row) => `${v.item}:${v.ms}`).join('|'),
      removed: p.removed ?? '', t_sec: p.t ?? '',
    })
    return toCsv(long, ['response_id', 'created_at', 'mbti_type', 'round', 'kind', 'field', 'picked', 'picked_value', 'picked_is_speaker', 'picked_brand', 'picked_position', 'shown', 'ms', 'built_on', 'music_variant', 'quality_flags', 'quality_ok', 'room', 'tabs', 'views', 'removed', 't_sec'])
  }
  // every product in the store, with the file name a real photo should have (see src/assets/products/README.md)
  const exportCatalog = () => download(`verdict_mall_products_${stamp}.csv`, toCsv(
    [...REAL_SPEAKERS.map(speakerProduct), ...DECOR].map(p => ({
      id: p.id, photo_file: `${p.id}.jpg`, category: CAT_TH[p.cat], kind: p.kind ? KIND_TH[p.kind] : '', brand: p.brand, name: p.name,
      approx_thb: p.thb, has_photo: p.img ? 1 : 0, photo_credit: creditOf(p.id) ? `${creditOf(p.id)!.author} · ${creditOf(p.id)!.license}` : '',
    })),
    ['id', 'photo_file', 'category', 'kind', 'brand', 'name', 'approx_thb', 'has_photo', 'photo_credit'],
  ))
  const exportPicks = () => download(`game_dataset_shop_visits_${stamp}.csv`, picksCsv())
  const labelsCsv = () => toCsv(labelRows(rows ?? []), LABEL_COLUMNS)
  const tuneJsonl = () => toJsonl(rows ?? [])
  const exportLabels = () => download(`game_speaker_like_labels_${stamp}.csv`, labelsCsv())
  const exportJsonl = () => download(`game_speaker_tallrec_${stamp}.jsonl`, tuneJsonl(), 'application/jsonl')
  const cleanJsonl = () => toJsonl(cleanRows(rows ?? []))
  const exportClean = () => download(`game_speaker_tallrec_clean_${stamp}.jsonl`, cleanJsonl(), 'application/jsonl')
  const nClean = labelRows(cleanRows(rows ?? []))
  const nOk = (rows ?? []).filter(r => r.quality_ok === true).length
  const nLabels = labelRows(rows ?? [])
  const copy = async (which: string, text: string) => {
    try { await navigator.clipboard.writeText(text.replace('\uFEFF', '')); setCopied(which) } catch { setCopied('fail') }
  }

  if (!rows) return (
    <Shell>
      <h1 className="font-display text-3xl">หน้าผู้ดูแล Dataset</h1>
      <form onSubmit={load} className="mt-6 flex max-w-md flex-col gap-3">
        <label htmlFor="k" className="text-ink/80">รหัสผู้ดูแล</label>
        <input id="k" type="password" value={key} onChange={e => setKey(e.target.value)} autoComplete="current-password"
          className="min-h-11 rounded-xl border-2 border-ink/15 bg-white px-4 text-base" />
        <div><Button type="submit" disabled={busy || key.length < 8}>{busy ? 'กำลังโหลด…' : 'ดูข้อมูล'}</Button></div>
        {error ? <p className="text-coral" role="alert">{error}</p> : null}
      </form>
    </Shell>
  )

  const speakerTypes = ['portable', 'smart', 'bookshelf', 'party', 'soundbar', 'desktop']
  return (
    <Shell>
      <h1 className="font-display text-3xl">{DEMO ? "(เดโม) " : ""}ข้อมูลที่เก็บได้ {rows.length.toLocaleString('th-TH')} คำตอบ</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={exportWide} disabled={!rows.length}>ดาวน์โหลด CSV (1 แถวต่อคน)</Button>
        <Button variant="ghost" onClick={exportPicks} disabled={!rows.length}>CSV การเปิดร้าน (1 แถวต่อครั้ง)</Button>
        <Button variant="ghost" onClick={exportCatalog}>รายชื่อสินค้าสำหรับใส่รูป (CSV)</Button>
        <Button variant="ghost" onClick={() => load()}>รีเฟรช</Button>
      </div>
      <h2 className="mt-8 font-display text-xl">วิเคราะห์คุณภาพข้อมูล</h2>
      <p className="mt-1 text-sm text-ink/70">คำนวณสดจากคำตอบที่โหลดมา{DEMO ? ' (เดโม: คำตอบในเบราว์เซอร์นี้)' : ''}</p>
      <Analytics rows={rows} />

      <h2 className="mt-8 font-display text-xl">ข้อมูลสำหรับ fine-tune: Like / Not Like</h2>
      <p className="mt-1 text-sm text-ink/70">เกมแต่งบ้าน: ลำโพงที่ซื้อ = Yes ลำโพงที่เปิดดูแต่ไม่ซื้อ หรือเห็นแค่ในรายการ = No (แถวรุ่นเก่า: ลำโพงที่เลือก = Yes ที่เห็นแต่ไม่เลือก = No) · ตอนนี้มี Yes {nLabels.filter(l => l.label === 'Yes').length} / No {nLabels.filter(l => l.label === 'No').length} แถว</p>
      <p className="mt-1 text-sm text-ink/70">ผ่านเกณฑ์คุณภาพ {nOk} จาก {rows.length} คำตอบ (ไม่เล่นเร็วผิดปกติ ซื้ออย่างน้อย 1 ชิ้น แถวเก่าไม่ตอบ 8 ข้อตรงจุดเดียวกันหมด ชุดคุณภาพดีตัดลำโพงที่เห็นแค่ในรายการออก) · ชุดคุณภาพดีมี Yes {nClean.filter(l => l.label === 'Yes').length} / No {nClean.filter(l => l.label === 'No').length} แถว</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={exportClean} disabled={!nClean.length}>JSONL ชุดคุณภาพดี (กรองแล้ว)</Button>
        <Button variant="ghost" onClick={exportJsonl} disabled={!nLabels.length}>JSONL แบบ TALLRec ทั้งหมด (มีธงคุณภาพ)</Button>
        <Button variant="ghost" onClick={exportLabels} disabled={!nLabels.length}>CSV Like/Not Like (1 แถวต่อลำโพง)</Button>
      </div>
      {DEMO ? (
        <div className="mt-4 rounded-2xl bg-sun/30 p-4 text-sm">
          <p>โหมดเดโม: ข้อมูลในหน้านี้มาจากการเล่นในเบราว์เซอร์นี้เท่านั้น ในเว็บจริงหน้านี้ต้องใส่รหัสผู้ดูแลก่อน ถ้าปุ่มดาวน์โหลดไม่ทำงานในหน้าเดโม ใช้ปุ่มคัดลอกแทนได้</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button variant="ghost" onClick={() => copy('wide', wideCsv())} disabled={!rows.length}>คัดลอก CSV (1 แถวต่อคน)</Button>
            <Button variant="ghost" onClick={() => copy('picks', picksCsv())} disabled={!rows.length}>คัดลอก CSV รายการที่เลือก</Button>
            <Button variant="ghost" onClick={() => copy('clean', cleanJsonl())} disabled={!rows.length}>คัดลอก JSONL ชุดคุณภาพดี</Button>
            <Button variant="ghost" onClick={() => copy('jsonl', tuneJsonl())} disabled={!rows.length}>คัดลอก JSONL ทั้งหมด</Button>
            <Button variant="ghost" onClick={() => copy('labels', labelsCsv())} disabled={!rows.length}>คัดลอก CSV Like/Not Like</Button>
            <Button variant="ghost" onClick={() => { demoClear(); setRows([]) }} disabled={!rows.length}>ล้างข้อมูลเดโม</Button>
            <a className="min-h-11 content-center px-2 underline" href="#">กลับไปเล่นเกม</a>
          </div>
          {copied ? <p className="mt-2" role="status">{copied === 'fail' ? 'คัดลอกไม่สำเร็จ' : 'คัดลอกแล้ว วางใน Excel หรือไฟล์ .csv ได้เลย'}</p> : null}
        </div>
      ) : null}

      <h2 className="mt-8 font-display text-xl">ประเภทลำโพงที่เลือก แยกตามบุคลิก</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
        <table className="w-full text-sm">
          <thead><tr className="bg-ink/5 text-left"><th className="p-2">บุคลิก</th><th className="p-2">คน</th>{speakerTypes.map(s => <th key={s} className="p-2">{s}</th>)}</tr></thead>
          <tbody>
            {byType.map(([t, v]) => (
              <tr key={t} className="border-t border-ink/10"><td className="p-2 font-semibold">{t}</td><td className="p-2">{v.n}</td>{speakerTypes.map(s => <td key={s} className="p-2">{v[s] ?? 0}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 font-display text-xl">คำตอบล่าสุด</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
        <table className="w-full whitespace-nowrap text-sm">
          <thead><tr className="bg-ink/5 text-left">{['เวลา', 'บุคลิก', ...SPEAKER_COLS.map(c => c.replace('speaker_', '')), 'อายุ', 'อุปกรณ์', 'วินาที', 'คุณภาพ'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {rows.slice(0, 50).map(r => (
              <tr key={r.id} className="border-t border-ink/10">
                <td className="p-2">{new Date(r.created_at).toLocaleString('th-TH')}</td><td className="p-2 font-semibold">{r.mbti_type}</td>
                {SPEAKER_COLS.map(c => <td key={c} className="p-2">{r[c] ?? ''}</td>)}
                <td className="p-2">{r.age_range ?? ''}</td><td className="p-2">{r.device ?? ''}</td><td className="p-2">{r.duration_sec ?? ''}</td>
                <td className="p-2">{r.quality_ok ? 'ผ่าน' : (r.quality_flags ?? []).join(', ') || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  )
}
