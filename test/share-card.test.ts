import { describe, expect, it, vi } from 'vitest'
import { loadImageCorsSafe } from '../src/lib/shareCard'

describe('shareCard CORS safety', () => {
  it('returns null instead of throwing when an external image fails to load or blocks CORS', async () => {
    const orig = globalThis.Image
    class BrokenImage {
      crossOrigin = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_v: string) {
        queueMicrotask(() => this.onerror?.())
      }
    }
    vi.stubGlobal('Image', BrokenImage)
    try {
      const img = await loadImageCorsSafe('https://upload.wikimedia.org/blocked-example.jpg')
      expect(img).toBeNull()
    } finally {
      vi.stubGlobal('Image', orig)
    }
  })

  it('sets crossOrigin="anonymous" and resolves image on load', async () => {
    const orig = globalThis.Image
    let seenCors = ''
    class OkImage {
      set crossOrigin(v: string) {
        seenCors = v
      }
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_v: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', OkImage)
    try {
      const img = await loadImageCorsSafe('https://upload.wikimedia.org/ok-example.jpg')
      expect(seenCors).toBe('anonymous')
      expect(img).not.toBeNull()
    } finally {
      vi.stubGlobal('Image', orig)
    }
  })

  it('times out and resolves null if an external image hangs indefinitely', async () => {
    vi.useFakeTimers()
    const orig = globalThis.Image
    class HangingImage {
      crossOrigin = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_v: string) {
        // intentionally never fires onload or onerror
      }
    }
    vi.stubGlobal('Image', HangingImage)
    try {
      const p = loadImageCorsSafe('https://upload.wikimedia.org/hang.jpg', 500)
      vi.advanceTimersByTime(600)
      await expect(p).resolves.toBeNull()
    } finally {
      vi.stubGlobal('Image', orig)
      vi.useRealTimers()
    }
  })
})
