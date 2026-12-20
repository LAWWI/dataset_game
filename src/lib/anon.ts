const KEY = 'verdict_mbti_respondent_id'

/** A random id kept only in this browser, so repeat visits can be told apart without knowing who anyone is. */
export function respondentId(): string {
  try {
    const found = localStorage.getItem(KEY)
    if (found) return found
    const id = crypto.randomUUID()
    localStorage.setItem(KEY, id)
    return id
  } catch {
    return crypto.randomUUID()
  }
}

export function deviceKind(): 'mobile' | 'tablet' | 'desktop' {
  const w = window.innerWidth
  if (w < 640) return 'mobile'
  if (w < 1024) return 'tablet'
  return 'desktop'
}
