import type { RoomId } from '../catalog'
import type { Pt } from './core'
import type { SpriteKey } from './sprites'

export type HomeType = 'house' | 'apartment'
export type WallStyle = 'wall' | 'glass' | 'door'
export type TileRoom = 'empty' | 'living' | 'bedroom' | 'kitchen' | 'bath' | 'hall' | 'outdoor' | 'closet'
export type Facing = 'px' | 'nx' | 'py' | 'ny'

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
  backRightEnd: number
  outdoorKind: 'yard' | 'balcony'
  tiles: TileRoom[][]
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
  | 'aquarium'
  | 'avatar'
  | 'bed'
  | 'desk'
  | 'dresser'
  | 'twoDoorDresser'
  | 'table'
  | 'kitchenCounter'
  | 'fridge'
  | 'tub'
  | 'toilet'
  | 'vanity'
  | 'trashCan'
  | 'clothesRack'
  | 'storageBoxes'
  | 'planterBox'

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
  w?: number
  d?: number
  /** Facing direction in tile space: +x down-right, -x up-left, +y down-left, -y up-right. */
  facing?: Facing
  /** Optional variant hint (e.g. 'island' coffee bar or 'twoSeat' 2-chair table). */
  variant?: 'island' | 'main' | 'twoSeat'
}

const T_MAP: Record<string, TileRoom> = {
  e: 'empty',
  l: 'living',
  b: 'bedroom',
  k: 'kitchen',
  t: 'bath',
  h: 'hall',
  o: 'outdoor',
  c: 'closet',
}

const parseTiles = (rows: string[]): TileRoom[][] =>
  rows.map(r => [...r].map(ch => T_MAP[ch] ?? 'living'))

export interface SpotCoord {
  gx: number
  gy: number
  z: number
  room: RoomId
  /** Optional UI selectable zone key (e.g. 'patio' separates House rear deck from front porch 'outdoor'). */
  zone?: string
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
  aquarium: { name: 'Aquarium', w: 3, d: 2, kind: 'proc' },
  avatar: { name: 'Avatar', w: 1, d: 1, kind: 'sprite', sprKey: 'avatar', ax: -48, ay: -92 },
  bed: { name: 'Queen Bed', w: 3, d: 3, kind: 'proc' },
  desk: { name: 'Studio Desk', w: 2, d: 2, kind: 'proc' },
  dresser: { name: 'Small Dresser', w: 1, d: 1, kind: 'proc' },
  twoDoorDresser: { name: 'Two-Door Dresser', w: 2, d: 2, kind: 'proc' },
  table: { name: 'Patio Table', w: 2, d: 2, kind: 'proc' },
  kitchenCounter: { name: 'Kitchen Counter', w: 3, d: 1, kind: 'proc' },
  fridge: { name: 'Retro Fridge', w: 1, d: 1, kind: 'proc' },
  tub: { name: 'Bathtub', w: 2, d: 1, kind: 'proc' },
  toilet: { name: 'WC', w: 1, d: 1, kind: 'proc' },
  vanity: { name: 'Sink Vanity', w: 1, d: 1, kind: 'proc' },
  trashCan: { name: 'Trash Can', w: 1, d: 1, kind: 'proc' },
  clothesRack: { name: 'Clothes Rack', w: 2, d: 1, kind: 'proc' },
  storageBoxes: { name: 'Storage Boxes', w: 2, d: 1, kind: 'proc' },
  planterBox: { name: 'Planter Box', w: 1, d: 2, kind: 'proc' },
}

export const HOUSE_PLANS: Record<HomeType, HousePlan> = {
  // User-edited House — 29x25ft Plan (15×13) with Front Porch bottom-left + top-right Laundry/Patio terrace.
  house: {
    ox: 468,
    oy: 126,
    wallH: 68,
    gw: 15,
    gd: 13,
    backLeftEnd: 11,
    backRightEnd: 11,
    outdoorKind: 'yard',
    tiles: parseTiles([
      'kkkklllllhhoooo',
      'kkkklllllhhoooo',
      'kkkklllllhhoooo',
      'kkkklllllhhoooo',
      'kkkklllllhhbbbb'.replace(/b/g, 't'),
      'lllllllllhhbbbb'.replace(/b/g, 't'),
      'lllllllllhhbbbb'.replace(/b/g, 't'),
      'lllllllllbbbbbb',
      'lllllllllbbbbbb',
      'lllllllllbbbbbb',
      'lllllllllbbbbbb',
      'oooooohhhbbbbbb',
      'oooooohhhbbbbbb',
    ]),
    rooms: {
      living: {
        label: '🛋 ห้องนั่งเล่น',
        playable: true,
        poly: [
          [4, 0],
          [9, 0],
          [9, 11],
          [0, 11],
          [0, 5],
          [4, 5],
        ],
        focus: [4.5, 6.5],
      },
      kitchen: {
        label: '🍳 ครัว',
        playable: false,
        poly: [
          [0, 0],
          [4, 0],
          [4, 5],
          [0, 5],
        ],
        focus: [2, 2.5],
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
        label: '🚿 ห้องน้ำ',
        playable: false,
        poly: [
          [11, 4],
          [15, 4],
          [15, 7],
          [11, 7],
        ],
        focus: [13, 5.5],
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
        label: '🌿 หน้าบ้าน',
        playable: true,
        poly: [
          [0, 11],
          [6, 11],
          [6, 13],
          [0, 13],
        ],
        focus: [3, 12],
      },
      patio: {
        label: '🌿 สนามหลังบ้าน',
        playable: true,
        poly: [
          [11, 0],
          [15, 0],
          [15, 4],
          [11, 4],
        ],
        focus: [13, 2],
      },
    },
    walls: [
      { axis: 'x', pos: 15, a: 4, b: 5, style: 'wall', h: 14 },
      { axis: 'x', pos: 15, a: 5, b: 6, style: 'glass', h: 20 },
      { axis: 'x', pos: 15, a: 6, b: 10, style: 'wall', h: 14 },
      { axis: 'x', pos: 15, a: 10, b: 11, style: 'glass', h: 20 },
      { axis: 'x', pos: 15, a: 11, b: 13, style: 'wall', h: 14 },
      { axis: 'y', pos: 13, a: 6, b: 11, style: 'wall', h: 14 },
      { axis: 'y', pos: 13, a: 11, b: 13, style: 'glass', h: 20 },
      { axis: 'y', pos: 13, a: 13, b: 15, style: 'wall', h: 14 },
      { axis: 'y', pos: 11, a: 0, b: 2, style: 'wall', h: 14 },
      { axis: 'y', pos: 11, a: 2, b: 4, style: 'door', h: 4 },
      { axis: 'y', pos: 11, a: 4, b: 9, style: 'wall', h: 14 },
      { axis: 'x', pos: 6, a: 11, b: 13, style: 'wall', h: 14 },
      { axis: 'x', pos: 9, a: 0, b: 5, style: 'wall', h: 14 },
      { axis: 'x', pos: 9, a: 5, b: 7, style: 'door', h: 4 },
      { axis: 'x', pos: 9, a: 7, b: 11, style: 'wall', h: 14 },
      { axis: 'x', pos: 9, a: 11, b: 13, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 0, b: 1, style: 'wall', h: 14 },
      { axis: 'x', pos: 11, a: 1, b: 3, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 3, b: 4, style: 'wall', h: 14 },
      { axis: 'x', pos: 11, a: 4, b: 6, style: 'door', h: 4 },
      { axis: 'x', pos: 11, a: 6, b: 7, style: 'wall', h: 14 },
      { axis: 'y', pos: 4, a: 11, b: 15, style: 'wall', h: 14 },
      { axis: 'y', pos: 7, a: 9, b: 11, style: 'door', h: 4 },
      { axis: 'y', pos: 7, a: 11, b: 15, style: 'wall', h: 14 },
    ],
    windows: [
      { wall: 'left', gy0: 2, gy1: 4, z0: 22, z1: 50 },
      { wall: 'left', gy0: 6, gy1: 9, z0: 22, z1: 50 },
      { wall: 'back', gx0: 1, gx1: 3, z0: 24, z1: 50 },
      { wall: 'back', gx0: 5, gx1: 8, z0: 24, z1: 50 },
      { wall: 'back', gx0: 9, gx1: 11, z0: 24, z1: 50 },
    ],
    rugRect: [1.5, 5.5, 7.8, 10.2],
    deckRect: [0.1, 11.1, 5.9, 12.9],
    rail: { y: 13, x0: 0, x1: 6, x: 0, y0: 11, y1: 13 },
  },

  // User-edited Apartment — Studio (15.4×32.6ft, 8×16) with top-right balcony, sliding glass door & notched right edge.
  apartment: {
    ox: 572,
    oy: 124,
    wallH: 68,
    gw: 8,
    gd: 16,
    backLeftEnd: 16,
    backRightEnd: 5,
    outdoorKind: 'balcony',
    tiles: parseTiles([
      'bbbbbooo',
      'bbbbbooo',
      'bbbbbooo',
      'bbbbbooo',
      'llllllll',
      'llllllll',
      'llllllll',
      'llllllll',
      'llllllle',
      'kkkkkkke',
      'kkkkkkke',
      'kkkkkkke',
      'tttthhhe',
      'tttthhhe',
      'tttthhhe',
      'tttthhhe',
    ]),
    rooms: {
      living: {
        label: '🛋 สตูดิโอ & นั่งเล่น',
        playable: true,
        poly: [
          [0, 4],
          [8, 4],
          [8, 8],
          [7, 8],
          [7, 12],
          [0, 12],
        ],
        focus: [4, 7],
      },
      kitchen: {
        label: '🍳 ครัว',
        playable: false,
        poly: [
          [0, 9],
          [7, 9],
          [7, 12],
          [0, 12],
        ],
        focus: [3.5, 10.5],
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
          [5, 0],
          [5, 4],
          [0, 4],
        ],
        focus: [2.5, 2],
      },
      outdoor: {
        label: '🌿 ระเบียงห้อง',
        playable: true,
        poly: [
          [5, 0],
          [8, 0],
          [8, 4],
          [5, 4],
        ],
        focus: [6.5, 2],
      },
    },
    walls: [
      { axis: 'x', pos: 8, a: 4, b: 8, style: 'wall', h: 14 },
      { axis: 'y', pos: 8, a: 7, b: 8, style: 'wall', h: 14 },
      { axis: 'x', pos: 7, a: 8, b: 16, style: 'wall', h: 14 },
      { axis: 'y', pos: 16, a: 0, b: 5, style: 'wall', h: 14 },
      { axis: 'y', pos: 16, a: 5, b: 7, style: 'door', h: 4 },
      { axis: 'x', pos: 4, a: 12, b: 14, style: 'door', h: 4 },
      { axis: 'x', pos: 4, a: 14, b: 16, style: 'wall', h: 14 },
      { axis: 'y', pos: 12, a: 0, b: 5, style: 'wall', h: 14 },
      { axis: 'x', pos: 5, a: 0, b: 4, style: 'wall', h: 14 },
      { axis: 'x', pos: 5, a: 14, b: 15, style: 'door', h: 4 },
      { axis: 'x', pos: 5, a: 15, b: 16, style: 'wall', h: 14 },
      { axis: 'y', pos: 14, a: 4, b: 5, style: 'wall', h: 14 },
      { axis: 'y', pos: 4, a: 0, b: 2, style: 'wall', h: 14 },
      { axis: 'y', pos: 4, a: 2, b: 4, style: 'door', h: 4 },
      { axis: 'y', pos: 4, a: 4, b: 5, style: 'wall', h: 14 },
      { axis: 'y', pos: 4, a: 5, b: 7, style: 'glass', h: 20 },
      { axis: 'y', pos: 4, a: 7, b: 8, style: 'wall', h: 14 },
    ],
    windows: [{ wall: 'back', gx0: 3, gx1: 5, z0: 24, z1: 50 }],
    rugRect: [2.4, 4.6, 6.2, 8.4],
    deckRect: null,
    rail: { y: 0, x0: 5, x1: 8, x: 8, y0: 0, y1: 4 },
  },
}

/**
 * Per-home spot coordinates:
 * - House: 32 spots (4 playable zones × 8 stocked categories; 0 spots in kitchen/hall/bath/closet).
 * - Apartment: 24 spots across its 3 playable zones (living, bedroom, outdoor); patio spots are House-only.
 */
export const SPOT_COORDS: Record<HomeType, Record<string, SpotCoord>> = {
  house: {
    // living (ห้องนั่งเล่น)
    l_tv: { gx: 0.9, gy: 7.5, z: 22, room: 'living' },
    l_sofa: { gx: 5.0, gy: 7.5, z: 16, room: 'living' },
    l_wall: { gx: 0.5, gy: 5.0, z: 42, room: 'living' },
    l_floor: { gx: 6.0, gy: 4.0, z: 0, room: 'living' },
    l_scent: { gx: 2.8, gy: 7.5, z: 10, room: 'living' },
    l_clock: { gx: 4.2, gy: 1.2, z: 36, room: 'living' },
    l_shelf: { gx: 0.9, gy: 10.0, z: 34, room: 'living' },
    l_chair: { gx: 3.0, gy: 9.6, z: 0, room: 'living' },
    // bedroom (ห้องนอน)
    b_bedside: { gx: 11.5, gy: 7.6, z: 16, room: 'bedroom' },
    custom_18: { gx: 9.5, gy: 10.5, z: 12, room: 'bedroom' },
    b_window: { gx: 12.0, gy: 12.4, z: 18, room: 'bedroom' },
    b_vase: { gx: 10.6, gy: 8.8, z: 12, room: 'bedroom' },
    b_desk: { gx: 14.0, gy: 12.0, z: 22, room: 'bedroom' },
    b_wall: { gx: 13.5, gy: 7.2, z: 32, room: 'bedroom' },
    custom_16: { gx: 12.0, gy: 10.0, z: 12, room: 'bedroom' },
    b_chair: { gx: 10.2, gy: 12.0, z: 0, room: 'bedroom' },
    // outdoor (หน้าบ้าน)
    o_speaker: { gx: 0.7, gy: 11.5, z: 6, room: 'outdoor', zone: 'outdoor' },
    o_lamp: { gx: 1.9, gy: 11.5, z: 10, room: 'outdoor', zone: 'outdoor' },
    o_garden: { gx: 0.9, gy: 12.4, z: 4, room: 'outdoor', zone: 'outdoor' },
    o_vase: { gx: 2.3, gy: 12.4, z: 4, room: 'outdoor', zone: 'outdoor' },
    o_scent: { gx: 3.3, gy: 11.5, z: 8, room: 'outdoor', zone: 'outdoor' },
    o_clock: { gx: 4.6, gy: 11.4, z: 22, room: 'outdoor', zone: 'outdoor' },
    o_lights: { gx: 5.2, gy: 12.3, z: 10, room: 'outdoor', zone: 'outdoor' },
    custom_17: { gx: 3.8, gy: 12.4, z: 0, room: 'outdoor', zone: 'outdoor' },
    // patio (สนามหลังบ้าน)
    o_party: { gx: 14.0, gy: 1.0, z: 12, room: 'outdoor', zone: 'patio' },
    p_lamp: { gx: 13.0, gy: 0.8, z: 10, room: 'outdoor', zone: 'patio' },
    custom_20: { gx: 12.0, gy: 3.0, z: 12, room: 'outdoor', zone: 'patio' },
    p_vase: { gx: 12.8, gy: 2.2, z: 8, room: 'outdoor', zone: 'patio' },
    p_scent: { gx: 13.8, gy: 2.1, z: 8, room: 'outdoor', zone: 'patio' },
    p_clock: { gx: 11.4, gy: 1.8, z: 22, room: 'outdoor', zone: 'patio' },
    custom_14: { gx: 14.0, gy: 3.0, z: 12, room: 'outdoor', zone: 'patio' },
    custom_15: { gx: 12.0, gy: 1.0, z: 0, room: 'outdoor', zone: 'patio' },
  },
  apartment: {
    // living (สตูดิโอ & นั่งเล่น)
    l_tv: { gx: 6.9, gy: 6.4, z: 22, room: 'living' },
    l_sofa: { gx: 4.0, gy: 6.5, z: 16, room: 'living' },
    l_wall: { gx: 0.4, gy: 8.4, z: 36, room: 'living' },
    l_floor: { gx: 7.5, gy: 4.5, z: 0, room: 'living' },
    l_scent: { gx: 5.5, gy: 5.8, z: 10, room: 'living' },
    l_clock: { gx: 2.2, gy: 4.3, z: 32, room: 'living' },
    l_shelf: { gx: 0.9, gy: 6.8, z: 28, room: 'living' },
    l_chair: { gx: 5.4, gy: 7.6, z: 0, room: 'living' },
    // bedroom (มุมนอน)
    b_bedside: { gx: 3.5, gy: 1.0, z: 14, room: 'bedroom' },
    custom_18: { gx: 0.8, gy: 3.4, z: 12, room: 'bedroom' },
    b_window: { gx: 3.0, gy: 0.3, z: 24, room: 'bedroom' },
    b_vase: { gx: 2.4, gy: 3.3, z: 10, room: 'bedroom' },
    b_desk: { gx: 4.5, gy: 1.0, z: 22, room: 'bedroom' },
    b_wall: { gx: 0.3, gy: 1.4, z: 36, room: 'bedroom' },
    custom_16: { gx: 1.5, gy: 2.2, z: 12, room: 'bedroom' },
    b_chair: { gx: 4.1, gy: 2.8, z: 0, room: 'bedroom' },
    // outdoor (ระเบียงห้อง)
    o_speaker: { gx: 5.8, gy: 0.8, z: 8, room: 'outdoor' },
    o_lamp: { gx: 6.8, gy: 0.8, z: 10, room: 'outdoor' },
    o_garden: { gx: 6.5, gy: 1.5, z: 10, room: 'outdoor' },
    o_vase: { gx: 5.7, gy: 2.2, z: 8, room: 'outdoor' },
    o_scent: { gx: 6.5, gy: 2.6, z: 8, room: 'outdoor' },
    o_clock: { gx: 5.3, gy: 1.6, z: 22, room: 'outdoor' },
    o_lights: { gx: 7.2, gy: 1.8, z: 10, room: 'outdoor' },
    custom_17: { gx: 6.2, gy: 3.3, z: 0, room: 'outdoor' },
  },
}

export function defaultFixtures(homeType: HomeType): GridItem[] {
  if (homeType === 'apartment') {
    return [
      { id: 'a_bed', def: 'bed', gx: 0, gy: 0, w: 3, d: 3, facing: 'py' },
      { id: 'a_desk', def: 'desk', gx: 3, gy: 0, w: 2, d: 2, facing: 'py' },
      { id: 'a_plnt', def: 'planterBox', gx: 7, gy: 2, w: 1, d: 2, facing: 'nx' },
      { id: 'a_drsr', def: 'twoDoorDresser', gx: 0, gy: 4, w: 2, d: 2, facing: 'px' },
      { id: 'a_shelf2', def: 'shelf', gx: 0, gy: 6, w: 2, d: 2, facing: 'px' },
      { id: 'a_sofa', def: 'sofa', gx: 3, gy: 5, w: 2, d: 3, facing: 'px' },
      { id: 'a_tv', def: 'tv', gx: 6, gy: 5, w: 2, d: 3, facing: 'nx' },
      { id: 'a_cntr1', def: 'kitchenCounter', gx: 0, gy: 9, w: 3, d: 1, facing: 'py', variant: 'main' },
      { id: 'a_trsh', def: 'trashCan', gx: 3, gy: 9, w: 1, d: 1, facing: 'py' },
      { id: 'a_frdg', def: 'fridge', gx: 0, gy: 11, w: 1, d: 1, facing: 'ny' },
      { id: 'a_cntr2', def: 'kitchenCounter', gx: 1, gy: 11, w: 3, d: 1, facing: 'ny', variant: 'island' },
      { id: 'a_tbl', def: 'table', gx: 4, gy: 10, w: 2, d: 2, facing: 'py', variant: 'twoSeat' },
      { id: 'a_tub', def: 'tub', gx: 0, gy: 15, w: 2, d: 1, facing: 'ny' },
      { id: 'a_wc', def: 'toilet', gx: 0, gy: 12, w: 1, d: 1, facing: 'py' },
      { id: 'a_sink', def: 'vanity', gx: 2, gy: 12, w: 1, d: 1, facing: 'py' },
      { id: 'a_box', def: 'storageBoxes', gx: 4, gy: 15, w: 1, d: 1, facing: 'ny' },
    ]
  }
  return [
    { id: 'h_frdg', def: 'fridge', gx: 0, gy: 0, w: 1, d: 1, facing: 'px' },
    { id: 'h_cntr1', def: 'kitchenCounter', gx: 3, gy: 0, w: 1, d: 3, facing: 'nx', variant: 'island' },
    { id: 'h_trsh', def: 'trashCan', gx: 3, gy: 3, w: 1, d: 1, facing: 'px' },
    { id: 'h_cntr2', def: 'kitchenCounter', gx: 0, gy: 1, w: 1, d: 3, facing: 'px', variant: 'main' },
    { id: 'h_aqua', def: 'aquarium', gx: 5, gy: 0, w: 3, d: 2, facing: 'py' },
    { id: 'h_din', def: 'table', gx: 5, gy: 2, w: 2, d: 3, facing: 'py' },
    { id: 'h_tv', def: 'tv', gx: 0, gy: 6, w: 2, d: 3, facing: 'px' },
    { id: 'h_shelf', def: 'shelf', gx: 0, gy: 9, w: 2, d: 2, facing: 'px' },
    { id: 'h_sofa', def: 'sofa', gx: 4, gy: 6, w: 2, d: 3, facing: 'nx' },
    { id: 'h_tub', def: 'tub', gx: 13, gy: 4, w: 2, d: 1, facing: 'py' },
    { id: 'h_wc', def: 'toilet', gx: 12, gy: 4, w: 1, d: 1, facing: 'py' },
    { id: 'h_sink', def: 'vanity', gx: 11, gy: 6, w: 1, d: 1, facing: 'px' },
    { id: 'h_drsr', def: 'dresser', gx: 11, gy: 7, w: 1, d: 1, facing: 'py' },
    { id: 'h_bed', def: 'bed', gx: 12, gy: 7, w: 3, d: 3, facing: 'py' },
    { id: 'h_desk', def: 'desk', gx: 13, gy: 11, w: 2, d: 2, facing: 'nx' },
    { id: 'h_rack', def: 'clothesRack', gx: 6, gy: 11, w: 2, d: 1, facing: 'py' },
    { id: 'h_boxes', def: 'storageBoxes', gx: 6, gy: 12, w: 2, d: 1, facing: 'py' },
  ]
}

export function tileToScreen(plan: HousePlan, gx: number, gy: number, z = 0): [number, number] {
  return [plan.ox + (gx - gy) * (TILE_W / 2), plan.oy + (gx + gy) * (TILE_H / 2) - z]
}

export function itemFootprint(it: GridItem): { w: number; d: number } {
  const def = FIXTURE_DEFS[it.def]
  return { w: it.w ?? def.w, d: it.d ?? def.d }
}

export function canPlaceItem(plan: HousePlan, items: GridItem[], itemId: string, gx: number, gy: number): boolean {
  const it = items.find(i => i.id === itemId)
  if (!it) return false
  const { w, d } = itemFootprint(it)
  if (gx < 0 || gy < 0 || gx + w > plan.gw || gy + d > plan.gd) return false
  for (let ty = gy; ty < gy + d; ty++) {
    for (let tx = gx; tx < gx + w; tx++) {
      if (plan.tiles[ty]?.[tx] === 'empty') return false
    }
  }
  for (const wall of plan.walls) {
    if (wall.axis === 'x') {
      if (gx < wall.pos && gx + w > wall.pos && gy < wall.b && gy + d > wall.a) return false
    } else if (gy < wall.pos && gy + d > wall.pos && gx < wall.b && gx + w > wall.a) {
      return false
    }
  }
  for (const o of items) {
    if (o.id === itemId) continue
    const od = itemFootprint(o)
    if (gx < o.gx + od.w && gx + w > o.gx && gy < o.gy + od.d && gy + d > o.gy) return false
  }
  return true
}
