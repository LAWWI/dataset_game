import { Component, type ReactNode } from 'react'

/** If anything in the page crashes, show a calm message with a way back instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) { console.error(error) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center" role="alert">
        <h1 className="font-display text-2xl">ขอโทษด้วย หน้านี้มีปัญหา</h1>
        <p className="mt-2 text-ink/75">คำตอบยังไม่ถูกส่ง ลองโหลดหน้าใหม่แล้วเล่นอีกครั้งได้เลย</p>
        <button className="mt-6 min-h-12 rounded-full bg-coral px-6 font-semibold text-white" onClick={() => location.reload()}>โหลดหน้าใหม่</button>
      </main>
    )
  }
}
