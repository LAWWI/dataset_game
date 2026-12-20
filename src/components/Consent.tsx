import { useEffect, useState } from 'react'
import { Button, Shell } from './ui'
import { PROJECT_LABEL, CONTACT } from '../config'
import { supabase, supabaseProblem, supabaseReady } from '../lib/supabase'
import { DEMO } from '../lib/demo'

export function Consent({ onStart }: { onStart: () => void }) {
  const [adult, setAdult] = useState(false)
  const [agree, setAgree] = useState(false)
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!supabaseReady) return
    supabase.rpc('mbti_dataset_count').then(({ data }) => { if (typeof data === 'number') setCount(data) })
  }, [])

  return (
    <Shell>
      <section className="grid items-center gap-6 sm:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">บุคลิกแบบไหน<br />ชอบของแบบไหน?</h1>
          <p className="mt-3 text-lg text-ink/80">เล่น 8 กิจกรรมสั้น ๆ ตั้งแต่แต่งบ้าน ทำอาหาร ไปแคมป์ ไปทะเล จนถึงปาร์ตี้ ระหว่างทางตอบว่าคุณเป็นแบบไหน แล้วรู้ผลบุคลิกภาพ 16 แบบของคุณ ใช้เวลาประมาณ 8–10 นาที</p>
          {count !== null && count > 0 ? <p className="mt-2 text-sm text-ink/60">มีคนร่วมสนุกแล้ว {count.toLocaleString('th-TH')} คน</p> : null}
        </div>
        <div className="grid grid-cols-4 gap-2" aria-hidden="true">
          {['#4b2a8a', '#ff6b4a', '#2fbf9b', '#ffc845', '#ff6b4a', '#ffc845', '#4b2a8a', '#2fbf9b'].map((c, i) => (
            <div key={i} className="flex aspect-square items-center justify-center rounded-2xl font-display text-2xl text-white" style={{ background: c }}>
              {'EINSTFJP'[i]}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/10 sm:p-7">
        <h2 className="font-display text-xl">ก่อนเริ่ม: ข้อมูลที่เราจะเก็บ</h2>
        <p className="mt-2 text-ink/80">แบบทดสอบนี้เป็นส่วนหนึ่งของการเก็บข้อมูลวิจัยของ{PROJECT_LABEL} เพื่อศึกษาว่าบุคลิกภาพแต่ละแบบชอบสินค้าแบบไหน ข้อมูลจะใช้เพื่อการศึกษาและพัฒนาระบบแนะนำสินค้าเท่านั้น</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-ink/80">
          <li>คำตอบแบบทดสอบ ผลบุคลิกภาพ และสินค้าที่คุณเลือก</li>
          <li>ช่วงอายุ (ถ้าคุณเลือกตอบ) ประเภทอุปกรณ์ (มือถือ/คอมพิวเตอร์) และเวลาที่ใช้ทำ</li>
          <li>รหัสสุ่มที่เก็บไว้ในเบราว์เซอร์ของคุณ เพื่อแยกคำตอบซ้ำ</li>
        </ul>
        <p className="mt-3 text-ink/80"><b>เราไม่เก็บ</b> ชื่อ อีเมล เบอร์โทร หรือข้อมูลที่ระบุตัวคุณได้ ข้อมูลจะถูกบันทึกเมื่อคุณทำครบเท่านั้น ถ้าปิดหน้านี้กลางคัน จะไม่มีอะไรถูกบันทึก</p>
        {CONTACT ? <p className="mt-2 text-sm text-ink/70">ต้องการให้ลบคำตอบ ติดต่อ {CONTACT} พร้อมรหัสที่แสดงในหน้าผลลัพธ์</p> : null}
        <p className="mt-2 text-sm text-ink/60">แบบทดสอบนี้ทำขึ้นเพื่อความสนุกและงานวิจัย ไม่ใช่แบบทดสอบ MBTI® อย่างเป็นทางการ</p>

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
        <div className="mt-5"><Button onClick={onStart} disabled={!adult || !agree}>เริ่มทำแบบทดสอบ</Button></div>
        {DEMO ? <p className="mt-3 rounded-xl bg-sun/30 p-3 text-sm">โหมดเดโม: คำตอบจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น ไม่ส่งเข้าฐานข้อมูลจริง ดูข้อมูลที่ทำไว้ได้ที่ <a className="underline" href="#admin">หน้าผู้ดูแล</a></p> : null}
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
