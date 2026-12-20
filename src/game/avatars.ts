// Player character looks: colours only.
export const AVATARS = [
  { id: 'coral', shirt: '#ff6b4a', hair: '#3a2a1e' },
  { id: 'mint', shirt: '#2fbf9b', hair: '#1b1530' },
  { id: 'plum', shirt: '#6a4c93', hair: '#8a5a2b' },
  { id: 'sun', shirt: '#f2a516', hair: '#4a3020' },
]

/** A darker (k < 0) or lighter (k > 0) version of a #rrggbb colour. */
export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (s: number) => {
    const c = (n >> s) & 255
    return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)
  }
  return `#${[16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('')}`
}
