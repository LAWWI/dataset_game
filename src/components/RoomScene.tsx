import type { RoomId } from '../game/catalog'

// Flat drawings of the three areas. The picture is 100 × 75 units; spots in src/game/catalog.ts are placed
// on top of it in percent, so the furniture here sits under its spot.
const line = { stroke: '#1b1530', strokeWidth: 0.5, strokeLinejoin: 'round' as const }

function Living() {
  return (
    <>
      <rect width="100" height="58" fill="#f3e6d3" />
      <rect y="58" width="100" height="17" fill="#c9a57c" />
      <path d="M0 58h100" {...line} />
      {/* window */}
      <rect x="4" y="10" width="20" height="24" rx="1" fill="#bfe3f2" {...line} />
      <path d="M14 10v24M4 22h20" {...line} />
      {/* tv on the wall */}
      <rect x="36" y="31" width="28" height="17" rx="1" fill="#2c2a3a" {...line} />
      {/* tv console */}
      <rect x="33" y="56" width="34" height="9" rx="1" fill="#8a5a2b" {...line} />
      <path d="M44 56v9M56 56v9" {...line} />
      {/* sofa */}
      <rect x="2" y="50" width="26" height="14" rx="3" fill="#6a8caf" {...line} />
      <rect x="2" y="46" width="26" height="7" rx="3" fill="#7f9fc0" {...line} />
      {/* shelf */}
      <rect x="77" y="22" width="17" height="44" rx="1" fill="#a87a4f" {...line} />
      <path d="M77 33h17M77 44h17M77 55h17" {...line} />
    </>
  )
}

function Bedroom() {
  return (
    <>
      <rect width="100" height="58" fill="#dfe7ef" />
      <rect y="58" width="100" height="17" fill="#b8916a" />
      <path d="M0 58h100" {...line} />
      {/* window */}
      <rect x="55" y="12" width="18" height="22" rx="1" fill="#bfe3f2" {...line} />
      <path d="M64 12v22M55 23h18" {...line} />
      <rect x="54" y="33" width="20" height="2" fill="#fff" {...line} />
      {/* bed */}
      <rect x="26" y="38" width="30" height="10" rx="2" fill="#8a5a2b" {...line} />
      <rect x="24" y="48" width="34" height="14" rx="2" fill="#f2b8a2" {...line} />
      <rect x="27" y="44" width="10" height="5" rx="2" fill="#fff" {...line} />
      <rect x="41" y="44" width="10" height="5" rx="2" fill="#fff" {...line} />
      {/* bedside table */}
      <rect x="10" y="56" width="14" height="10" rx="1" fill="#a87a4f" {...line} />
      {/* desk and chair */}
      <rect x="68" y="54" width="28" height="3" fill="#8a5a2b" {...line} />
      <path d="M70 57v10M94 57v10" {...line} />
      <rect x="62" y="56" width="6" height="11" rx="1" fill="#4b2a8a" {...line} />
    </>
  )
}

function Outdoor() {
  return (
    <>
      <rect width="100" height="48" fill="#bfe3f2" />
      <circle cx="88" cy="10" r="5" fill="#ffc845" />
      {/* house wall with door */}
      <rect x="0" y="16" width="40" height="38" fill="#f3e6d3" {...line} />
      <rect x="6" y="26" width="12" height="28" fill="#a87a4f" {...line} />
      <rect x="24" y="26" width="12" height="12" fill="#bfe3f2" {...line} />
      {/* deck */}
      <rect x="0" y="54" width="44" height="8" fill="#a87a4f" {...line} />
      {/* grass */}
      <path d="M0 62h44l4-14h52v27H0z" fill="#8cc084" {...line} />
      {/* fence */}
      {[52, 60, 68, 76, 84, 92].map(x => <rect key={x} x={x} y="36" width="4" height="12" fill="#fff" {...line} />)}
      <path d="M48 41h52" {...line} />
      {/* patio table */}
      <rect x="12" y="58" width="22" height="2" fill="#fff" {...line} />
      <path d="M23 60v6" {...line} />
      {/* party corner: string of bunting */}
      <path d="M58 46c8 4 20 4 28 0" fill="none" {...line} />
      {[60, 66, 72, 78, 84].map((x, i) => <path key={x} d={`M${x} ${46 + (i === 2 ? 2.5 : i % 2 ? 2 : 1)}l2 4 2-4z`} fill={['#ff6b4a', '#ffc845', '#2fbf9b', '#4b2a8a', '#ff6b4a'][i]} />)}
      <rect x="62" y="58" width="20" height="4" rx="1" fill="#6a4c93" {...line} />
    </>
  )
}

export function RoomScene({ room }: { room: RoomId }) {
  return (
    <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      {room === 'living' ? <Living /> : room === 'bedroom' ? <Bedroom /> : <Outdoor />}
    </svg>
  )
}
