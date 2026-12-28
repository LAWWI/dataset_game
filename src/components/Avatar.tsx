import { useEffect, useMemo, useRef } from 'react'
import type { Mood } from '../game/pixel/core'
import { buildPlayerSprite } from '../game/pixel/sprites'

/** Player character rendered with the same 1:1 Style B pixel sprite used inside the dollhouse. */
export function AvatarFigure({
  shirt,
  hair,
  facing = 1,
  mood = 'day',
}: {
  shirt: string
  hair: string
  facing?: 1 | -1
  mood?: Mood
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const spr = useMemo(() => buildPlayerSprite(shirt, hair, mood), [shirt, hair, mood])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext?.('2d')
    if (!ctx) return
    if (cv.width !== spr.w || cv.height !== spr.h) {
      cv.width = spr.w
      cv.height = spr.h
    }
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, spr.w, spr.h)
    if (typeof ImageData !== 'undefined') {
      const img = ctx.createImageData(spr.w, spr.h)
      const data = img.data
      for (let i = 0; i < spr.buf.length; i++) {
        const hex = spr.buf[i]
        if (!hex) continue
        const n = parseInt(hex.slice(1), 16)
        const o = i * 4
        data[o] = (n >> 16) & 255
        data[o + 1] = (n >> 8) & 255
        data[o + 2] = n & 255
        data[o + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      return
    }
    for (let y = 0; y < spr.h; y++) {
      for (let x = 0; x < spr.w; x++) {
        const hex = spr.buf[y * spr.w + x]
        if (hex) {
          ctx.fillStyle = hex
          ctx.fillRect(x, y, 1, 1)
        }
      }
    }
  }, [spr])

  return (
    <canvas
      ref={ref}
      width={spr.w}
      height={spr.h}
      data-avatar-sprite=""
      className="px-canvas block h-full w-full object-contain"
      style={{ transform: facing === -1 ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    />
  )
}
