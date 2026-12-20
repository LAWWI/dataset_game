import { afterEach, describe, expect, it, vi } from 'vitest'

// A bad database setting must not crash the app (it used to leave a blank white page).
describe('Supabase settings', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('treats the "[SENSITIVE]" placeholder from Vercel as invalid instead of throwing', async () => {
    vi.stubEnv('VITE_DEMO', '0')
    vi.stubEnv('VITE_SUPABASE_URL', '[SENSITIVE]')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '[SENSITIVE]')
    vi.resetModules()
    const mod = await import('../src/lib/supabase')
    expect(mod.supabaseReady).toBe(false)
    expect(mod.supabaseProblem).toBe('invalid')
  })

  it('reports missing settings', async () => {
    vi.stubEnv('VITE_DEMO', '0')
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
    vi.resetModules()
    const mod = await import('../src/lib/supabase')
    expect(mod.supabaseReady).toBe(false)
    expect(mod.supabaseProblem).toBe('missing')
  })

  it('accepts a real https URL and key', async () => {
    vi.stubEnv('VITE_DEMO', '0')
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
    vi.resetModules()
    const mod = await import('../src/lib/supabase')
    expect(mod.supabaseReady).toBe(true)
    expect(mod.supabaseProblem).toBeNull()
  })
})
