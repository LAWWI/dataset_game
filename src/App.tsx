import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Consent } from './components/Consent'
import { Profile } from './components/Profile'
import { Game } from './components/Game'
import { Result } from './components/Result'
import { scoreQuiz, type QuizAnswer } from './lib/mbti'
import { CATALOG_VERSION } from './data/products'
import { BUDGET_THB, GAME_CATALOG, buildShops, productIndex } from './game/catalog'
import { assessGame, buildGameLabels, fitLabels, fitPicks, mainSpeaker, spent, toPicks, type GameState } from './game/record'
import { getSupabase, supabaseReady, TABLE } from './lib/supabase'
import { respondentId, deviceKind } from './lib/anon'
import { APP_VERSION, CONSENT_VERSION } from './config'
import { DEMO, demoSave } from './lib/demo'

// the admin page (exports, charts) loads only when #admin is opened, so players download less
const Admin = lazy(() => import('./components/Admin').then(m => ({ default: m.Admin })))

type Stage = 'consent' | 'profile' | 'game' | 'result'

export default function App() {
  const [isAdmin, setIsAdmin] = useState(location.hash === '#admin')
  const [stage, setStage] = useState<Stage>('consent')
  const [quiz, setQuiz] = useState<QuizAnswer[]>([])
  const [game, setGame] = useState<GameState | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const consentAt = useRef<string>('')
  const startedAt = useRef(0)
  const [rid] = useState(respondentId)
  const [shops, setShops] = useState(buildShops)
  const index = useMemo(() => productIndex(shops), [shops])

  useEffect(() => {
    const on = () => setIsAdmin(location.hash === '#admin')
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [stage])

  if (isAdmin) return <Suspense fallback={<p className="p-6 text-ink/70" role="status">กำลังโหลดหน้าผู้ดูแล…</p>}><Admin /></Suspense>

  const submit = async (state: GameState, age: string | null) => {
    setSaving(true); setError(null)
    const { type, scores } = scoreQuiz(quiz)
    const labels = fitLabels(buildGameLabels(state, index))
    const fav = mainSpeaker(state, labels)
    const duration_sec = Math.round((performance.now() - startedAt.current) / 1000)
    const row = {
      respondent_id: rid,
      consent_version: CONSENT_VERSION,
      consent_at: consentAt.current,
      mbti_type: type,
      axis_scores: scores,
      quiz_answers: quiz,
      product_picks: fitPicks(toPicks(state.visits, index)),
      placed: state.placed,
      speaker_labels: labels,
      speaker_type: fav?.type ?? null,
      speaker_style: fav?.style ?? null,
      speaker_sound: fav?.sound ?? null,
      speaker_price: fav?.price ?? null,
      speaker_feature: fav?.feature ?? null,
      speaker_use: fav?.use ?? null,
      catalog_version: `${CATALOG_VERSION}+${GAME_CATALOG}`,
      budget_thb: BUDGET_THB,
      spent_thb: spent(state.placed, index),
      shop_visits: state.visits.length,
      speakers_viewed: labels.filter(l => l.viewed).length,
      speakers_bought: labels.filter(l => l.label === 'Yes').length,
      age_range: age,
      device: deviceKind(),
      duration_sec,
      ...assessGame(state, duration_sec, quiz),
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
  if (stage === 'profile') return <Profile onDone={a => { setQuiz(a); setStage('game') }} />
  if (stage === 'game' || !game) return <Game shops={shops} saving={saving} error={error} onDone={submit} />
  const { type, scores } = scoreQuiz(quiz)
  return <Result type={type} scores={scores} state={game} index={index} respondent={rid}
    onRestart={() => { setShops(buildShops()); setGame(null); setQuiz([]); setStage('consent') }} />
}
