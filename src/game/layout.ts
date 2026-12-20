// Isometric layout of the three areas. A room is drawn in a 100 × 75 picture. The floor is a diamond; a point on
// it is (u, v) in 0–1: u runs along the back-right wall, v along the back-left wall, z is height above the floor.
import type { RoomId } from './catalog'

export const TOP = { x: 50, y: 30 }
const U = { x: 46, y: 22 }
const V = { x: -46, y: 22 }

/** Screen point (in the 100 × 75 picture) of a floor point lifted z units. */
export const iso = (u: number, v: number, z = 0) => ({ x: TOP.x + U.x * u + V.x * v, y: TOP.y + U.y * u + V.y * v - z })
/** The same point in percent of the picture, for placing HTML on top of it. */
export const pct = (p: { x: number; y: number }) => ({ left: `${p.x}%`, top: `${(p.y / 75) * 100}%` })

export interface Box { u: number; v: number; w: number; d: number; h: number; color: string; top?: string; label?: string }
export interface WallRect { wall: 'right' | 'left'; at: number; len: number; z: number; h: number; color: string }
export interface Anchor { u: number; v: number; z: number }

export interface RoomLayout {
  floor: string
  wallLeft?: string
  wallRight?: string
  /** Outdoors: no walls, a sky instead. */
  outdoor?: boolean
  boxes: Box[]
  wallRects: WallRect[]
  /** Where each spot's item stands. */
  anchors: Record<string, Anchor>
  /** Where the player stands when using each spot, and where they come in. */
  stands: Record<string, { u: number; v: number }>
  entry: { u: number; v: number }
}

export const LAYOUT: Record<RoomId, RoomLayout> = {
  living: {
    floor: '#d9b48a', wallLeft: '#f3e6d3', wallRight: '#ead7bd',
    boxes: [
      { u: 0.34, v: 0, w: 0.32, d: 0.12, h: 6, color: '#8a5a2b', label: 'tv-console' },
      { u: 0.8, v: 0, w: 0.16, d: 0.1, h: 24, color: '#a87a4f', label: 'shelf' },
      { u: 0, v: 0.25, w: 0.16, d: 0.42, h: 6, color: '#6a8caf', top: '#7f9fc0', label: 'sofa' },
      { u: 0, v: 0.25, w: 0.05, d: 0.42, h: 12, color: '#5a7ca0', label: 'sofa-back' },
      { u: 0.03, v: 0.72, w: 0.1, d: 0.1, h: 6, color: '#a87a4f', label: 'side-table' },
      { u: 0.32, v: 0.38, w: 0.22, d: 0.14, h: 3, color: '#8a5a2b', top: '#b07d4b', label: 'coffee-table' },
    ],
    wallRects: [
      { wall: 'right', at: 0.37, len: 0.26, z: 10, h: 13, color: '#2c2a3a' },
      { wall: 'left', at: 0.06, len: 0.14, z: 10, h: 13, color: '#bfe3f2' },
    ],
    anchors: {
      l_tv: { u: 0.5, v: 0.06, z: 6 },
      l_shelf: { u: 0.88, v: 0.05, z: 24 },
      l_wall: { u: 0, v: 0.45, z: 19 },
      l_sofa: { u: 0.08, v: 0.77, z: 6 },
      l_floor: { u: 0.62, v: 0.62, z: 0 },
    },
    stands: { l_tv: { u: 0.5, v: 0.26 }, l_shelf: { u: 0.84, v: 0.24 }, l_wall: { u: 0.22, v: 0.5 }, l_sofa: { u: 0.24, v: 0.82 }, l_floor: { u: 0.74, v: 0.74 } },
    entry: { u: 0.7, v: 0.86 },
  },
  bedroom: {
    floor: '#c69c72', wallLeft: '#dfe7ef', wallRight: '#d3dde8',
    boxes: [
      { u: 0.32, v: 0, w: 0.3, d: 0.06, h: 13, color: '#8a5a2b', label: 'headboard' },
      { u: 0.32, v: 0.04, w: 0.3, d: 0.4, h: 5, color: '#f2b8a2', top: '#f7d2c4', label: 'bed' },
      { u: 0.16, v: 0, w: 0.12, d: 0.12, h: 6, color: '#a87a4f', label: 'bedside' },
      { u: 0, v: 0.56, w: 0.14, d: 0.3, h: 8, color: '#8a5a2b', top: '#a87a4f', label: 'desk' },
      { u: 0.18, v: 0.66, w: 0.08, d: 0.08, h: 5, color: '#4b2a8a', label: 'chair' },
    ],
    wallRects: [
      { wall: 'left', at: 0.15, len: 0.24, z: 9, h: 14, color: '#bfe3f2' },
    ],
    anchors: {
      b_bedside: { u: 0.22, v: 0.06, z: 6 },
      b_desk: { u: 0.07, v: 0.71, z: 8 },
      b_wall: { u: 0.47, v: 0, z: 20 },
      b_window: { u: 0, v: 0.27, z: 9 },
    },
    stands: { b_bedside: { u: 0.22, v: 0.26 }, b_desk: { u: 0.3, v: 0.76 }, b_wall: { u: 0.48, v: 0.56 }, b_window: { u: 0.16, v: 0.34 } },
    entry: { u: 0.72, v: 0.84 },
  },
  outdoor: {
    floor: '#8cc084', outdoor: true,
    boxes: [
      { u: 0, v: 0, w: 0.42, d: 0.42, h: 1, color: '#8a5a2b', top: '#b07d4b', label: 'deck' },
      { u: 0.12, v: 0.2, w: 0.16, d: 0.14, h: 6, color: '#e8eef5', top: '#ffffff', label: 'patio-table' },
      { u: 0.66, v: 0.08, w: 0.24, d: 0.22, h: 2, color: '#6a4c93', top: '#8a6fc4', label: 'party-stage' },
    ],
    wallRects: [],
    anchors: {
      o_patio: { u: 0.2, v: 0.27, z: 7 },
      o_party: { u: 0.78, v: 0.19, z: 2 },
      o_garden: { u: 0.58, v: 0.68, z: 0 },
    },
    stands: { o_patio: { u: 0.36, v: 0.4 }, o_party: { u: 0.74, v: 0.42 }, o_garden: { u: 0.7, v: 0.82 } },
    entry: { u: 0.3, v: 0.62 },
  },
}

/** Rooms in walking order (the doors join them in this line). */
export const WALK: RoomId[] = ['living', 'bedroom', 'outdoor']
