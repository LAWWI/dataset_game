import { useEffect, useState } from 'react'
import { Button, Shell } from './ui'
import { PROJECT_LABEL, CONTACT } from '../config'
import { RPC, getSupabase, supabaseProblem, supabaseReady } from '../lib/supabase'
import { DEMO } from '../lib/demo'
import { ProductIcon } from './ProductIcon'

export function Consent({ onStart }: { onStart: () => void }) {
  const [adult, setAdult] = useState(false)
  const [agree, setAgree] = useState(false)
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!supabaseReady) return
    getSupabase().then(sb => sb.rpc(RPC.count)).then(({ data }) => { if (typeof data === 'number') setCount(data) }).catch(() => {})
  }, [])

  return (
    <Shell>
      <section className="grid items-center gap-6 sm:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">แต่งบ้านหลังใหม่<br />ในแบบของคุณ</h1>
          <p className="mt-3 text-lg text-ink/80">ได้บ้านใหม่ แต่งให้ครบ 3 มุม ห้องนั่งเล่น ห้องนอน และนอกบ้าน แตะจุดในห้องเพื่อเปิดร้าน เลือกดูของแล้วซื้อมาวางได้ไม่จำกัดงบ ใช้เวลาประมาณ 5–10 นาที</p>
          {count !== null && count > 0 ? <p className="mt-2 text-sm text-ink/60">มีคนร่วมสนุกแล้ว {count.toLocaleString('th-TH')} คน</p> : null}
        </div>
        <div className="grid grid-cols-4 gap-2" aria-hidden="true">
          {[['#4b2a8a', 'spk_bookshelf'], ['#ff6b4a', 'lamp'], ['#2fbf9b', 'plant'], ['#ffc845', 'spk_portable'], ['#ff6b4a', 'vase'], ['#ffc845', 'frame'], ['#4b2a8a', 'spk_smart'], ['#2fbf9b', 'candle']].map(([c, icon], i) => (
            <div key={i} className="flex aspect-square items-center justify-center rounded-2xl p-2" style={{ background: `${c}33` }}>
              <ProductIcon icon={icon} tone={c} />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7" aria-labelledby="purpose">
        <h2 id="purpose" className="font-display text-xl">คำชี้แจงวัตถุประสงค์</h2>
        <p className="mt-2 text-ink/80">แบบสอบถามนี้จัดทำขึ้นเพื่อรวบรวมข้อคิดเห็นของผู้ใช้งานลำโพงเครื่องเสียงชนิดต่าง ๆ เพื่อนำผลสำรวจนี้ไปฝึกสอนการเรียนรู้ของปัญญาประดิษฐ์ แล้วจึงแนะนำปัญญาประดิษฐ์นี้ไปแนะนำและรีวิวลำโพงชนิดต่าง ๆ ต่อไป</p>
        <h2 className="mt-5 font-display text-xl">ขอบเขตข้อมูล และความเป็นส่วนตัว</h2>
        <p className="mt-2 text-ink/80">ผู้สำรวจยืนยันว่าจะเก็บผลการสำรวจนี้เป็นความลับ และไม่นำไปเผยแพร่ทางสื่อใด ๆ</p>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
        <h2 className="font-display text-xl">ก่อนเริ่ม: ข้อมูลที่เราจะเก็บ</h2>
        <p className="mt-2 text-ink/80">เกมนี้เป็นส่วนหนึ่งของการเก็บข้อมูลวิจัยของ{PROJECT_LABEL} เพื่อศึกษาว่าคนเลือกดูและเลือกซื้อสินค้า โดยเฉพาะลำโพง จากอะไร ข้อมูลจะใช้เพื่อการศึกษาและพัฒนาระบบแนะนำสินค้าเท่านั้น ร้านค้าในเกมเป็นของจำลอง ไม่มีการซื้อขายหรือจ่ายเงินจริง ชื่อแบรนด์และรุ่นสินค้าเป็นของจริง แต่ราคาเป็นราคาประมาณสำหรับในเกม รูปสินค้าทุกชิ้นในร้านเป็นรูปจริงที่ใช้ได้ฟรีจาก Wikimedia Commons (ชื่อผู้ถ่ายอยู่ท้ายเกม) และร้านนี้ไม่เกี่ยวข้องกับแบรนด์หรือร้านค้าออนไลน์ใด</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-ink/80">
          <li>คำตอบสั้น ๆ ก่อนเริ่มเกม: แบบสอบถามบุคลิกภาพ 12 ข้อ (แบบย่อ ไม่ใช่แบบทดสอบ MBTI® ทางการ) คุณจะใช้ลำโพงแต่ละแบบทำอะไร และมีลำโพงแบบนั้นหรือยัง</li>
          <li>คำตอบต่อสินค้าแนะนำที่ขึ้นระหว่างเกม (สนใจ / ไม่สนใจ)</li>
          <li>ประวัติในร้านค้าของเกม: คำที่ค้นหา ตัวกรองที่ใช้ สินค้าที่คุณเปิดดูและดูนานเท่าไร สินค้าที่ไปถึงหน้าชำระเงิน ซื้อชิ้นไหน วางไว้ตรงไหน และยอดซื้อรวม</li>
          <li>ช่วงอายุ (ถ้าคุณเลือกตอบ) ประเภทอุปกรณ์ (มือถือ/คอมพิวเตอร์) และเวลาที่ใช้ทำ</li>
          <li>รหัสสุ่มที่เก็บไว้ในเบราว์เซอร์ของคุณ เพื่อแยกคำตอบซ้ำ</li>
        </ul>
        <p className="mt-3 text-ink/80"><b>เราไม่เก็บ</b> ชื่อ อีเมล เบอร์โทร หรือข้อมูลที่ระบุตัวคุณได้ ข้อมูลจะถูกบันทึกเมื่อคุณทำครบเท่านั้น ถ้าปิดหน้านี้กลางคัน จะไม่มีอะไรถูกบันทึก</p>
        {CONTACT ? <p className="mt-2 text-sm text-ink/70">ต้องการให้ลบคำตอบ ติดต่อ {CONTACT} พร้อมรหัสที่แสดงในหน้าผลลัพธ์</p> : null}

        <div className="mt-5 space-y-3">
          <label className="flex min-h-11 cursor-pointer items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 accent-coral" checked={adult} onChange={e => setAdult(e.target.checked)} />
            <span>ฉันอายุ 18 ปีขึ้นไป</span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 accent-coral" checked={agree} onChange={e => setAgree(e.target.checked)} />
            <span>ฉันอ่านแล้ว และยินยอมให้เก็บข้อมูลข้างต้นเพื่อการศึกษาวิจัย</span>
          </label>
        </div>
        <div className="mt-5"><Button onClick={onStart} disabled={!adult || !agree}>เริ่มเล่น</Button></div>
        {DEMO ? <p className="mt-3 rounded-xl bg-sun/30 p-3 text-sm">โหมดเดโม: ผลจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น ไม่ส่งเข้าฐานข้อมูลจริง ดูข้อมูลที่ทำไว้ได้ที่ <a className="underline" href="#admin">หน้าผู้ดูแล</a></p> : null}
        {!DEMO && !supabaseReady ? (
          <p className="mt-3 text-sm text-coral" role="alert">
            {supabaseProblem === 'invalid'
              ? 'ค่าการเชื่อมต่อฐานข้อมูลไม่ถูกต้อง (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY) คำตอบจะยังไม่ถูกบันทึก'
              : 'ยังไม่ได้ตั้งค่าฐานข้อมูล (ไฟล์ .env.local) คำตอบจะยังไม่ถูกบันทึก'}
          </p>
        ) : null}
      </section>
    </Shell>
  )
}
