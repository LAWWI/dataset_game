// Demo mode (build with VITE_DEMO=1): nothing is sent to Supabase.
// Answers stay in this browser only, so the flow and the admin page can be tried safely.
export const DEMO = import.meta.env.VITE_DEMO === '1'
const KEY = 'verdict_mbti_demo_rows'

export function demoRows(): Record<string, unknown>[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return mem }
}
let mem: Record<string, unknown>[] = []
export function demoSave(row: Record<string, unknown>) {
  const full = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...row }
  mem = [full, ...mem]
  try { localStorage.setItem(KEY, JSON.stringify([full, ...demoRows()])) } catch { /* memory only */ }
}
export function demoClear() {
  mem = []
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
}
