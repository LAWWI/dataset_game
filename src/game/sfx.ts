import type { Mood } from './pixel/core'
import type { SpeakerKind } from './products'

// Tiny sound effects and cozy procedural background music made with the Web Audio API (no sound files).
// Silent where audio isn't available.
type Ctx = AudioContext
let ctx: Ctx | null = null
let muted = false

let bgmWanted = false
let bgmMood: Mood = 'day'
let bgmStep = 0
let bgmTimer: ReturnType<typeof setInterval> | null = null

interface BgmTrack {
  beatMs: number
  padGain: number
  melGain: number
  chords: readonly (readonly number[])[]
  melody: readonly (number | null)[]
}

const BGM_TRACKS: Record<Mood, BgmTrack> = {
  day: {
    beatMs: 780,
    padGain: 0.015,
    melGain: 0.022,
    // Cmaj7 → Am7 → Fmaj7 → G6
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ],
    melody: [523.25, 659.25, 587.33, null, 659.25, 523.25, 440.0, null, 523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 392.0, null],
  },
  golden: {
    beatMs: 860,
    padGain: 0.014,
    melGain: 0.019,
    // Fmaj7 → Em7 → Dm7 → Cmaj7
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 196.0, 246.94, 329.63],
    ],
    melody: [440.0, 523.25, 493.88, null, 392.0, 440.0, 493.88, null, 349.23, 440.0, 523.25, 440.0, 392.0, 329.63, null, null],
  },
  night: {
    beatMs: 980,
    padGain: 0.011,
    melGain: 0.015,
    // Am7 → Fmaj7 → Cmaj7 → Em7 (gentle lullaby)
    chords: [
      [110.0, 164.81, 196.0, 261.63],
      [130.81, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
      [123.47, 164.81, 196.0, 246.94],
    ],
    melody: [329.63, null, 392.0, 329.63, 261.63, null, 293.66, null, 329.63, null, 246.94, null, 261.63, 220.0, null, null],
  },
}

function clearBgmTimer() {
  if (bgmTimer !== null) {
    clearInterval(bgmTimer)
    bgmTimer = null
  }
}

function audio(): Ctx | null {
  if (muted) return null
  const A = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
    ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!A) return null
  try { ctx ??= new A() } catch { return null }
  ctx.resume?.().catch(() => {})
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

function softNote(freq: number, dur: number, type: OscillatorType, peak: number, attack: number) {
  const c = audio()
  if (!c) return
  const now = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(peak, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  o.connect(g).connect(c.destination)
  o.start(now)
  o.stop(now + dur + 0.03)
}

function tickBgm() {
  if (muted || !bgmWanted) return
  const track = BGM_TRACKS[bgmMood]
  const beatSec = track.beatMs / 1000
  const idx = bgmStep % track.melody.length
  if (idx % 4 === 0) {
    const chord = track.chords[Math.floor(idx / 4) % track.chords.length]
    chord.forEach(freq => softNote(freq, beatSec * 3.8, 'sine', track.padGain, 0.35))
  }
  const mel = track.melody[idx]
  if (mel !== null) softNote(mel, beatSec * 1.45, 'triangle', track.melGain, 0.04)
  bgmStep += 1
}

function ensureBgmLoop() {
  if (muted || !bgmWanted || bgmTimer !== null || !audio()) return
  const track = BGM_TRACKS[bgmMood]
  tickBgm()
  bgmTimer = setInterval(tickBgm, track.beatMs)
}

export const setMuted = (m: boolean) => {
  muted = m
  if (m) clearBgmTimer()
  else ensureBgmLoop()
}
export const isMuted = () => muted
export const isBgmPlaying = () => bgmTimer !== null

/** Starts the gentle Web Audio music loop (call from a user gesture so browsers allow playback). */
export function startBgm(mood: Mood = bgmMood) {
  bgmMood = mood
  bgmWanted = true
  ensureBgmLoop()
}

/** Switches chord progression and tempo gently when the time cycle changes. */
export function setBgmMood(mood: Mood) {
  if (bgmMood === mood) return
  bgmMood = mood
  if (bgmTimer !== null) {
    clearBgmTimer()
    ensureBgmLoop()
  }
}

/** Stops background music playback completely and clears its timer. */
export function stopBgm() {
  bgmWanted = false
  clearBgmTimer()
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
