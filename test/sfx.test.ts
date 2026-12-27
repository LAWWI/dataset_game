import { beforeEach, describe, expect, it } from 'vitest'
import { isMuted, setMuted, speakerChord } from '../src/game/sfx'

describe('speakerChord', () => {
  beforeEach(() => {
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
