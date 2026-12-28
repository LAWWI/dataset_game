import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isBgmPlaying, isMuted, setBgmMood, setMuted, speakerChord, startBgm, stopBgm } from '../src/game/sfx'

function makeFakeAudioContext() {
  const started: { type: string; freq: number }[] = []
  const makeParam = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  })
  class FakeAudioContext {
    currentTime = 0
    destination = {}
    resume = vi.fn(async () => {})
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: makeParam(),
        connect: () => ({ connect: () => {} }),
        start: () => { started.push({ type: osc.type, freq: osc.frequency.value }) },
        stop: vi.fn(),
      }
      return osc
    }
    createGain() {
      return {
        gain: makeParam(),
        connect: () => ({}),
      }
    }
  }
  return { FakeAudioContext, started }
}

describe('speakerChord', () => {
  beforeEach(() => {
    stopBgm()
    setMuted(false)
  })

  it('safely no-ops when AudioContext is missing in jsdom', () => {
    expect(() => speakerChord('portable')).not.toThrow()
    expect(() => speakerChord('desktop')).not.toThrow()
    expect(() => speakerChord('theater')).not.toThrow()
    expect(() => speakerChord('pa')).not.toThrow()
  })

  it('respects muted state without throwing', () => {
    setMuted(true)
    expect(isMuted()).toBe(true)
    expect(() => speakerChord('portable')).not.toThrow()
    expect(() => speakerChord('theater')).not.toThrow()
  })
})

describe('cozy procedural BGM', () => {
  afterEach(() => {
    stopBgm()
    setMuted(false)
    vi.useRealTimers()
    delete (globalThis as { AudioContext?: unknown }).AudioContext
  })

  it('safely no-ops when AudioContext is missing in jsdom', () => {
    expect(() => startBgm('day')).not.toThrow()
    expect(() => setBgmMood('night')).not.toThrow()
    expect(() => stopBgm()).not.toThrow()
    expect(isBgmPlaying()).toBe(false)
  })

  it('schedules soft notes, prevents duplicate loops, adapts mood, and pauses/resumes on mute', () => {
    vi.useFakeTimers()
    const { FakeAudioContext, started } = makeFakeAudioContext()
    ;(globalThis as { AudioContext?: unknown }).AudioContext = FakeAudioContext

    startBgm('day')
    expect(isBgmPlaying()).toBe(true)
    const afterStart = started.length
    expect(afterStart).toBeGreaterThan(0)

    // Calling startBgm again should not stack a second timer
    startBgm('day')
    vi.advanceTimersByTime(1000)
    const afterOneTick = started.length
    expect(afterOneTick).toBeGreaterThan(afterStart)

    // Mute stops playback; unmute resumes automatically
    setMuted(true)
    expect(isBgmPlaying()).toBe(false)
    const mutedCount = started.length
    vi.advanceTimersByTime(3000)
    expect(started.length).toBe(mutedCount)

    setMuted(false)
    expect(isBgmPlaying()).toBe(true)

    // Switching mood changes active progression without stacking timers
    setBgmMood('night')
    expect(isBgmPlaying()).toBe(true)
    vi.advanceTimersByTime(1200)
    expect(started.length).toBeGreaterThan(mutedCount)

    // Stopping halts playback completely even when unmuted
    stopBgm()
    expect(isBgmPlaying()).toBe(false)
    const stoppedCount = started.length
    vi.advanceTimersByTime(3000)
    expect(started.length).toBe(stoppedCount)
  })
})
