import type { SupabaseClient } from '@supabase/supabase-js'
import { DEMO } from './demo'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
const rawKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim()

// A value only counts when it is real. Vercel writes "[SENSITIVE]" in place of a variable marked Sensitive,
// and createClient throws on a URL that isn't http(s), which used to leave a blank white page.
const url = rawUrl && /^https?:\/\/\S+$/.test(rawUrl) ? rawUrl : undefined
const key = rawKey && !rawKey.includes('[') ? rawKey : undefined

/** Why the database can't be used, or null when it can. Shown on the consent screen instead of crashing. */
export const supabaseProblem: string | null = DEMO
  ? null
  : !rawUrl || !rawKey
    ? 'missing'
    : !url || !key
      ? 'invalid'
      : null

export const supabaseReady = !DEMO && supabaseProblem === null

// The client library loads only when it is first needed (the count on the first screen, or sending), so the
// game itself starts faster.
let client: Promise<SupabaseClient> | null = null
export const getSupabase = (): Promise<SupabaseClient> =>
  (client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url ?? 'http://localhost', key ?? 'missing', {
    auth: { persistSession: false, autoRefreshToken: false },
  })))

// The game's own database (app 3.x). The quiz rows (app 1.x–2.x) stay in the old project's mbti_dataset_responses.
export const TABLE = 'game_dataset_responses'
export const RPC = { export: 'game_dataset_export', count: 'game_dataset_count' } as const
