import type { RoomId } from '../game/catalog'
import { LAYOUT, iso, type Box } from '../game/layout'
import { shade } from '../game/avatars'

// Draws one area in isometric view: walls, floor tiles and furniture. Items and the player are HTML on top.
const pts = (...p: { x: number; y: number }[]) => p.map(q => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' ')
const edge = { stroke: '#1b1530', strokeWidth: 0.35, strokeLinejoin: 'round' as const }

const WALL_H = 30

function IsoBox({ b }: { b: Box }) {
  const { u, v, w, d, h } = b
  return (
    <g data-furniture={b.label}>
      <polygon points={pts(iso(u, v + d, 0), iso(u + w, v + d, 0), iso(u + w, v + d, h), iso(u, v + d, h))} fill={shade(b.color, -0.12)} {...edge} />
      <polygon points={pts(iso(u + w, v, 0), iso(u + w, v + d, 0), iso(u + w, v + d, h), iso(u + w, v, h))} fill={shade(b.color, -0.3)} {...edge} />
      <polygon points={pts(iso(u, v, h), iso(u + w, v, h), iso(u + w, v + d, h), iso(u, v + d, h))} fill={b.top ?? shade(b.color, 0.15)} {...edge} />
    </g>
  )
}

function Tiles({ color }: { color: string }) {
  const lines = []
  for (let i = 1; i < 8; i++) {
    const t = i / 8
    lines.push(<line key={`u${i}`} x1={iso(t, 0).x} y1={iso(t, 0).y} x2={iso(t, 1).x} y2={iso(t, 1).y} stroke={shade(color, -0.12)} strokeWidth={0.25} />)
    lines.push(<line key={`v${i}`} x1={iso(0, t).x} y1={iso(0, t).y} x2={iso(1, t).x} y2={iso(1, t).y} stroke={shade(color, -0.12)} strokeWidth={0.25} />)
  }
  return <>{lines}</>
}

function Outdoor() {
  return (
    <>
      {/* house wall with a door and a window, along the back-left edge */}
      <polygon points={pts(iso(0, 0, 0), iso(0, 0.62, 0), iso(0, 0.62, WALL_H), iso(0, 0, WALL_H))} fill="#f3e6d3" {...edge} />
      <polygon points={pts(iso(0, 0.12, 0), iso(0, 0.26, 0), iso(0, 0.26, 18), iso(0, 0.12, 18))} fill="#8a5a2b" {...edge} />
      <polygon points={pts(iso(0, 0.36, 9), iso(0, 0.52, 9), iso(0, 0.52, 20), iso(0, 0.36, 20))} fill="#bfe3f2" {...edge} />
      <polygon points={pts(iso(0, -0.04, WALL_H), iso(0, 0.66, WALL_H), iso(0, 0.66, WALL_H + 4), iso(0, -0.04, WALL_H + 6))} fill="#c4683f" {...edge} />
      {/* fence along the back-right edge */}
      {Array.from({ length: 11 }, (_, i) => 0.08 + i * 0.085).map(u => (
        <polygon key={u} points={pts(iso(u, 0, 0), iso(u + 0.035, 0, 0), iso(u + 0.035, 0, 9), iso(u + 0.0175, 0, 10.5), iso(u, 0, 9))} fill="#fff" {...edge} />
      ))}
      <line x1={iso(0.06, 0, 6).x} y1={iso(0.06, 0, 6).y} x2={iso(1, 0, 6).x} y2={iso(1, 0, 6).y} {...edge} />
      {/* bunting over the party stage */}
      <path d={`M${iso(0.62, 0.04, 16).x} ${iso(0.62, 0.04, 16).y} Q ${iso(0.78, 0.04, 11).x} ${iso(0.78, 0.04, 11).y} ${iso(0.94, 0.04, 16).x} ${iso(0.94, 0.04, 16).y}`} fill="none" {...edge} />
      {[0.67, 0.73, 0.79, 0.85, 0.9].map((u, i) => {
        const p = iso(u, 0.04, i === 2 ? 12.5 : i % 2 ? 13.3 : 14.6)
        return <polygon key={u} points={`${p.x - 1.1},${p.y} ${p.x + 1.1},${p.y} ${p.x},${p.y + 2.6}`} fill={['#ff6b4a', '#ffc845', '#2fbf9b', '#4b2a8a', '#ff6b4a'][i]} />
      })}
      {/* a tree and bushes */}
      <rect x={iso(0.1, 0.88).x - 0.8} y={iso(0.1, 0.88).y - 10} width="1.6" height="10" fill="#8a5a2b" />
      <circle cx={iso(0.1, 0.88).x} cy={iso(0.1, 0.88).y - 13} r="6" fill="#3f7a52" {...edge} />
      <circle cx={iso(0.96, 0.62).x} cy={iso(0.96, 0.62).y - 1.5} r="3" fill="#4f8a5a" {...edge} />
    </>
  )
}

export function IsoRoom({ room, night = false }: { room: RoomId; night?: boolean }) {
  const L = LAYOUT[room]
  const boxes = [...L.boxes].sort((a, b) => (a.u + a.w / 2 + a.v + a.d / 2) - (b.u + b.w / 2 + b.v + b.d / 2))
  return (
    <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${room}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#2c2a5a' : L.outdoor ? '#7cc4ea' : '#efe6dc'} />
          <stop offset="1" stopColor={night ? '#5a4c8a' : L.outdoor ? '#cdeefa' : '#fbf6ef'} />
        </linearGradient>
      </defs>
      <rect width="100" height="75" fill={`url(#sky-${room})`} />
      {L.outdoor ? <circle cx="88" cy="9" r="4.5" fill={night ? '#f3f0d8' : '#ffc845'} /> : null}
      {!L.outdoor ? (
        <>
          <polygon points={pts(iso(0, 0, 0), iso(1, 0, 0), iso(1, 0, WALL_H), iso(0, 0, WALL_H))} fill={L.wallRight} {...edge} />
          <polygon points={pts(iso(0, 0, 0), iso(0, 1, 0), iso(0, 1, WALL_H), iso(0, 0, WALL_H))} fill={L.wallLeft} {...edge} />
          {/* skirting */}
          <polygon points={pts(iso(0, 0, 0), iso(1, 0, 0), iso(1, 0, 1.5), iso(0, 0, 1.5))} fill={shade(L.wallRight!, -0.25)} />
          <polygon points={pts(iso(0, 0, 0), iso(0, 1, 0), iso(0, 1, 1.5), iso(0, 0, 1.5))} fill={shade(L.wallLeft!, -0.25)} />
        </>
      ) : null}
      <polygon points={pts(iso(0, 0), iso(1, 0), iso(1, 1), iso(0, 1))} fill={L.floor} {...edge} />
      {!L.outdoor ? <Tiles color={L.floor} /> : null}
      {L.outdoor ? <Outdoor /> : null}
      {L.wallRects.map((r, i) => {
        const a = r.wall === 'right' ? (t: number, z: number) => iso(t, 0, z) : (t: number, z: number) => iso(0, t, z)
        return <polygon key={i} points={pts(a(r.at, r.z), a(r.at + r.len, r.z), a(r.at + r.len, r.z + r.h), a(r.at, r.z + r.h))} fill={r.color} {...edge} />
      })}
      {boxes.map((b, i) => <IsoBox key={i} b={b} />)}
      {night ? <rect width="100" height="75" fill="#1b1530" opacity="0.18" /> : null}
    </svg>
  )
}
