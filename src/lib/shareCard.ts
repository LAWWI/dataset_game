import type { Product } from '../game/catalog'
import type { computeHomeMbti } from '../game/home-mbti'

type HomeMbti = ReturnType<typeof computeHomeMbti>
import type { Pole } from '../game/mbti'
import type { Mood, PaletteName, ThemeStyle } from '../game/pixel/core'
import { HOUSE_PLANS, WORLD_H, WORLD_W, tileToScreen, type HomeType } from '../game/pixel/plans'
import { getPalette, roomPal } from '../game/pixel/palettes'

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

const AXIS_ROWS: [Pole, Pole, string, string][] = [
  ['E', 'I', 'E สายสังคม', 'I สายส่วนตัว'],
  ['S', 'N', 'S ใช้งานจริง', 'N บรรยากาศ'],
  ['T', 'F', 'T เหตุผล', 'F ความรู้สึก'],
  ['J', 'P', 'J มีแบบแผน', 'P ยืดหยุ่น'],
]

function kindLetter(kind?: Product['kind']): string {
  if (kind === 'desktop') return 'B'
  if (kind === 'theater') return 'C'
  return 'A'
}

/** Loads an external image with CORS enabled and timeout; resolves null on error so export never hangs or throws. */
export function loadImageCorsSafe(url: string, timeoutMs = 5000): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined' || !url) return Promise.resolve(null)
  return new Promise(resolve => {
    let settled = false
    const done = (val: HTMLImageElement | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(val)
    }
    const timer = setTimeout(() => done(null), timeoutMs)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => done(img)
    img.onerror = () => done(null)
    img.src = url
  })
}

export async function renderShareCard(opts: {
  homeType: HomeType
  mood: Mood
  palette: PaletteName
  theme?: ThemeStyle
  mbti: HomeMbti
  placed: Record<string, string>
  index: Record<string, Product>
  totalSpent: number
  sourceCanvases?: HTMLCanvasElement[]
}, allowPhotos = true): Promise<string> {
  const W = 1080
  const H = 1350
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')

  const rp = roomPal(opts.mood, opts.theme ?? 'japandi', opts.palette)
  const pal = getPalette(opts.palette, opts.mood)
  const isNight = opts.mood === 'night'
  const bg = isNight ? '#1e1629' : opts.mood === 'golden' ? '#f5dbc2' : '#fff5e6'
  const panel = isNight ? '#2b203a' : '#fffaf0'
  const ink = '#1f121d'
  const textCol = isNight ? '#fff2e0' : '#1f121d'
  const mutedCol = isNight ? '#cab8d8' : '#5e4453'

  // Background & crisp pixel border
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = panel
  ctx.fillRect(40, 40, W - 80, H - 80)
  ctx.strokeStyle = ink
  ctx.lineWidth = 8
  ctx.strokeRect(40, 40, W - 80, H - 80)

  // Header band
  ctx.fillStyle = '#2c1757'
  ctx.fillRect(44, 44, W - 88, 132)
  ctx.fillStyle = '#ffc845'
  ctx.font = 'bold 34px "Prompt", "IBM Plex Sans Thai", sans-serif'
  ctx.fillText('VERDICT MALL · แต่งบ้านในฝัน', 86, 108)
  ctx.fillStyle = '#ffffff'
  ctx.font = '24px "IBM Plex Sans Thai", sans-serif'
  ctx.fillText(opts.homeType === 'apartment' ? 'แบบบ้าน: อพาร์ตเมนต์' : 'แบบบ้าน: บ้านเดี่ยว', 86, 148)

  // MBTI block
  ctx.fillStyle = '#ff6b4a'
  ctx.font = 'bold 26px "IBM Plex Sans Thai", sans-serif'
  ctx.fillText('บุคลิกการแต่งบ้านของคุณ', 86, 232)

  ctx.fillStyle = isNight ? '#ffc845' : '#4b2a8a'
  ctx.font = 'bold 96px "Prompt", sans-serif'
  ctx.fillText(opts.mbti.type, 86, 326)

  ctx.fillStyle = textCol
  ctx.font = 'bold 36px "Prompt", "IBM Plex Sans Thai", sans-serif'
  ctx.fillText(opts.mbti.persona.title, 360, 294)
  ctx.fillStyle = mutedCol
  ctx.font = '24px "IBM Plex Sans Thai", sans-serif'
  ctx.fillText(opts.mbti.persona.summary.slice(0, 44), 360, 332)

  // 4 Axis bars
  AXIS_ROWS.forEach(([a, b, la, lb], i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const bx = 86 + col * 468
    const by = 368 + row * 72
    const bw = 440
    const pct = opts.mbti.scores[a]
    ctx.fillStyle = textCol
    ctx.font = 'bold 20px "IBM Plex Sans Thai", sans-serif'
    ctx.fillText(`${la} ${pct}%`, bx, by)
    const rightTxt = `${lb} ${opts.mbti.scores[b]}%`
    ctx.textAlign = 'right'
    ctx.fillText(rightTxt, bx + bw, by)
    ctx.textAlign = 'left'

    ctx.fillStyle = '#ff6b4a'
    ctx.fillRect(bx, by + 12, bw, 22)
    ctx.fillStyle = '#2fbf9b'
    ctx.fillRect(bx, by + 12, Math.round((bw * pct) / 100), 22)
    ctx.strokeStyle = ink
    ctx.lineWidth = 3
    ctx.strokeRect(bx, by + 12, bw, 22)
  })

  // Whole-house snapshot frame (exact 960×560 1:1 centered inside 1080px card!)
  const hx = 60
  const hy = 516
  const hw = 960
  const hh = 560
  ctx.fillStyle = isNight ? '#1c122e' : opts.mood === 'golden' ? '#e8b38c' : '#edd9be'
  ctx.fillRect(hx, hy, hw, hh)

  if (opts.sourceCanvases?.length) {
    for (const src of opts.sourceCanvases) {
      try {
        const isBg = src.dataset?.bgCanvas !== undefined
        ctx.imageSmoothingEnabled = isBg
        if ('filter' in ctx) ctx.filter = isBg ? 'blur(2.5px)' : 'none'
        ctx.drawImage(src, hx, hy, hw, hh)
      } catch {
        // ignore tainted/unavailable source canvas
      }
    }
    if ('filter' in ctx) ctx.filter = 'none'
  } else {
    // Crisp fallback isometric floor silhouette
    const plan = HOUSE_PLANS[opts.homeType]
    const sx = (hw - 40) / WORLD_W
    const sy = (hh - 40) / WORLD_H
    const s = Math.min(sx, sy)
    const ox = hx + (hw - WORLD_W * s) / 2
    const oy = hy + (hh - WORLD_H * s) / 2
    const drawPoly = (poly: [number, number][], fill: string) => {
      ctx.beginPath()
      poly.forEach(([gx, gy], idx) => {
        const [px, py] = tileToScreen(plan, gx, gy, 0)
        if (idx === 0) ctx.moveTo(ox + px * s, oy + py * s)
        else ctx.lineTo(ox + px * s, oy + py * s)
      })
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 3
      ctx.stroke()
    }
    drawPoly(plan.rooms.living.poly, rp.floorL[0])
    drawPoly(plan.rooms.bedroom.poly, rp.floorB[0])
    drawPoly(plan.rooms.outdoor.poly, pal.accT[0])
  }

  ctx.strokeStyle = ink
  ctx.lineWidth = 6
  ctx.strokeRect(hx, hy, hw, hh)

  // Speakers strip (CORS-safe photo or Type A/B/C badge fallback)
  const allSpeakers = Object.values(opts.placed)
    .map(id => opts.index[id])
    .filter((p): p is Product => Boolean(p?.isSpeaker))
  const speakers = allSpeakers.slice(0, 4)

  ctx.fillStyle = textCol
  ctx.font = 'bold 26px "Prompt", "IBM Plex Sans Thai", sans-serif'
  ctx.fillText(`ลำโพงในบ้าน (${allSpeakers.length} รุ่น) · ยอดรวม ${baht(opts.totalSpent)}`, 86, 1110)

  const paintSpeakers = async (allowPhotos: boolean) => {
    for (let i = 0; i < speakers.length; i++) {
      const p = speakers[i]
      const cx = 86 + i * 232
      const cy = 1126
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(cx, cy, 212, 134)
      ctx.strokeStyle = ink
      ctx.lineWidth = 4
      ctx.strokeRect(cx, cy, 212, 134)

      const loaded = allowPhotos && p.img ? await loadImageCorsSafe(p.img) : null
      if (loaded) {
        try {
          ctx.drawImage(loaded, cx + 14, cy + 12, 76, 76)
        } catch {
          ctx.fillStyle = '#24315e'
          ctx.fillRect(cx + 14, cy + 12, 76, 76)
          ctx.fillStyle = '#ffc845'
          ctx.font = 'bold 34px "Prompt", sans-serif'
          ctx.fillText(kindLetter(p.kind), cx + 40, cy + 62)
        }
      } else {
        ctx.fillStyle = '#24315e'
        ctx.fillRect(cx + 14, cy + 12, 76, 76)
        ctx.fillStyle = '#ffc845'
        ctx.font = 'bold 34px "Prompt", sans-serif'
        ctx.fillText(kindLetter(p.kind), cx + 40, cy + 62)
      }

      ctx.fillStyle = '#24315e'
      ctx.font = 'bold 16px "IBM Plex Sans Thai", sans-serif'
      ctx.fillText(p.brand.slice(0, 12), cx + 100, cy + 40)
      ctx.fillStyle = '#1f121d'
      ctx.font = 'bold 17px "IBM Plex Sans Thai", sans-serif'
      ctx.fillText(p.name.slice(0, 12), cx + 100, cy + 66)
      ctx.fillStyle = '#ff6b4a'
      ctx.font = 'bold 18px "IBM Plex Sans Thai", sans-serif'
      ctx.fillText(baht(p.thb), cx + 14, cy + 116)
    }
  }

  await paintSpeakers(allowPhotos)

  // Footer
  ctx.fillStyle = mutedCol
  ctx.font = '18px "IBM Plex Sans Thai", sans-serif'
  ctx.fillText('KMITL CE69-30 · Verdict Mall (เพื่อความสนุกในเกม ไม่ใช่แบบทดสอบ MBTI® ทางการ)', 86, 1292)

  try {
    return cv.toDataURL('image/png')
  } catch (err) {
    if (!allowPhotos) throw err
    // External image tainted this canvas; retry once on a fresh untainted canvas without external photos
    return renderShareCard(opts, false)
  }
}
