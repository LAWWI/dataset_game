import { useEffect, useMemo, useRef, useState } from 'react'
import { AGE_RANGES, ROOM_BY_ID, SPOTS, SPOT_BY_ID, productIndex, type Product, type RoomId, type Shops } from '../game/catalog'
import { homeStats } from '../game/homeStats'
import type { Mood, PaletteName, ThemeStyle } from '../game/pixel/core'
import { ITEM_COLOR_SWATCHES } from '../game/pixel/palettes'
import { SPOT_COORDS, HOUSE_PLANS, defaultFixtures, type GridItem, type HomeType } from '../game/pixel/plans'
import { spent, type GameState, type Visit } from '../game/record'
import { MAX_RECS, REC_AT, nextRec, type RecAnswer } from '../game/recommend'
import { MIN_ITEMS, MIN_SPEAKERS, homeScore, quests } from '../game/score'
import { isMuted, setBgmMood, setMuted, sfx, speakerChord, startBgm, stopBgm } from '../game/sfx'
import { AvatarFigure } from './Avatar'
import { AVATARS } from '../game/avatars'
import { Dollhouse } from './Dollhouse'
import { ProductArt } from './ProductArt'
import { Shop } from './Shop'
import { Button, StatBars, VibeBadge } from './ui'

export interface HomePrefs {
  homeType: HomeType
  mood: Mood
  palette: PaletteName
  theme: ThemeStyle
  itemColors: Record<string, string>
  lightsOn?: boolean
}

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

function Stars({ n, size = 'text-xl' }: { n: number; size?: string }) {
  return <span className={size} role="img" aria-label={`${n} ดาวจาก 5`}>{[0, 1, 2, 3, 4].map(i => <span key={i} className={i < n ? 'text-sun' : 'text-white/30'}>★</span>)}</span>
}

function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className="absolute top-0 block h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: ['#ff6b4a', '#ffc845', '#2fbf9b', '#4b2a8a', '#e0337a'][i % 5], animation: `fall ${2.2 + (i % 5) * 0.4}s linear ${(i % 7) * 0.15}s both` }} />
      ))}
    </div>
  )
}

/**
 * The decorating game. One area at a time in isometric view; the player walks to a spot and its shop opens,
 * and walks through the doors at the sides to the next area. The game ends once every area has at least
 * MIN_PER_ROOM things and the player presses finish.
 */
const ZONE_STAND: Record<HomeType, Record<string, { gx: number; gy: number }>> = {
  house: {
    living: { gx: 3.1, gy: 8.6 },
    bedroom: { gx: 10.6, gy: 10.8 },
    outdoor: { gx: 2.8, gy: 12.0 },
    patio: { gx: 13.0, gy: 2.2 },
  },
  apartment: {
    living: { gx: 4.9, gy: 7.4 },
    bedroom: { gx: 2.6, gy: 3.4 },
    outdoor: { gx: 6.1, gy: 2.1 },
  },
}

export function Game({ shops, onDone, saving, error, homePrefs, onHomePrefsChange }: {
  shops: Shops
  onDone: (state: GameState, age: string | null) => void
  saving: boolean
  error: string | null
  homePrefs?: HomePrefs
  onHomePrefsChange?: (prefs: HomePrefs) => void
}) {
  const index = useMemo(() => productIndex(shops), [shops])
  const [phase, setPhase] = useState<'intro' | 'play' | 'party'>('intro')
  const [look, setLook] = useState(AVATARS[0])
  const [homeType, setHomeType] = useState<HomeType>(homePrefs?.homeType ?? 'house')
  const [mood, setMood] = useState<Mood>(homePrefs?.mood ?? 'day')
  const [palette, setPalette] = useState<PaletteName>(homePrefs?.palette ?? 'teal')
  const [theme, setTheme] = useState<ThemeStyle>(homePrefs?.theme ?? 'japandi')
  const [itemColors, setItemColors] = useState<Record<string, string>>(homePrefs?.itemColors ?? {})
  const [lightsOn, setLightsOn] = useState<boolean>(homePrefs?.lightsOn ?? true)
  const [, setRoom] = useState<RoomId>('living')
  const [focusedRoom, setFocusedRoom] = useState<string | null>(null)
  const [showRoomTray, setShowRoomTray] = useState(false)
  const [moveMode, setMoveMode] = useState(false)
  const [fixturesByHome, setFixturesByHome] = useState<Record<HomeType, GridItem[]>>(() => ({
    house: defaultFixtures('house'),
    apartment: defaultFixtures('apartment'),
  }))
  const [me, setMe] = useState<{ gx: number; gy: number }>(() => ZONE_STAND[homePrefs?.homeType ?? 'house'].living)
  const [facing, setFacing] = useState<1 | -1>(1)
  const [walking, setWalking] = useState(false)
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [justPlaced, setJustPlaced] = useState<string | null>(null)
  const [visits, setVisits] = useState<Visit[]>([])
  const [openSpot, setOpenSpot] = useState<string | null>(null)
  const [age, setAge] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [muted, setMute] = useState(isMuted)
  const [showQuests, setShowQuests] = useState(false)
  const [wished, setWished] = useState<string[]>([])
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [recs, setRecs] = useState<RecAnswer[]>([])
  const [rec, setRec] = useState<{ item: string; basis: RecAnswer['basis']; from: string[]; placed: number; at: number; t: number } | null>(null)
  const recTried = useRef<number[]>([])
  const shopSpeakers = useMemo(() => [...new Map(Object.values(shops).flatMap(t => t.speaker ?? []).map(p => [p.id, p])).values()], [shops])
  const since = useRef(0)
  useEffect(() => { since.current = performance.now() }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [phase])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2400); return () => clearTimeout(t) }, [toast])
  useEffect(() => { if (!walking) return; const t = setTimeout(() => setWalking(false), 600); return () => clearTimeout(t) }, [walking, me])
  useEffect(() => { onHomePrefsChange?.({ homeType, mood, palette, theme, itemColors, lightsOn }) }, [homeType, mood, palette, theme, itemColors, lightsOn, onHomePrefsChange])
  useEffect(() => { setBgmMood(mood) }, [mood])
  useEffect(() => () => stopBgm(), [])

  const total = spent(placed, index)
  const score = homeScore(placed, index)
  const stats = useMemo(() => homeStats(placed, index, itemColors, homeType), [placed, index, itemColors, homeType])
  const qs = quests(placed, index)
  const ready = score.goalDone
  const spot = openSpot ? SPOTS.find(s => s.id === openSpot)! : null
  const spotZone = spot ? (SPOT_COORDS[homeType][spot.id]?.zone ?? spot.room) : null

  const onEscape = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    onEscape.current = (e: KeyboardEvent) => {
      if (phase !== 'play' || openSpot || rec) return
      if (showQuests) { e.preventDefault(); setShowQuests(false) }
    }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onEscape.current(e) }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  const walkTo = (to: { gx: number; gy: number }) => {
    if (Math.abs(to.gx - me.gx) > 0.05) setFacing(to.gx > me.gx ? 1 : -1)
    setWalking(true)
    setMe(to)
  }
  const zoneName = (zid: string) =>
    HOUSE_PLANS[homeType].rooms[zid]?.label.replace(/^\S+\s*/, '') ?? ROOM_BY_ID[zid as RoomId]?.name ?? zid
  const spotsInZone = (zid: string) =>
    SPOTS.filter(s => {
      const c = SPOT_COORDS[homeType][s.id]
      return c ? (c.zone ?? s.room) === zid : false
    })

  const findClearFloor = (gx: number, gy: number, zone: string): { gx: number; gy: number } => {
    const fixtures = fixturesByHome[homeType]
    const blocked = (x: number, y: number) =>
      fixtures.some(it => {
        const w = it.w ?? 1
        const d = it.d ?? 1
        return x >= it.gx - 0.15 && x <= it.gx + w + 0.15 && y >= it.gy - 0.15 && y <= it.gy + d + 0.15
      })
    if (!blocked(gx, gy)) return { gx, gy }
    const candidates: [number, number][] = [
      [gx + 1.8, gy],
      [gx - 1.8, gy],
      [gx, gy + 1.8],
      [gx, gy - 1.8],
    ]
    const plan = HOUSE_PLANS[homeType]
    for (const [cx, cy] of candidates) {
      if (cx > 0.2 && cy > 0.2 && cx < plan.gw - 0.2 && cy < plan.gd - 0.2 && !blocked(cx, cy)) {
        return { gx: cx, gy: cy }
      }
    }
    return ZONE_STAND[homeType][zone] ?? { gx, gy }
  }

  const goRoom = (z: string) => {
    const r: RoomId = z === 'patio' ? 'outdoor' : (z as RoomId)
    if (z !== focusedRoom) sfx.door()
    setRoom(r)
    setFocusedRoom(z)
    setShowRoomTray(true)
    const stand = ZONE_STAND[homeType][z]
    if (stand) setMe(stand)
  }
  const handleFocusRoom = (z: string | null) => {
    if (z === null) {
      setFocusedRoom(null)
      setShowRoomTray(false)
      return
    }
    goRoom(z)
  }
  const goSpot = (id: string) => {
    const c = SPOT_COORDS[homeType][id]
    if (!c) return
    const existing = placed[id] ? index[placed[id]] : undefined
    if (existing?.isSpeaker && existing.kind) speakerChord(existing.kind)
    else sfx.open()
    const zone = c.zone ?? c.room
    setRoom(c.room)
    setFocusedRoom(zone)
    walkTo(findClearFloor(c.gx, c.gy, zone))
    setOpenSpot(id)
  }
  /** After a purchase brings the home to 3, 6 or 9 things, show one recommendation card (if there is speaker history). */
  const maybeRecommend = (allVisits: Visit[], count: number) => {
    const step = REC_AT.find(n => count >= n && !recTried.current.includes(n))
    if (step === undefined || recs.length >= MAX_RECS) return
    recTried.current = [...recTried.current, step]
    const r = nextRec(shopSpeakers, allVisits, recs.map(x => x.item))
    if (r) setRec({ ...r, placed: count, at: performance.now(), t: Math.round((performance.now() - since.current) / 1000) })
  }
  const answerRec = (answer: RecAnswer['answer']) => {
    if (!rec) return
    sfx.tap()
    setRecs(x => [...x, { item: rec.item, basis: rec.basis, from: rec.from, answer, placed: rec.placed, ms: Math.round(performance.now() - rec.at), t: rec.t }])
    setRec(null)
  }
  const toggleWish = (id: string) => setWished(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleCompare = (id: string) => setCompareIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev)
  const removeCompare = (id: string) => setCompareIds(prev => prev.filter(x => x !== id))
  const clearCompare = () => setCompareIds([])
  const closeShop = (visit: Visit, result: { bought: string | null; removed: boolean; color?: string }) => {
    const allVisits = [...visits, visit]
    setVisits(allVisits)
    if (result.bought) {
      const next = { ...placed, [visit.spot]: result.bought }
      maybeRecommend(allVisits, Object.keys(next).length)
      const up = homeScore(next, index).stars > score.stars
      setPlaced(next)
      if (result.color !== undefined) {
        setItemColors(prev => {
          if (!result.color) {
            if (!(visit.spot in prev)) return prev
            const copy = { ...prev }
            delete copy[visit.spot]
            return copy
          }
          return { ...prev, [visit.spot]: result.color }
        })
      }
      setJustPlaced(visit.spot)
      // Auto-close room tray so the player immediately admires the newly placed pixel item!
      setShowRoomTray(false)
      if (up) { sfx.star(); setToast(`ความน่าอยู่เพิ่มเป็น ${homeScore(next, index).stars} ดาว!`) } else { sfx.buy(); setToast(`สั่งซื้อสำเร็จ ${index[result.bought].name} ส่งถึง${SPOT_BY_ID[visit.spot].name}แล้ว`) }
    } else if (result.removed) {
      const next = { ...placed }
      delete next[visit.spot]
      setPlaced(next)
      setItemColors(prev => {
        if (!(visit.spot in prev)) return prev
        const copy = { ...prev }
        delete copy[visit.spot]
        return copy
      })
      sfx.remove()
      setToast('เอาออกแล้ว')
    }
    setOpenSpot(null)
  }
  const toggleMute = () => { setMuted(!muted); setMute(!muted) }

  if (phase === 'intro') return (
    <div className="min-h-screen bg-plum-dark text-white">
      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-8 text-center">
        <span className="border-2 border-[#1f121d] bg-sun px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#1f121d]">
          🏡 ย้ายเข้าบ้านใหม่
        </span>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">ยินดีต้อนรับสู่บ้านใหม่!</h1>
        <p className="mt-2 max-w-lg text-base text-white/85 sm:text-lg">เลือกแบบบ้าน สไตล์ และโทนสีที่ชอบก่อนเริ่มตกแต่ง (เริ่มเกมแล้วเปลี่ยนไม่ได้)</p>

        <section className="px-box mt-6 w-full p-4 text-left text-ink sm:p-5" data-mood="day" aria-label="ตั้งค่าบ้านก่อนเริ่มเกม">
          <div data-intro-preview="" className="mx-auto w-full max-w-2xl">
            <Dollhouse
              homeType={homeType}
              mood={mood}
              palette={palette}
              theme={theme}
              itemColors={itemColors}
              lightsOn={lightsOn}
              focusedRoom={null}
              onFocusRoom={() => {}}
              placed={placed}
              index={index}
              interactive={false}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#24315e]">แบบบ้าน</p>
              <div className="px-group flex w-full" role="group" aria-label="แบบบ้าน">
                {([['house', '🏡 บ้านเดี่ยว'], ['apartment', '🏢 อพาร์ตเมนต์']] as const).map(([t, label]) => (
                  <button
                    key={t}
                    type="button"
                    data-active={homeType === t ? 'true' : 'false'}
                    onClick={() => {
                      sfx.tap()
                      setHomeType(t)
                      setFocusedRoom(null)
                      setShowRoomTray(false)
                      setMoveMode(false)
                      setMe(ZONE_STAND[t].living)
                    }}
                    className="min-h-11 flex-1 px-2 text-xs font-bold"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#24315e]">สไตล์ห้อง</p>
              <div className="px-group flex w-full" role="group" aria-label="สไตล์ห้อง">
                {([['japandi', 'Japandi'], ['retro', 'Retro'], ['lofi', 'Lo-Fi']] as const).map(([th, label]) => (
                  <button
                    key={th}
                    type="button"
                    data-active={theme === th ? 'true' : 'false'}
                    onClick={() => { sfx.tap(); setTheme(th) }}
                    className="min-h-11 flex-1 px-2 text-xs font-bold"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#24315e]">โทนสี</p>
              <div className="px-group flex w-full flex-wrap" role="group" aria-label="โทนสี">
                {([
                  ['teal', 'Teal', '#299ead'],
                  ['matcha', 'Matcha', '#58bd78'],
                  ['plum', 'Plum', '#cf6496'],
                  ['pink', 'Pink', '#f28cab'],
                  ['black', 'Black', '#3a3642'],
                ] as const).map(([p, label, dot]) => (
                  <button
                    key={p}
                    type="button"
                    data-active={palette === p ? 'true' : 'false'}
                    aria-label={`โทนสี ${label}`}
                    onClick={() => { sfx.tap(); setPalette(p) }}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1 px-1.5 text-[11px] font-bold"
                  >
                    <span className="size-2.5 shrink-0 border border-[var(--px-ink)]" style={{ background: dot }} aria-hidden="true" />
                    <span className="hidden md:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-xs font-medium text-ink/70">
            เริ่มเกมแล้วจะล็อกแบบบ้าน สไตล์ และโทนสีนี้ไว้ ปรับได้เฉพาะช่วงเวลากลางวัน/เย็น/กลางคืนและไฟในบ้าน
          </p>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <div className="flex h-24 w-20 items-center justify-center border-2 border-[#1f121d] bg-[#fff5e6] p-1 shadow-[3px_3px_0_#1f121d]">
            <div className="h-20 w-14"><AvatarFigure shirt={look.shirt} hair={look.hair} /></div>
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold">เลือกตัวละครของคุณ</p>
            <div className="mt-2 flex gap-2" role="radiogroup" aria-label="ตัวละคร">
              {AVATARS.map((a, i) => (
                <button key={a.id} role="radio" aria-checked={look.id === a.id} aria-label={`ตัวละครแบบที่ ${i + 1}`} onClick={() => { sfx.tap(); setLook(a) }}
                  className={`size-12 border-2 border-[#1f121d] p-1 shadow-[2px_2px_0_#1f121d] transition ${look.id === a.id ? 'bg-sun -translate-y-0.5' : 'bg-white/20 hover:bg-white/30'}`}><AvatarFigure shirt={a.shirt} hair={a.hair} /></button>
              ))}
            </div>
          </div>
        </div>

        <ol className="mt-6 grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3">
          {[['✨', 'แตะห้องหรือเฟอร์นิเจอร์', 'ซูมดูใกล้ ๆ แล้วแตะจุดในห้องเพื่อเปิดร้าน'], ['🛍️', 'เลือกของที่ชอบมาวาง', `อย่างน้อย ${MIN_ITEMS} ชิ้น และมีลำโพงอย่างน้อย ${MIN_SPEAKERS} รุ่น`], ['✋', 'ย้ายของจัดบ้านเองได้', 'กดปุ่มย้ายของเพื่อเลื่อนเฟอร์นิเจอร์ตามใจ']].map(([e, t, d]) => (
            <li key={t} className="border-2 border-[#1f121d] bg-[#3b2170] p-3.5 shadow-[3px_3px_0_#1f121d]"><span className="text-xl" aria-hidden="true">{e}</span><p className="mt-1 text-sm font-semibold">{t}</p><p className="text-xs text-white/80">{d}</p></li>
          ))}
        </ol>
        <div className="mt-6"><Button onClick={() => { sfx.door(); startBgm(mood); setPhase('play') }}>เริ่มแต่งบ้าน</Button></div>
      </main>
    </div>
  )

  if (phase === 'party') return (
    <div className="min-h-screen bg-plum-dark text-white">
      <Confetti />
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center">
        <VibeBadge vibe={stats.vibe} />
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">ฉลองขึ้นบ้านใหม่!</h1>
        <p className="mt-3"><Stars n={score.stars} size="text-4xl" /></p>
        <p className="mt-1 font-display text-2xl">บ้านระดับ “{score.level}”</p>
        <p className="mt-2 text-white/85">ยอดซื้อรวม {baht(total)} · ของในบ้าน {Object.keys(placed).length} ชิ้น</p>
        <div className="px-box mt-6 w-full max-w-md p-5 text-left text-ink" data-mood="day">
          <div className="mb-4 border-2 border-[var(--px-ink)] bg-[#f3e4cd] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#24315e]">สรุปสถิติบ้าน</p>
              {stats.synergyBonus > 0 ? (
                <span className="border border-[var(--px-ink)] bg-mint/25 px-1.5 py-0.5 text-[10px] font-bold text-[#145e4b]">
                  Harmony +{stats.synergyBonus}
                </span>
              ) : null}
            </div>
            <StatBars stats={stats.gauges} max={100} showThai />
          </div>
          <p className="font-semibold">ช่วงอายุของคุณ (ไม่บังคับ ข้ามได้)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {AGE_RANGES.map(a => (
              <button key={a} type="button" onClick={() => setAge(age === a ? null : a)} aria-pressed={age === a}
                className={`min-h-11 border-2 border-[var(--px-ink)] px-4 font-bold shadow-[2px_2px_0_var(--px-ink)] ${age === a ? 'bg-plum text-white' : 'bg-white text-ink hover:bg-sun/30'}`}>{a}</button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={() => onDone({ placed, visits, recs }, age)} disabled={saving}>{saving ? 'กำลังบันทึก…' : 'ส่งผลและดูบ้านของฉัน'}</Button>
            <button type="button" className="min-h-11 px-2 text-ink/70 underline" onClick={() => setPhase('play')} disabled={saving}>กลับไปแต่งต่อ</button>
          </div>
          {error ? <p className="mt-3 font-semibold text-coral" role="alert">{error}</p> : null}
        </div>
      </main>
    </div>
  )

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: 'var(--px-bg)' }} data-mood={mood}>
      <header className="sticky top-0 z-30 border-b-2 border-[var(--px-ink)] bg-plum-dark text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2 border-2 border-[var(--px-ink)] bg-white/10 px-3 py-1.5 font-semibold" data-spent>
            <span className="flex size-6 items-center justify-center border border-[var(--px-ink)] bg-sun text-sm text-ink" aria-hidden="true">฿</span>
            <span className="sr-only">ยอดซื้อรวม</span>{baht(total)}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline">ความน่าอยู่</span>
            <Stars n={score.stars} />
            <VibeBadge vibe={stats.vibe} className="hidden sm:inline-flex" />
          </div>
          <div className="flex gap-2">
            <button className="px-btn flex size-11 items-center justify-center text-base" onClick={() => setShowQuests(q => !q)} aria-expanded={showQuests} aria-label="ภารกิจ"><span aria-hidden="true">📋</span></button>
            <button className="px-btn flex size-11 items-center justify-center text-base" onClick={toggleMute} aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}><span aria-hidden="true">{muted ? '🔇' : '🔊'}</span></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 pb-28 pt-3">
        {/* Clean Primary Pixel HUD Row */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {focusedRoom ? (
              <button
                type="button"
                className="px-btn min-h-11 px-3 text-xs font-bold sm:text-sm"
                onClick={() => { sfx.tap(); setFocusedRoom(null) }}
              >
                ← ทั้งบ้าน (Esc)
              </button>
            ) : null}
            {focusedRoom && !moveMode && !showRoomTray ? (
              <button
                type="button"
                className="px-btn min-h-11 bg-sun! px-3 text-xs font-bold text-ink! sm:text-sm"
                onClick={() => { sfx.tap(); setShowRoomTray(true) }}
              >
                🛋 ช่องแต่งห้อง ({spotsInZone(focusedRoom).length})
              </button>
            ) : null}
            <button
              type="button"
              data-active={moveMode ? 'true' : 'false'}
              aria-pressed={moveMode}
              onClick={() => { sfx.tap(); setMoveMode(m => !m) }}
              className="px-btn min-h-11 px-3 text-xs font-bold sm:text-sm"
            >
              {moveMode ? '✓ เสร็จสิ้นการย้าย' : '✋ ย้ายของ'}
            </button>
            {moveMode ? (
              <button
                type="button"
                onClick={() => {
                  sfx.tap()
                  setFixturesByHome(prev => ({ ...prev, [homeType]: defaultFixtures(homeType) }))
                }}
                className="px-btn min-h-11 px-2.5 text-xs font-semibold"
              >
                ↺ คืนตำแหน่ง
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2" data-time-controls="">
            <div className="px-group" role="group" aria-label="เวลาแสง">
              {([['day', '☀️ กลางวัน'], ['golden', '🌅 เย็น'], ['night', '🌙 กลางคืน']] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  data-active={mood === m ? 'true' : 'false'}
                  onClick={() => { sfx.tap(); setMood(m) }}
                  className="min-h-11 px-2.5 text-xs font-semibold"
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              data-lights-toggle=""
              data-active={lightsOn ? 'true' : 'false'}
              aria-pressed={lightsOn}
              onClick={() => { sfx.tap(); setLightsOn(on => !on) }}
              className="px-btn min-h-11 px-2.5 text-xs font-semibold"
            >
              {lightsOn ? '💡 เปิดไฟ' : '🕯 ปิดไฟ'}
            </button>
          </div>
        </div>

        {/* Compact Live Home Stats Strip */}
        <section className="px-box mb-2.5 p-2.5" data-home-stats="" aria-label="สถิติบ้านของคุณ">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 sm:hidden">
            <VibeBadge vibe={stats.vibe} />
            {stats.synergyBonus > 0 ? (
              <span
                title={stats.synergyReasons.join(' · ')}
                className="border border-[var(--px-ink)] bg-[#d4f3ea] px-1.5 py-0.5 text-[10px] font-bold text-[#145e4b]"
              >
                Harmony +{stats.synergyBonus}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <StatBars stats={stats.gauges} max={100} compact />
            </div>
            {stats.synergyBonus > 0 ? (
              <span
                title={stats.synergyReasons.join(' · ')}
                className="hidden shrink-0 border-2 border-[var(--px-ink)] bg-[#d4f3ea] px-2 py-1 text-[11px] font-bold text-[#145e4b] shadow-[2px_2px_0_var(--px-ink)] sm:inline-block"
              >
                🌿 +{stats.synergyBonus}
              </span>
            ) : null}
          </div>
        </section>

        {showQuests ? (
          <section className="px-box anim-rise mb-3 p-4" aria-label="ภารกิจขึ้นบ้านใหม่">
            <h2 className="font-display text-lg">ภารกิจขึ้นบ้านใหม่</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {qs.map(q => (
                <li key={q.id} className="flex items-center gap-2">
                  <span className={`flex size-5 items-center justify-center border border-[var(--px-ink)] text-xs ${q.done ? 'bg-mint text-white' : 'bg-black/10'}`} aria-hidden="true">{q.done ? '✓' : ''}</span>
                  <span className={q.done ? 'opacity-60 line-through' : ''}>{q.text}{q.need ? '' : ' (โบนัส)'}</span>
                  {q.progress && !q.done ? <span className="ml-auto opacity-65">{q.progress}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="relative">
          <Dollhouse
            homeType={homeType}
            mood={mood}
            palette={palette}
            theme={theme}
            itemColors={itemColors}
            lightsOn={lightsOn}
            focusedRoom={focusedRoom}
            onFocusRoom={handleFocusRoom}
            placed={placed}
            index={index}
            justPlaced={justPlaced}
            onSpotClick={goSpot}
            moveMode={moveMode}
            fixtures={fixturesByHome[homeType]}
            onFixturesChange={next => {
              sfx.tap()
              setFixturesByHome(prev => ({ ...prev, [homeType]: next }))
            }}
            playerPos={{ gx: me.gx, gy: me.gy, facing, walking, look }}
          />
        </div>
        <p className="mt-2 text-center text-sm font-medium" style={{ color: 'var(--px-muted)' }}>
          {moveMode
            ? 'โหมดย้ายของ: แตะเฟอร์นิเจอร์เพื่อยก แล้วแตะช่องสีเขียวเพื่อวาง (กด Esc เพื่อยกเลิก)'
            : focusedRoom
              ? `${zoneName(focusedRoom)} · เลือกช่องแต่งห้องด้านล่าง`
              : 'แตะห้องเพื่อซูมดูและเปิดช่องแต่งห้อง หรือกด ✋ ย้ายของ เพื่อจัดวางเฟอร์นิเจอร์เอง'}
        </p>

        {/* Compact Pixel-Art Bottom Drawer showing furniture slots for the focused zone */}
        {focusedRoom && !moveMode && showRoomTray ? (() => {
          const roomSpots = spotsInZone(focusedRoom)
          const catEmoji: Record<string, string> = {
            speaker: '🔊',
            lamp: '💡',
            plant: '🌿',
            vase: '🏺',
            scent: '🕯',
            clock: '🕰',
            lights: '✨',
            chair: '🪑',
            rug: '🧶',
            art: '🖼️',
          }
          return (
            <section
              className="px-box anim-rise mt-3 p-3"
              aria-label={`ช่องแต่ง${zoneName(focusedRoom)}`}
              data-room-tray={focusedRoom}
            >
              <div className="flex items-center justify-between gap-2 pb-2">
                <p className="font-display text-sm font-bold sm:text-base">
                  {zoneName(focusedRoom)} · ช่องตกแต่ง ({roomSpots.filter(s => placed[s.id]).length}/{roomSpots.length})
                </p>
                <button
                  type="button"
                  className="px-btn min-h-11 px-3 text-xs font-semibold"
                  onClick={() => { sfx.tap(); setShowRoomTray(false) }}
                >
                  ✕ ซ่อน
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {roomSpots.map(s => {
                  const item = placed[s.id] ? index[placed[s.id]] : undefined
                  const icon = catEmoji[s.cats[0]] ?? '✨'
                  const activeHex = itemColors[s.id] ?? ''
                  if (!item) {
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => goSpot(s.id)}
                        className="flex min-h-11 w-28 shrink-0 flex-col items-center gap-1 border-2 border-[var(--px-ink)] bg-white p-2 text-center text-ink shadow-[2px_2px_0_var(--px-ink)] transition hover:-translate-y-0.5 hover:bg-sun/20"
                      >
                        <span className="flex size-12 items-center justify-center border border-dashed border-[var(--px-ink)]/40 bg-[#f6f3ee] text-xl" aria-hidden="true">
                          {icon}
                        </span>
                        <span className="line-clamp-1 w-full text-[11px] font-semibold leading-tight">{s.name}</span>
                        <span className="text-[10px] font-medium text-[#5e4453]">แตะเลือกของ</span>
                      </button>
                    )
                  }
                  return (
                    <div
                      key={s.id}
                      className="flex w-32 shrink-0 flex-col items-center gap-1.5 border-2 border-[var(--px-ink)] bg-white p-2 text-center text-ink shadow-[2px_2px_0_var(--px-ink)]"
                    >
                      <button
                        type="button"
                        onClick={() => goSpot(s.id)}
                        className="flex w-full flex-col items-center gap-1 transition hover:opacity-85"
                      >
                        <div className="size-12 shrink-0 p-0.5">
                          <ProductArt p={item} />
                        </div>
                        <span className="line-clamp-1 w-full text-[11px] font-semibold leading-tight">{item.name}</span>
                        <span className="text-[10px] font-bold text-coral">{baht(item.thb)}</span>
                      </button>
                      <div className="flex flex-wrap justify-center gap-1" role="group" aria-label={`เปลี่ยนสี${item.name}`}>
                        {ITEM_COLOR_SWATCHES.map(sw => {
                          const selected = activeHex === sw.hex
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              title={sw.label}
                              aria-label={`สี${sw.label}`}
                              aria-pressed={selected}
                              onClick={e => {
                                e.stopPropagation()
                                sfx.tap()
                                setItemColors(prev => {
                                  if (!sw.hex) {
                                    if (!(s.id in prev)) return prev
                                    const copy = { ...prev }
                                    delete copy[s.id]
                                    return copy
                                  }
                                  return { ...prev, [s.id]: sw.hex }
                                })
                              }}
                              className={`size-5 border border-[var(--px-ink)] transition-transform ${
                                selected ? 'scale-110 ring-2 ring-[#ffc845]' : 'hover:scale-110'
                              }`}
                              style={{ background: sw.hex || item.tone || '#299ead' }}
                            />
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })() : null}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[var(--px-ink)] bg-plum-dark px-3 py-3 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <p className="text-sm text-white/85">
            {ready
              ? `ครบแล้ว! ของในบ้าน ${score.count} ชิ้น · ลำโพง ${score.speakers} รุ่น`
              : `ของในบ้าน ${score.count}/${MIN_ITEMS} · ลำโพง ${score.speakers}/${MIN_SPEAKERS}`}
          </p>
          <Button onClick={() => { sfx.star(); setPhase('party') }} disabled={!ready}>แต่งเสร็จแล้ว</Button>
        </div>
      </footer>

      {toast ? <p className="anim-rise fixed inset-x-0 bottom-24 z-40 mx-auto w-fit max-w-[90%] border-2 border-[var(--px-ink)] bg-sun px-5 py-3 text-center font-semibold text-ink shadow-[3px_3px_0_#1f121d]" role="status">{toast}</p> : null}
      {rec && index[rec.item] ? <RecCard p={index[rec.item]} onAnswer={answerRec} /> : null}
      {spot ? (
        <Shop
          spot={spot}
          spotZone={spotZone ?? spot.room}
          roomLabel={zoneName(spotZone ?? spot.room)}
          tabs={shops[spot.id]}
          placed={placed[spot.id] ?? null}
          allPlaced={placed}
          index={index}
          total={total}
          since={since}
          homeType={homeType}
          mood={mood}
          palette={palette}
          theme={theme}
          lightsOn={lightsOn}
          itemColors={itemColors}
          wished={wished}
          onToggleWish={toggleWish}
          compareIds={compareIds}
          onToggleCompare={toggleCompare}
          onRemoveCompare={removeCompare}
          onClearCompare={clearCompare}
          onClose={closeShop}
        />
      ) : null}
    </div>
  )
}

/** One recommendation card: the product and two answers. The words are the same for history-based and random picks. */
function RecCard({ p, onAnswer }: { p: Product; onAnswer: (a: 'yes' | 'no') => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="rec-title" data-rec={p.id}>
      <div className="px-box anim-rise w-full max-w-sm p-5 text-ink" data-mood="day">
        <p className="text-xs font-bold uppercase tracking-wide text-coral">สินค้าที่คุณอาจสนใจ</p>
        <h2 id="rec-title" className="mt-1 font-display text-xl">คุณสนใจสินค้านี้ไหม</h2>
        <div className="mt-3 flex gap-3">
          <div className="size-28 shrink-0 overflow-hidden border-2 border-[var(--px-ink)] bg-white p-1 shadow-[2px_2px_0_#1f121d]"><ProductArt p={p} /></div>
          <div className="min-w-0">
            <p className="font-semibold leading-snug">{p.name}</p>
            <p className="text-sm text-ink/70">{p.brand}</p>
            <p className="mt-1 font-display text-lg text-coral">{baht(p.thb)}</p>
            <p className="mt-1 line-clamp-2 text-xs text-ink/70">{p.specs.join(' · ')}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink/80">{p.blurb}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={() => onAnswer('no')}>ไม่สนใจ</Button>
          <Button onClick={() => onAnswer('yes')}>สนใจ</Button>
        </div>
      </div>
    </div>
  )
}
