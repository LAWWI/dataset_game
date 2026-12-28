import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Consent } from './components/Consent'
import { Game, type HomePrefs } from './components/Game'
import { Result } from './components/Result'
import { SpeakerUses } from './components/SpeakerUses'
import { Profile } from './components/Profile'
import { scoreQuiz, type QuizAnswer } from './game/mbti'
import type { TypeUses } from './game/uses'
import { GAME_CATALOG, buildShops, productIndex } from './game/catalog'
import { assessGame, buildGameLabels, fitLabels, fitPicks, mainSpeaker, spent, toPicks, type GameState } from './game/record'
import { homeStats } from './game/homeStats'
import { getSupabase, supabaseReady, TABLE } from './lib/supabase'
import { respondentId, deviceKind } from './lib/anon'
import { APP_VERSION, CONSENT_VERSION } from './config'
import { DEMO, demoSave } from './lib/demo'

// the admin page (exports, charts) loads only when #admin is opened, so players download less
const Admin = lazy(() => import('./components/Admin').then(m => ({ default: m.Admin })))
const LightingEditor = import.meta.env.DEV
  ? lazy(() => import('./components/LightingEditor').then(m => ({ default: m.LightingEditor })))
  : null
const SpriteEditor = import.meta.env.DEV
  ? lazy(() => import('./components/SpriteEditor').then(m => ({ default: m.SpriteEditor })))
  : null
const SpotEditor = import.meta.env.DEV
  ? lazy(() => import('./components/SpotEditor').then(m => ({ default: m.SpotEditor })))
  : null

type Stage = 'consent' | 'profile' | 'uses' | 'game' | 'result'

export default function App() {
  const [hash, setHash] = useState(location.hash)
  const isAdmin = hash === '#admin'
  const isLightingEditor = Boolean(LightingEditor && hash === '#lighting')
  const isSpriteEditor = Boolean(SpriteEditor && hash === '#sprites')
  const isSpotEditor = Boolean(SpotEditor && hash === '#spots')
  const [stage, setStage] = useState<Stage>('consent')
  const [game, setGame] = useState<GameState | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const consentAt = useRef<string>('')
  const startedAt = useRef(0)
  const [rid] = useState(respondentId)
  const [shops, setShops] = useState(buildShops)
  const [typeUses, setTypeUses] = useState<TypeUses>({})
  const [quiz, setQuiz] = useState<QuizAnswer[]>([])
  const [homePrefs, setHomePrefs] = useState<HomePrefs>({ homeType: 'house', mood: 'day', palette: 'teal', theme: 'japandi', itemColors: {}, lightsOn: true })
  const index = useMemo(() => productIndex(shops), [shops])

  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [stage])

  if (isAdmin) return <Suspense fallback={<p className="p-6 text-ink/70" role="status">กำลังโหลดหน้าผู้ดูแล…</p>}><Admin /></Suspense>
  if (isLightingEditor && LightingEditor) {
    return (
      <Suspense fallback={<p className="p-6 text-ink/70" role="status">Loading Lighting Editor…</p>}>
        <LightingEditor />
      </Suspense>
    )
  }
  if (isSpriteEditor && SpriteEditor) {
    return (
      <Suspense fallback={<p className="p-6 text-ink/70" role="status">Loading Sprite Editor…</p>}>
        <SpriteEditor />
      </Suspense>
    )
  }
  if (isSpotEditor && SpotEditor) {
    return (
      <Suspense fallback={<p className="p-6 text-ink/70" role="status">Loading Spot Editor…</p>}>
        <SpotEditor />
      </Suspense>
    )
  }

  const submit = async (state: GameState, age: string | null) => {
    setSaving(true); setError(null)
    const labels = fitLabels(buildGameLabels(state, index))
    const { type, scores } = scoreQuiz(quiz)
    const fav = mainSpeaker(state, labels)
    const duration_sec = Math.round((performance.now() - startedAt.current) / 1000)
    const row = {
      respondent_id: rid,
      consent_version: CONSENT_VERSION,
      consent_at: consentAt.current,
      // short personality profile (12 items, back in 3.6.0)
      mbti_type: type,
      axis_scores: scores,
      quiz_answers: quiz,
      product_picks: fitPicks(toPicks(state.visits, index)),
      placed: state.placed,
      speaker_labels: labels,
      // what the person would use speaker kinds A, B and C for, asked before the game
      type_uses: typeUses,
      // answers to the recommendation cards during the game
      rec_feedback: state.recs ?? [],
      speaker_type: fav?.type ?? null,
      speaker_style: fav?.style ?? null,
      speaker_sound: fav?.sound ?? null,
      speaker_price: fav?.price ?? null,
      speaker_feature: fav?.feature ?? null,
      speaker_use: fav?.use ?? null,
      catalog_version: GAME_CATALOG,
      // the home set up in the pixel-art game (3.13.0) and its score at the end, stored from 3.14.0
      home_setup: {
        home_type: homePrefs.homeType, theme: homePrefs.theme, palette: homePrefs.palette, mood: homePrefs.mood,
        lights_on: homePrefs.lightsOn ?? true, item_colors: homePrefs.itemColors,
      },
      home_stats: (({ totals, synergyBonus, vibe }) => ({ ...totals, synergy_bonus: synergyBonus, vibe: vibe.id }))(
        homeStats(state.placed, index, homePrefs.itemColors, homePrefs.homeType)),
      // no spending limit: spent_thb is the total of what is in the home
      spent_thb: spent(state.placed, index),
      shop_visits: state.visits.length,
      speakers_viewed: labels.filter(l => l.viewed).length,
      speakers_bought: labels.filter(l => l.label === 'Yes').length,
      age_range: age,
      device: deviceKind(),
      duration_sec,
      ...assessGame(state, duration_sec),
      app_version: APP_VERSION,
    }
    if (DEMO) demoSave(row)
    else if (supabaseReady) {
      const { error } = await (await getSupabase()).from(TABLE).insert(row)
      if (error) {
        setSaving(false)
        setError('บันทึกผลไม่สำเร็จ ลองกดอีกครั้งได้เลย (ตรวจสอบอินเทอร์เน็ตด้วยนะ)')
        console.error(error)
        return
      }
    }
    setSaving(false)
    setGame(state)
    setStage('result')
  }

  if (stage === 'consent') return <Consent onStart={() => {
    consentAt.current = new Date().toISOString()
    startedAt.current = performance.now()
    setStage('profile')
  }} />
  if (stage === 'profile') return <Profile onDone={a => { setQuiz(a); setStage('uses') }} />
  if (stage === 'uses') return <SpeakerUses onDone={a => { setTypeUses(a); setStage('game') }} />
  if (stage === 'game' || !game) return <Game shops={shops} saving={saving} error={error} onDone={submit} homePrefs={homePrefs} onHomePrefsChange={setHomePrefs} />
  return <Result state={game} index={index} respondent={rid} quiz={quiz} typeUses={typeUses} homePrefs={homePrefs}
    onRestart={() => { setShops(buildShops()); setTypeUses({}); setQuiz([]); setGame(null); setStage('consent') }} />
}
