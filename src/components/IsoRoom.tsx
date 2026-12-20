import type { RoomId } from '../game/catalog'
import { LAYOUT, iso, type Box } from '../game/layout'
import { shade } from '../game/avatars'

// Draws one area as a cosy isometric diorama: warm light from the window, textured walls and wooden floors,
// soft shadows under the furniture, and small details (cushions, books, curtains, plants). All drawn here; items
// the player buys and the player figure are HTML on top. The look is our own: soft colours, rounded light, no outlines
// heavier than a hairline.
type P = { x: number; y: number }
const pts = (...p: P[]) => p.map(q => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' ')
const edge = { stroke: '#1b1530', strokeOpacity: 0.35, strokeWidth: 0.25, strokeLinejoin: 'round' as const }
const WALL_H = 30
// screen angle of the u and v axes, for skewing patterns onto the walls
const SKEW = (Math.atan2(22, 46) * 180) / Math.PI

/** A box with a soft contact shadow, gently lit faces and a highlight on its top edge. */
function IsoBox({ b, id }: { b: Box; id: string }) {
  const { u, v, w, d, h } = b
  const top = b.top ?? shade(b.color, 0.15)
  return (
    <g data-furniture={b.label}>
      <polygon points={pts(iso(u + 0.015, v + 0.02), iso(u + w + 0.03, v + 0.02), iso(u + w + 0.03, v + d + 0.035), iso(u + 0.015, v + d + 0.035))}
        fill="#1b1530" opacity={0.22} filter={`url(#soft-${id})`} />
      <polygon points={pts(iso(u, v + d, 0), iso(u + w, v + d, 0), iso(u + w, v + d, h), iso(u, v + d, h))} fill={shade(b.color, -0.08)} {...edge} />
      <polygon points={pts(iso(u + w, v, 0), iso(u + w, v + d, 0), iso(u + w, v + d, h), iso(u + w, v, h))} fill={shade(b.color, -0.28)} {...edge} />
      <polygon points={pts(iso(u, v, h), iso(u + w, v, h), iso(u + w, v + d, h), iso(u, v + d, h))} fill={top} {...edge} />
      <polyline points={pts(iso(u, v + d, h), iso(u + w, v + d, h), iso(u + w, v, h))} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={0.3} />
    </g>
  )
}

/** Wooden planks running along u, with staggered joints and a slight colour change per plank. */
function Planks({ color }: { color: string }) {
  const rows = 16, out = []
  for (let i = 0; i < rows; i++) {
    const v0 = i / rows, v1 = (i + 1) / rows
    const tone = shade(color, [0, -0.05, 0.04, -0.02][i % 4])
    out.push(<polygon key={`p${i}`} points={pts(iso(0, v0), iso(1, v0), iso(1, v1), iso(0, v1))} fill={tone} />)
    for (let j = 0; j < 3; j++) {
      const u = ((i * 0.37 + j * 0.33) % 1)
      out.push(<line key={`j${i}-${j}`} x1={iso(u, v0).x} y1={iso(u, v0).y} x2={iso(u, v1).x} y2={iso(u, v1).y} stroke={shade(color, -0.25)} strokeWidth={0.15} />)
    }
    out.push(<line key={`l${i}`} x1={iso(0, v1).x} y1={iso(0, v1).y} x2={iso(1, v1).x} y2={iso(1, v1).y} stroke={shade(color, -0.22)} strokeWidth={0.18} />)
  }
  return <>{out}</>
}

/** One wall: wallpaper above, panelling below, a skirting board, and light that fades into the corner. */
function Wall({ side, color, id }: { side: 'left' | 'right'; color: string; id: string }) {
  const a = side === 'right' ? (t: number, z: number) => iso(t, 0, z) : (t: number, z: number) => iso(0, t, z)
  const quad = (z0: number, z1: number) => pts(a(0, z0), a(1, z0), a(1, z1), a(0, z1))
  return (
    <g>
      <polygon points={quad(0, WALL_H)} fill={color} />
      <polygon points={quad(9, WALL_H)} fill={`url(#paper-${side}-${id})`} />
      <polygon points={quad(0, 9)} fill={shade(color, -0.07)} />
      {Array.from({ length: 9 }, (_, i) => (i + 0.5) / 9).map(t => (
        <polygon key={t} points={pts(a(t - 0.035, 1.8), a(t + 0.035, 1.8), a(t + 0.035, 7.6), a(t - 0.035, 7.6))} fill="none" stroke={shade(color, -0.2)} strokeWidth={0.18} />
      ))}
      <polygon points={quad(8.6, 9.4)} fill={shade(color, 0.12)} />
      <polygon points={quad(0, 1.4)} fill={shade(color, -0.3)} />
      <polygon points={quad(WALL_H - 1.2, WALL_H)} fill={shade(color, 0.1)} />
      <polygon points={quad(0, WALL_H)} fill={`url(#shade-${side}-${id})`} />
      <polygon points={quad(0, WALL_H)} fill="none" {...edge} />
    </g>
  )
}

function Window({ wall, at, len, z, h, curtain }: { wall: 'left' | 'right'; at: number; len: number; z: number; h: number; curtain: string }) {
  const a = wall === 'right' ? (t: number, zz: number) => iso(t, 0, zz) : (t: number, zz: number) => iso(0, t, zz)
  const mid = at + len / 2
  return (
    <g>
      <polygon points={pts(a(at, z), a(at + len, z), a(at + len, z + h), a(at, z + h))} fill="url(#skyglass)" {...edge} />
      <polygon points={pts(a(at + len * 0.08, z + h * 0.15), a(at + len * 0.3, z + h * 0.15), a(at + len * 0.18, z + h * 0.85), a(at + len * 0.04, z + h * 0.85))} fill="#fff" opacity={0.35} />
      <line x1={a(mid, z).x} y1={a(mid, z).y} x2={a(mid, z + h).x} y2={a(mid, z + h).y} stroke="#fff" strokeWidth={0.6} />
      <line x1={a(at, z + h / 2).x} y1={a(at, z + h / 2).y} x2={a(at + len, z + h / 2).x} y2={a(at + len, z + h / 2).y} stroke="#fff" strokeWidth={0.6} />
      <polygon points={pts(a(at - 0.02, z - 0.6), a(at + len + 0.02, z - 0.6), a(at + len + 0.02, z), a(at - 0.02, z))} fill="#fff" {...edge} />
      {/* curtains, gathered at each side */}
      <polygon points={pts(a(at - 0.05, z - 2), a(at + 0.03, z - 2), a(at + 0.02, z + h + 1.5), a(at - 0.05, z + h + 1.5))} fill={curtain} {...edge} />
      <polygon points={pts(a(at + len - 0.03, z - 2), a(at + len + 0.05, z - 2), a(at + len + 0.05, z + h + 1.5), a(at + len - 0.02, z + h + 1.5))} fill={curtain} {...edge} />
      <line x1={a(at - 0.07, z + h + 2).x} y1={a(at - 0.07, z + h + 2).y} x2={a(at + len + 0.07, z + h + 2).x} y2={a(at + len + 0.07, z + h + 2).y} stroke="#8a5a2b" strokeWidth={0.5} strokeLinecap="round" />
    </g>
  )
}

/** Sunlight falling from a left-wall window onto the floor. */
function SunPatch({ at, len, reach = 0.42 }: { at: number; len: number; reach?: number }) {
  return <polygon points={pts(iso(0, at), iso(0, at + len), iso(reach, at + len + reach * 0.35), iso(reach, at + reach * 0.35))} fill="url(#sun)" />
}

const Plant = ({ p, s = 1 }: { p: P; s?: number }) => (
  <g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
    <ellipse cx="0" cy="0.6" rx="2.6" ry="1" fill="#1b1530" opacity="0.2" />
    <path d="M-1.6 0 L1.6 0 L1.2 -2.8 L-1.2 -2.8 Z" fill="#c4683f" {...edge} />
    {[[-2.4, -6, -25], [2.2, -6.5, 20], [0, -8, 0], [-1.2, -4.6, -40], [1.4, -4.4, 40]].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx="1.3" ry="3" transform={`rotate(${r} ${x} ${y})`} fill={['#3f7a52', '#4f8a5a', '#2f6b3a', '#5f9a68', '#3f7a52'][i]} {...edge} />
    ))}
  </g>
)

function LivingDetails({ layer }: { layer: 'under' | 'over' }) {
  const books = ['#d9443c', '#2c5aa0', '#ffc845', '#2fbf9b', '#6a4c93', '#f08a24']
  if (layer === 'under') return (
    <>
      {/* rug under the coffee table */}
      <polygon points={pts(iso(0.24, 0.3), iso(0.64, 0.3), iso(0.64, 0.62), iso(0.24, 0.62))} fill="#c46b8a" opacity={0.85} {...edge} />
      <polygon points={pts(iso(0.27, 0.33), iso(0.61, 0.33), iso(0.61, 0.59), iso(0.27, 0.59))} fill="none" stroke="#f7d2c4" strokeWidth={0.4} strokeDasharray="1 0.8" />
    </>
  )
  return (
    <>
      {/* books on the corner shelf, on three boards */}
      {[6, 12, 18].map(z => books.map((c, i) => (
        <polygon key={`${z}-${i}`} points={pts(iso(0.81 + i * 0.022, 0.1, z), iso(0.828 + i * 0.022, 0.1, z), iso(0.828 + i * 0.022, 0.1, z + 3.5 + (i % 3) * 0.6), iso(0.81 + i * 0.022, 0.1, z + 3.5 + (i % 3) * 0.6))} fill={c} />
      )))}
      {/* cushions on the sofa */}
      {[0.3, 0.42, 0.54].map((v, i) => (
        <polygon key={v} points={pts(iso(0.05, v, 6), iso(0.05, v + 0.09, 6), iso(0.05, v + 0.09, 11), iso(0.05, v, 11))} fill={['#ffc845', '#f7d2c4', '#2fbf9b'][i]} {...edge} />
      ))}
      <Plant p={iso(0.96, 0.62)} s={1.15} />
    </>
  )
}

function BedroomDetails({ layer }: { layer: 'under' | 'over' }) {
  if (layer === 'under') return <polygon points={pts(iso(0.26, 0.48), iso(0.68, 0.48), iso(0.68, 0.7), iso(0.26, 0.7))} fill="#9cb39a" opacity={0.9} {...edge} />
  return (
    <>
      {/* duvet folded at the foot, and two pillows */}
      <polygon points={pts(iso(0.32, 0.24, 5.2), iso(0.62, 0.24, 5.2), iso(0.62, 0.44, 5.2), iso(0.32, 0.44, 5.2))} fill="#6a8caf" {...edge} />
      <polygon points={pts(iso(0.32, 0.24, 5.2), iso(0.62, 0.24, 5.2), iso(0.62, 0.28, 5.2), iso(0.32, 0.28, 5.2))} fill="#fff" opacity={0.85} />
      {[0.35, 0.49].map(u => (
        <polygon key={u} points={pts(iso(u, 0.06, 5.2), iso(u + 0.11, 0.06, 5.2), iso(u + 0.11, 0.14, 6.6), iso(u, 0.14, 6.6))} fill="#ffffff" {...edge} />
      ))}
      <Plant p={iso(0.94, 0.08)} s={1.2} />
    </>
  )
}

function Outdoor() {
  return (
    <>
      {/* house wall with a door, a window and a roof edge */}
      <polygon points={pts(iso(0, 0, 0), iso(0, 0.62, 0), iso(0, 0.62, WALL_H), iso(0, 0, WALL_H))} fill="#f3e6d3" {...edge} />
      <polygon points={pts(iso(0, 0, 0), iso(0, 0.62, 0), iso(0, 0.62, WALL_H), iso(0, 0, WALL_H))} fill="url(#paper-left-o)" />
      <polygon points={pts(iso(0, 0.12, 0), iso(0, 0.26, 0), iso(0, 0.26, 18), iso(0, 0.12, 18))} fill="#8a5a2b" {...edge} />
      <circle cx={iso(0, 0.235, 9).x} cy={iso(0, 0.235, 9).y} r="0.5" fill="#ffc845" />
      <Window wall="left" at={0.36} len={0.16} z={9} h={11} curtain="#f7d2c4" />
      <polygon points={pts(iso(0, -0.04, WALL_H), iso(0, 0.66, WALL_H), iso(0, 0.66, WALL_H + 4), iso(0, -0.04, WALL_H + 6))} fill="#c4683f" {...edge} />
      {/* fence */}
      {Array.from({ length: 11 }, (_, i) => 0.08 + i * 0.085).map(u => (
        <polygon key={u} points={pts(iso(u, 0, 0), iso(u + 0.035, 0, 0), iso(u + 0.035, 0, 9), iso(u + 0.0175, 0, 10.5), iso(u, 0, 9))} fill="#fffaf2" {...edge} />
      ))}
      <line x1={iso(0.06, 0, 6).x} y1={iso(0.06, 0, 6).y} x2={iso(1, 0, 6).x} y2={iso(1, 0, 6).y} {...edge} />
      {/* stepping stones to the garden */}
      {[[0.44, 0.5], [0.52, 0.58], [0.6, 0.66], [0.5, 0.74]].map(([u, v], i) => {
        const p = iso(u, v)
        return <ellipse key={i} cx={p.x} cy={p.y} rx="2.6" ry="1.3" fill="#d8d2c4" {...edge} />
      })}
      {/* string lights over the deck */}
      <path d={`M${iso(0, 0.04, 22).x} ${iso(0, 0.04, 22).y} Q ${iso(0.25, 0.2, 14).x} ${iso(0.25, 0.2, 14).y} ${iso(0.45, 0.02, 12).x} ${iso(0.45, 0.02, 12).y}`} fill="none" stroke="#1b1530" strokeWidth={0.2} />
      {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(t => {
        const x = (1 - t) ** 2 * iso(0, 0.04, 22).x + 2 * (1 - t) * t * iso(0.25, 0.2, 14).x + t * t * iso(0.45, 0.02, 12).x
        const y = (1 - t) ** 2 * iso(0, 0.04, 22).y + 2 * (1 - t) * t * iso(0.25, 0.2, 14).y + t * t * iso(0.45, 0.02, 12).y
        return <circle key={t} cx={x} cy={y + 0.6} r="0.55" fill="#ffe08a" filter="url(#glow)" />
      })}
      {/* bunting over the party stage */}
      <path d={`M${iso(0.62, 0.04, 16).x} ${iso(0.62, 0.04, 16).y} Q ${iso(0.78, 0.04, 11).x} ${iso(0.78, 0.04, 11).y} ${iso(0.94, 0.04, 16).x} ${iso(0.94, 0.04, 16).y}`} fill="none" {...edge} />
      {[0.67, 0.73, 0.79, 0.85, 0.9].map((u, i) => {
        const p = iso(u, 0.04, i === 2 ? 12.5 : i % 2 ? 13.3 : 14.6)
        return <polygon key={u} points={`${p.x - 1.1},${p.y} ${p.x + 1.1},${p.y} ${p.x},${p.y + 2.6}`} fill={['#ff6b4a', '#ffc845', '#2fbf9b', '#4b2a8a', '#ff6b4a'][i]} />
      })}
      {/* flowers along the edge, a tree and bushes */}
      {Array.from({ length: 14 }, (_, i) => i / 13).map((t, i) => {
        const p = iso(0.98, 0.3 + t * 0.66)
        return <circle key={t} cx={p.x} cy={p.y - 0.8} r="0.75" fill={['#ff6b4a', '#ffc845', '#e8a0b4', '#fff'][i % 4]} />
      })}
      <ellipse cx={iso(0.1, 0.88).x + 1.5} cy={iso(0.1, 0.88).y + 0.6} rx="6" ry="2" fill="#1b1530" opacity="0.2" />
      <rect x={iso(0.1, 0.88).x - 0.8} y={iso(0.1, 0.88).y - 10} width="1.6" height="10" fill="#8a5a2b" />
      <circle cx={iso(0.1, 0.88).x - 2} cy={iso(0.1, 0.88).y - 12} r="4.5" fill="#2f6b3a" {...edge} />
      <circle cx={iso(0.1, 0.88).x + 2.2} cy={iso(0.1, 0.88).y - 13.5} r="4.8" fill="#3f7a52" {...edge} />
      <circle cx={iso(0.1, 0.88).x} cy={iso(0.1, 0.88).y - 16} r="4.2" fill="#4f8a5a" {...edge} />
      <circle cx={iso(0.96, 0.62).x} cy={iso(0.96, 0.62).y - 1.5} r="3" fill="#4f8a5a" {...edge} />
      <circle cx={iso(0.9, 0.9).x} cy={iso(0.9, 0.9).y - 1.2} r="2.4" fill="#3f7a52" {...edge} />
    </>
  )
}

export function IsoRoom({ room, night = false }: { room: RoomId; night?: boolean }) {
  const L = LAYOUT[room]
  const id = room
  const boxes = [...L.boxes].sort((a, b) => (a.u + a.w / 2 + a.v + a.d / 2) - (b.u + b.w / 2 + b.v + b.d / 2))
  const leftWindow = L.wallRects.find(r => r.wall === 'left' && r.color === '#bfe3f2')
  return (
    <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#2c2a5a' : L.outdoor ? '#7cc4ea' : '#f6e7d4'} />
          <stop offset="1" stopColor={night ? '#5a4c8a' : L.outdoor ? '#e3f5fb' : '#fff8ee'} />
        </linearGradient>
        <linearGradient id="skyglass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd6f2" /><stop offset="1" stopColor="#e6f6fd" /></linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor="#fff2b8" stopOpacity="0.75" /><stop offset="1" stopColor="#fff2b8" stopOpacity="0" /></linearGradient>
        <radialGradient id={`vignette-${id}`} cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#1b1530" stopOpacity="0" /><stop offset="1" stopColor="#1b1530" stopOpacity="0.28" /></radialGradient>
        <radialGradient id={`warm-${id}`} cx="0.35" cy="0.3" r="0.7"><stop offset="0" stopColor="#ffd58a" stopOpacity="0.22" /><stop offset="1" stopColor="#ffd58a" stopOpacity="0" /></radialGradient>
        {(['left', 'right'] as const).map(side => (
          <g key={side}>
            <pattern id={`paper-${side}-${id}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform={`skewY(${side === 'right' ? SKEW : -SKEW})`}>
              <rect width="3" height="3" fill="none" />
              <line x1="1.5" y1="0" x2="1.5" y2="3" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.6" />
              <circle cx="0.4" cy="1.5" r="0.18" fill="#1b1530" opacity="0.07" />
            </pattern>
            <linearGradient id={`shade-${side}-${id}`} x1={side === 'right' ? '1' : '0'} y1="0" x2={side === 'right' ? '0' : '1'} y2="0">
              <stop offset="0" stopColor="#1b1530" stopOpacity="0" />
              <stop offset="1" stopColor="#1b1530" stopOpacity="0.14" />
            </linearGradient>
          </g>
        ))}
        <pattern id="paper-left-o" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform={`skewY(${-SKEW})`}>
          <line x1="0" y1="1" x2="2" y2="1" stroke="#c9a57c" strokeOpacity="0.35" strokeWidth="0.2" />
        </pattern>
        <pattern id="grass" width="4" height="2" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#8cc084" />
          <path d="M0.5 1.6l0.3-0.9 0.3 0.9M2.5 0.8l0.3-0.8 0.3 0.8" stroke="#6fa35a" strokeWidth="0.2" fill="none" />
        </pattern>
        <filter id={`soft-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.7" /></filter>
        <filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="0.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width="100" height="75" fill={`url(#sky-${id})`} />
      {L.outdoor ? (
        <>
          <circle cx="88" cy="9" r="4.5" fill={night ? '#f3f0d8' : '#ffd24a'} filter="url(#glow)" />
          {[[16, 8, 1], [60, 6, 0.8], [36, 12, 0.6]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.9}>
              <ellipse cx="0" cy="0" rx="5" ry="2.2" fill="#fff" /><ellipse cx="3" cy="-1.3" rx="3.4" ry="2.2" fill="#fff" /><ellipse cx="-3" cy="-0.6" rx="2.8" ry="1.8" fill="#fff" />
            </g>
          ))}
        </>
      ) : (
        <>
          <Wall side="right" color={L.wallRight!} id={id} />
          <Wall side="left" color={L.wallLeft!} id={id} />
        </>
      )}
      <polygon points={pts(iso(0, 0), iso(1, 0), iso(1, 1), iso(0, 1))} fill={L.outdoor ? 'url(#grass)' : L.floor} {...edge} />
      {!L.outdoor ? <Planks color={L.floor} /> : null}
      {/* soft shadow where the floor meets the walls */}
      {!L.outdoor ? (
        <>
          <polygon points={pts(iso(0, 0), iso(1, 0), iso(1, 0.05), iso(0.05, 0.05))} fill="#1b1530" opacity={0.12} filter={`url(#soft-${id})`} />
          <polygon points={pts(iso(0, 0), iso(0, 1), iso(0.05, 1), iso(0.05, 0.05))} fill="#1b1530" opacity={0.12} filter={`url(#soft-${id})`} />
        </>
      ) : null}
      {leftWindow ? <SunPatch at={leftWindow.at} len={leftWindow.len} /> : null}
      {L.outdoor ? <Outdoor /> : null}
      {L.wallRects.map((r, i) => r.color === '#bfe3f2'
        ? <Window key={i} wall={r.wall} at={r.at} len={r.len} z={r.z} h={r.h} curtain={room === 'bedroom' ? '#e8a0b4' : '#f2c46b'} />
        : (() => {
          const a = r.wall === 'right' ? (t: number, z: number) => iso(t, 0, z) : (t: number, z: number) => iso(0, t, z)
          return (
            <g key={i}>
              <polygon points={pts(a(r.at, r.z), a(r.at + r.len, r.z), a(r.at + r.len, r.z + r.h), a(r.at, r.z + r.h))} fill={r.color} {...edge} />
              <polygon points={pts(a(r.at + 0.01, r.z + 0.6), a(r.at + r.len - 0.01, r.z + 0.6), a(r.at + r.len - 0.01, r.z + r.h - 0.6), a(r.at + 0.01, r.z + r.h - 0.6))} fill="url(#skyglass)" opacity={0.25} />
            </g>
          )
        })())}
      {room === 'living' ? <LivingDetails layer="under" /> : room === 'bedroom' ? <BedroomDetails layer="under" /> : null}
      {boxes.map((b, i) => <IsoBox key={i} b={b} id={id} />)}
      {room === 'living' ? <LivingDetails layer="over" /> : room === 'bedroom' ? <BedroomDetails layer="over" /> : null}
      <rect width="100" height="75" fill={`url(#warm-${id})`} />
      <rect width="100" height="75" fill={`url(#vignette-${id})`} />
      {night ? <rect width="100" height="75" fill="#1b1530" opacity="0.18" /> : null}
    </svg>
  )
}
