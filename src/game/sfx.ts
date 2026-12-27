import type { SpeakerKind } from './products'

// Tiny sound effects made with the Web Audio API (no sound files). Silent where audio isn't available.
type Ctx = AudioContext
let ctx: Ctx | null = null
let muted = false

export const setMuted = (m: boolean) => { muted = m }
export const isMuted = () => muted

function audio(): Ctx | null {
  if (muted) return null
  const A = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
    ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!A) return null
  try { ctx ??= new A() } catch { return null }
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.08) {
  const c = audio()
  if (!c) return
  const o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(gain, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.02)
}

/** Gentle speaker preview chord triggered ONLY from user clicks; safely no-ops when muted or unsupported. */
export function speakerChord(kind: SpeakerKind | 'pa') {
  if (muted || !audio()) return
  if (kind === 'portable') {
    ;[523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.04, 0.24, 'triangle', 0.04))
  } else if (kind === 'desktop') {
    ;[293.66, 369.99, 440].forEach((f, i) => tone(f, i * 0.03, 0.34, 'sine', 0.045))
  } else if (kind === 'theater') {
    ;[196, 246.94, 293.66, 392].forEach((f, i) => tone(f, i * 0.025, 0.42, 'sine', 0.035))
  } else {
    ;[110, 164.81, 220].forEach((f, i) => tone(f, i * 0.03, 0.38, 'triangle', 0.05))
  }
}

export const sfx = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.05),
  open: () => { tone(520, 0, 0.08, 'triangle'); tone(780, 0.07, 0.1, 'triangle') },
  buy: () => { tone(880, 0, 0.09, 'square', 0.05); tone(1320, 0.08, 0.16, 'square', 0.05) },
  remove: () => tone(330, 0, 0.12, 'sawtooth', 0.04),
  door: () => { tone(392, 0, 0.08); tone(523, 0.08, 0.1) },
  star: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.06)),
}
