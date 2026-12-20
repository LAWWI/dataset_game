import { useEffect, useRef, useState } from 'react'
import { Consent } from './components/Consent'
import { Journey } from './components/Journey'
import type { Pick } from './components/Products'
import { Result } from './components/Result'
import { Admin } from './components/Admin'
import { scoreQuiz, type QuizAnswer } from './lib/mbti'
import { buildRounds, CATALOG_VERSION, SPEAKER_BY_ID, type Round } from './data/products'
import { buildLabels } from './lib/labels'
import { assessQuality } from './lib/quality'
import { supabase, supabaseReady, TABLE } from './lib/supabase'
import { respondentId, deviceKind } from './lib/anon'
import { APP_VERSION, CONSENT_VERSION } from './config'
import { DEMO, demoSave } from './lib/demo'

type Stage = 'consent' | 'journey' | 'result'

export default function App() {
  const [isAdmin, setIsAdmin] = useState(location.hash === '#admin')
  const [stage, setStage] = useState<Stage>('consent')
  const [quiz, setQuiz] = useState<QuizAnswer[]>([])
  const [picks, setPicks] = useState<Pick[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const consentAt = useRef<string>('')
  const startedAt = useRef(0)
  const [rid] = useState(respondentId)
  const [rounds, setRounds] = useState(buildRounds)
  // the steps as this person saw them (linked steps change with earlier picks); labels and the result use these
  const [shown, setShown] = useState<Round[]>([])

  useEffect(() => {
    const on = () => setIsAdmin(location.hash === '#admin')
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [stage])

  if (isAdmin) return <Admin />

  const { type, scores } = scoreQuiz(quiz)

  const submit = async (answers: QuizAnswer[], p: Pick[], age: string | null, seen: Round[]) => {
    setSaving(true); setError(null)
    const { type, scores } = scoreQuiz(answers)
    // speaker_* columns: the speaker the person chose for their living room (speaker-only step), or else the first
    // speaker they picked anywhere (null when they never picked one; the Like / Not Like labels still record every speaker they saw)
    const own = p.find(x => x.round === 'home_speaker' && x.picked_is_speaker) ?? p.find(x => x.picked_is_speaker)
    const fav = own ? SPEAKER_BY_ID[own.picked] : undefined
    const mixed = p.filter(x => x.kind === 'mixed')
    const duration_sec = Math.round((performance.now() - startedAt.current) / 1000)
    const row = {
      respondent_id: rid,
      consent_version: CONSENT_VERSION,
      consent_at: consentAt.current,
      mbti_type: type,
      axis_scores: scores,
      quiz_answers: answers,
      product_picks: p,
      speaker_type: fav?.type ?? null,
      speaker_style: fav?.style ?? null,
      speaker_sound: fav?.sound ?? null,
      speaker_price: fav?.price ?? null,
      speaker_feature: fav?.feature ?? null,
      speaker_use: fav?.use ?? null,
      speaker_labels: buildLabels(seen, p),
      catalog_version: CATALOG_VERSION,
      speaker_in_mixed: mixed.filter(x => x.picked_is_speaker).length,
      mixed_rounds: mixed.length,
      age_range: age,
      device: deviceKind(),
      duration_sec,
      ...assessQuality(seen, p, duration_sec, answers),
      app_version: APP_VERSION,
    }
    if (DEMO) demoSave(row)
    else if (supabaseReady) {
      const { error } = await supabase.from(TABLE).insert(row)
      if (error) {
        setSaving(false)
        setError('บันทึกคำตอบไม่สำเร็จ ลองกดอีกครั้งได้เลย (ตรวจสอบอินเทอร์เน็ตด้วยนะ)')
        console.error(error)
        return
      }
    }
    setSaving(false)
    setQuiz(answers)
    setPicks(p)
    setShown(seen)
    setStage('result')
  }

  if (stage === 'consent') return <Consent onStart={() => {
    consentAt.current = new Date().toISOString()
    startedAt.current = performance.now()
    setStage('journey')
  }} />
  if (stage === 'journey') return <Journey rounds={rounds} saving={saving} error={error} onDone={submit} />
  return <Result rounds={shown} type={type} scores={scores} picks={picks} respondent={rid} onRestart={() => { setRounds(buildRounds()); setShown([]); setQuiz([]); setPicks([]); setStage('consent') }} />
}
