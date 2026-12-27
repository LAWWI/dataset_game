import type { RoomId } from '../catalog'
import type { Pt } from './core'
import type { SpriteKey } from './sprites'

export type HomeType = 'house' | 'apartment'
export type WallStyle = 'wall' | 'glass' | 'door'

export interface WallSpec {
  axis: 'x' | 'y'
  pos: number
  a: number
  b: number
  style: WallStyle
  h: number
}

export interface WindowSpec {
  wall: 'left' | 'back'
  gy0?: number
  gy1?: number
  gx0?: number
  gx1?: number
  z0: number
  z1: number
}

export interface RoomZone {
  label: string
  playable: boolean
  poly: Pt[]
  focus: Pt
}

export interface HousePlan {
  ox: number
  oy: number
  wallH: number
  gw: number
  gd: number
  backLeftEnd: number
  outdoorKind: 'yard' | 'balcony'
  rooms: Record<string, RoomZone>
  walls: WallSpec[]
  windows: WindowSpec[]
  rugRect: [number, number, number, number]
  deckRect: [number, number, number, number] | null
  rail: { y: number; x0: number; x1: number; x: number; y0: number; y1: number } | null
}

export type FixtureDefKey =
  | 'tv'
  | 'shelf'
  | 'sofa'
  | 'speakers'
  | 'avatar'
  | 'bed'
  | 'desk'
  | 'table'
  | 'kitchenCounter'
  | 'fridge'
  | 'tub'
  | 'toilet'
  | 'vanity'

export interface FixtureDef {
  name: string
  w: number
  d: number
  kind: 'sprite' | 'proc'
  sprKey?: SpriteKey
  ax?: number
  ay?: number
}

export interface GridItem {
  id: string
  def: FixtureDefKey
  gx: number
  gy: number
}

export interface SpotCoord {
  gx: number
  gy: number
  z: number
  room: RoomId
}

export const WORLD_W = 960
export const WORLD_H = 560
export const TILE_W = 48
export const TILE_H = 24

export const FIXTURE_DEFS: Record<FixtureDefKey, FixtureDef> = {
  tv: { name: 'TV Credenza', w: 3, d: 2, kind: 'sprite', sprKey: 'tv', ax: -66, ay: -84 },
  shelf: { name: 'Bookshelf', w: 2, d: 2, kind: 'sprite', sprKey: 'shelf', ax: -56, ay: -118 },
  sofa: { name: 'Sofa', w: 3, d: 2, kind: 'sprite', sprKey: 'sofa', ax: -54, ay: -80 },
  speakers: { name: 'Speaker Trio', w: 3, d: 2, kind: 'sprite', sprKey: 'speakers', ax: -64, ay: -86 },
  avatar: { name: 'Avatar', w: 1, d: 1, kind: 'sprite', sprKey: 'avatar', ax: -48, ay: -92 },
  bed: { name: 'Queen Bed', w: 3, d: 3, kind: 'proc' },
  desk: { name: 'Studio Desk', w: 2, d: 2, kind: 'proc' },
  table: { name: 'Patio Table', w: 2, d: 2, kind: 'proc' },
  kitchenCounter: { name: 'Kitchen Counter', w: 3, d: 1, kind: 'proc' },
  fridge: { name: 'Retro Fridge', w: 1, d: 1, kind: 'proc' },
  tub: { name: 'Bathtub', w: 2, d: 1, kind: 'proc' },
  toilet: { name: 'WC', w: 1, d: 1, kind: 'proc' },
  vanity: { name: 'Sink Vanity', w: 1, d: 1, kind: 'proc' },
}

export const HOUSE_PLANS: Record<HomeType, HousePlan> = {
  // Exact 29'-6" × 25'-7" plan mirrored so Front Porch & Front Door point straight BOTTOM-LEFT.
  house: {
    ox: 468,
    oy: 126,
    wallH: 68,
    gw: 15,
    gd: 13,
    backLeftEnd: 11,
    outdoorKind: 'yard',
    rooms: {
      living: {
        label: '🛋 ห้องนั่งเล่น',
        playable: true,
        poly: [
          [5, 0],
          [9, 0],
          [9, 11],
          [0, 11],
          [0, 6],
          [5, 6],
        ],
        focus: [4.5, 7.5],
      },
      kitchen: {
        label: '🍳 ครัว',
        playable: false,
        poly: [
          [0, 0],
          [5, 0],
          [5, 6],
          [0, 6],
        ],
        focus: [2.5, 3],
      },
      hall: {
        label: '🚪 โถงทางเดิน',
        playable: false,
        poly: [
          [9, 0],
          [11, 0],
          [11, 7],
          [9, 7],
        ],
        focus: [10, 3.5],
      },
      closet: {
        label: '🧥 ตู้เก็บของ',
        playable: false,
        poly: [
          [6, 11],
          [9, 11],
          [9, 13],
          [6, 13],
        ],
        focus: [7.5, 12],
      },
      bath: {
        label: '🚿 ซักล้าง & ห้องน้ำ',
        playable: false,
        poly: [
          [11, 0],
          [15, 0],
          [15, 7],
          [11, 7],
        ],
        focus: [13, 3.5],
      },
      bedroom: {
        label: '🛏 ห้องนอน',
        playable: true,
        poly: [
          [9, 7],
          [15, 7],
          [15, 13],
          [9, 13],
        ],
        focus: [12, 10],
      },
      outdoor: {
        label: '🌿 ระเบียงหน้าบ้าน',
        playable: true,
        poly: [
          [0, 11],
          [6, 11],
          [6, 13],
          [0, 13],
        ],
        focus: [3, 12],
      },
    },
    walls: [
      { axis: 'y', pos: 11, a: 0, b: 2, style: 'wall', h: 14 },
      { axis: 'y', pos: 11, a: 2, b: 4, style: 'door', h: 5 },
      { axis: 'y', pos: 11, a: 4, b: 6, style: 'wall', h: 14 },
      { axis: 'y', pos: 11, a: 6, b: 9, style: 'wall', h: 14 },
      { axis: 'x', pos: 6, a: 11, b: 13, style: 'wall', h: 14 },
      { axis: 'x', pos: 9, a: 11, b: 13, style: 'door', h: 4 },
      { axis: 'x', pos: 9, a: 0, b: 5, style: 'wall', h: 14 },
      { axis: 'x', pos: 9, a: 5, b: 7, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 0, b: 1, style: 'wall', h: 14 },
      { axis: 'x', pos: 11, a: 1, b: 3, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 3, b: 4, style: 'wall', h: 14 },
      { axis: 'x', pos: 11, a: 4, b: 6, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 6, b: 7, style: 'wall', h: 14 },
      { axis: 'y', pos: 4, a: 11, b: 15, style: 'wall', h: 14 },
      { axis: 'y', pos: 7, a: 9, b: 11, style: 'door', h: 4 },
      { axis: 'y', pos: 7, a: 11, b: 15, style: 'wall', h: 14 },
      { axis: 'x', pos: 15, a: 0, b: 13, style: 'wall', h: 14 },
      { axis: 'y', pos: 13, a: 6, b: 11, style: 'wall', h: 14 },
      { axis: 'y', pos: 13, a: 11, b: 13, style: 'glass', h: 20 },
      { axis: 'y', pos: 13, a: 13, b: 15, style: 'wall', h: 14 },
    ],
    windows: [
      { wall: 'left', gy0: 2, gy1: 4, z0: 22, z1: 50 },
      { wall: 'left', gy0: 7, gy1: 10, z0: 22, z1: 50 },
      { wall: 'back', gx0: 2, gx1: 4, z0: 24, z1: 50 },
      { wall: 'back', gx0: 6, gx1: 8, z0: 24, z1: 50 },
      { wall: 'back', gx0: 12, gx1: 14, z0: 32, z1: 50 },
    ],
    rugRect: [1.2, 6.2, 8.4, 10.6],
    deckRect: [0.1, 11.1, 5.9, 12.9],
    rail: { y: 13, x0: 0, x1: 6, x: 0, y0: 11, y1: 13 },
  },

  // Exact 15.4' × 32.6' studio blueprint flipped 180° so Entry Door sits at UPPER-RIGHT.
  apartment: {
    ox: 572,
    oy: 124,
    wallH: 68,
    gw: 8,
    gd: 16,
    backLeftEnd: 16,
    outdoorKind: 'balcony',
    rooms: {
      living: {
        label: '🛋 สตูดิโอ & นั่งเล่น',
        playable: true,
        poly: [
          [0, 4],
          [8, 4],
          [8, 16],
          [0, 16],
        ],
        focus: [4, 8.5],
      },
      kitchen: {
        label: '🍳 ครัว',
        playable: false,
        poly: [
          [0, 10],
          [5, 10],
          [5, 12],
          [0, 12],
        ],
        focus: [2.5, 11],
      },
      bath: {
        label: '🚿 ห้องน้ำ',
        playable: false,
        poly: [
          [0, 12],
          [4, 12],
          [4, 16],
          [0, 16],
        ],
        focus: [2, 14],
      },
      bedroom: {
        label: '🛏 มุมนอน',
        playable: true,
        poly: [
          [0, 0],
          [4, 0],
          [4, 4],
          [0, 4],
        ],
        focus: [2, 2],
      },
      outdoor: {
        label: '🚪 โถงทางเข้า',
        playable: true,
        poly: [
          [6, 0],
          [8, 0],
          [8, 2],
          [6, 2],
        ],
        focus: [7, 1],
      },
    },
    walls: [
      { axis: 'x', pos: 4, a: 14, b: 16, style: 'wall', h: 14 },
      { axis: 'x', pos: 4, a: 12, b: 14, style: 'door', h: 4 },
      { axis: 'y', pos: 12, a: 0, b: 4, style: 'wall', h: 14 },
      { axis: 'x', pos: 5, a: 14, b: 16, style: 'wall', h: 14 },
      { axis: 'y', pos: 14, a: 4, b: 5, style: 'wall', h: 14 },
      { axis: 'x', pos: 8, a: 0, b: 2, style: 'door', h: 5 },
      { axis: 'x', pos: 8, a: 2, b: 16, style: 'wall', h: 14 },
      { axis: 'y', pos: 16, a: 0, b: 8, style: 'wall', h: 14 },
    ],
    windows: [{ wall: 'back', gx0: 2, gx1: 5, z0: 24, z1: 50 }],
    rugRect: [3.8, 4.6, 7.5, 8.2],
    deckRect: null,
    rail: null,
  },
}

/**
 * Exact grid anchor for every one of the 12 real SPOTS IDs in both HomeTypes.
 * In Apartment (no yard), o_patio / o_party / o_garden map cleanly to Foyer / Dining / Studio Corner.
 */
export const SPOT_COORDS: Record<HomeType, Record<string, SpotCoord>> = {
  house: {
    l_tv: { gx: 7.2, gy: 7.8, z: 22, room: 'living' },
    l_shelf: { gx: 1.0, gy: 6.8, z: 34, room: 'living' },
    l_wall: { gx: 0.3, gy: 8.6, z: 38, room: 'living' },
    l_sofa: { gx: 4.0, gy: 7.2, z: 16, room: 'living' },
    l_floor: { gx: 5.5, gy: 9.2, z: 0, room: 'living' },
    b_bedside: { gx: 11.4, gy: 7.8, z: 16, room: 'bedroom' },
    b_desk: { gx: 10.9, gy: 10.8, z: 22, room: 'bedroom' },
    b_wall: { gx: 13.5, gy: 7.2, z: 32, room: 'bedroom' },
    b_window: { gx: 14.2, gy: 9.6, z: 18, room: 'bedroom' },
    o_patio: { gx: 4.8, gy: 11.8, z: 12, room: 'outdoor' },
    o_party: { gx: 2.2, gy: 11.8, z: 10, room: 'outdoor' },
    o_garden: { gx: 0.9, gy: 12.2, z: 2, room: 'outdoor' },
  },
  apartment: {
    l_tv: { gx: 1.2, gy: 6.0, z: 22, room: 'living' },
    l_shelf: { gx: 6.5, gy: 6.6, z: 18, room: 'living' },
    l_wall: { gx: 0.4, gy: 7.5, z: 34, room: 'living' },
    l_sofa: { gx: 6.2, gy: 5.4, z: 16, room: 'living' },
    l_floor: { gx: 4.8, gy: 7.8, z: 0, room: 'living' },
    b_bedside: { gx: 3.4, gy: 2.0, z: 16, room: 'bedroom' },
    b_desk: { gx: 6.8, gy: 3.8, z: 22, room: 'bedroom' },
    b_wall: { gx: 1.6, gy: 0.3, z: 36, room: 'bedroom' },
    b_window: { gx: 3.2, gy: 0.3, z: 24, room: 'bedroom' },
    // Mapped neatly onto Foyer / Dining / Studio Corner (zero SPOTS IDs dropped!)
    o_patio: { gx: 6.9, gy: 1.1, z: 8, room: 'outdoor' },
    o_party: { gx: 3.0, gy: 8.0, z: 16, room: 'outdoor' },
    o_garden: { gx: 6.4, gy: 9.8, z: 2, room: 'outdoor' },
  },
}

export function defaultFixtures(homeType: HomeType): GridItem[] {
  if (homeType === 'apartment') {
    return [
      { id: 'a_bed', def: 'bed', gx: 0, gy: 1 },
      { id: 'a_desk', def: 'desk', gx: 6, gy: 3 },
      { id: 'a_sofa', def: 'sofa', gx: 5, gy: 5 },
      { id: 'a_tv', def: 'tv', gx: 0, gy: 5 },
      { id: 'a_tbl', def: 'table', gx: 2, gy: 7 },
      { id: 'a_frdg', def: 'fridge', gx: 0, gy: 11 },
      { id: 'a_cntr', def: 'kitchenCounter', gx: 2, gy: 11 },
      { id: 'a_sink', def: 'vanity', gx: 3, gy: 15 },
      { id: 'a_wc', def: 'toilet', gx: 2, gy: 15 },
      { id: 'a_tub', def: 'tub', gx: 0, gy: 15 },
      { id: 'a_avatar', def: 'avatar', gx: 4, gy: 4 },
    ]
  }
  return [
    { id: 'h_frdg', def: 'fridge', gx: 1, gy: 0 },
    { id: 'h_cntr', def: 'kitchenCounter', gx: 2, gy: 1 },
    { id: 'h_din', def: 'table', gx: 6, gy: 1 },
    { id: 'h_shelf', def: 'shelf', gx: 0, gy: 6 },
    { id: 'h_sofa', def: 'sofa', gx: 2, gy: 6 },
    { id: 'h_tv', def: 'tv', gx: 6, gy: 7 },
    { id: 'h_avatar', def: 'avatar', gx: 5, gy: 9 },
    { id: 'h_sink', def: 'vanity', gx: 13, gy: 1 },
    { id: 'h_tub', def: 'tub', gx: 13, gy: 4 },
    { id: 'h_wc', def: 'toilet', gx: 12, gy: 5 },
    { id: 'h_bed', def: 'bed', gx: 12, gy: 7 },
    { id: 'h_desk', def: 'desk', gx: 10, gy: 10 },
    { id: 'h_spk', def: 'speakers', gx: 1, gy: 11 },
  ]
}

export function tileToScreen(plan: HousePlan, gx: number, gy: number, z = 0): [number, number] {
  return [plan.ox + (gx - gy) * (TILE_W / 2), plan.oy + (gx + gy) * (TILE_H / 2) - z]
}

export function canPlaceItem(plan: HousePlan, items: GridItem[], itemId: string, gx: number, gy: number): boolean {
  const it = items.find(i => i.id === itemId)
  if (!it) return false
  const def = FIXTURE_DEFS[it.def]
  if (gx < 0 || gy < 0 || gx + def.w > plan.gw || gy + def.d > plan.gd) return false
  for (const w of plan.walls) {
    if (w.axis === 'x') {
      if (gx < w.pos && gx + def.w > w.pos && gy < w.b && gy + def.d > w.a) return false
    } else if (gy < w.pos && gy + def.d > w.pos && gx < w.b && gx + def.w > w.a) {
      return false
    }
  }
  for (const o of items) {
    if (o.id === itemId) continue
    const od = FIXTURE_DEFS[o.def]
    if (gx < o.gx + od.w && gx + def.w > o.gx && gy < o.gy + od.d && gy + def.d > o.gy) return false
  }
  return true
}
