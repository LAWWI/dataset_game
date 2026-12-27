import { hexRgb, rgbHex, type Mood, type PaletteName, type ThemeStyle } from './core'

export interface PixelPalette {
  priT: [string, string]
  priM: [string, string]
  priD: [string, string]
  priHi: string
  accT: [string, string]
  accM: [string, string]
  accD: [string, string]
  secT: [string, string]
  secM: [string, string]
  secD: [string, string]
  woodL: [string, string]
  woodM: [string, string]
  woodD: [string, string]
  grain: string
  shadow: string
  lamp: [string, string, string]
  lampOn: boolean
  beam: string
  beamAir: string
  led: string
  partyLed: [string, string, string]
  screenOn: boolean
  swatches: string[]
}

export interface RoomPalette {
  wallL: [string, string]
  wallR: [string, string]
  stripe: string
  trim: string
  cap: string
  floorL: [string, string]
  floorL2: [string, string]
  floorB: [string, string]
  floorB2: [string, string]
  floorK: [string, string]
  bathA: string
  bathB: string
  tileLine: string
  grass: [string, string]
  deck: [string, string]
  deck2: [string, string]
  tile: [string, string]
  slab: string
  ao: string
  win: [string, string]
  glass: [string, string]
  curt: [string, string]
  fringe: string
  bg: string
}

export const ITEM_COLOR_SWATCHES: readonly { id: string; label: string; hex: string }[] = [
  { id: 'orig', label: 'สีเดิม', hex: '' },
  { id: 'black', label: 'ดำ', hex: '#2e2b36' },
  { id: 'cream', label: 'ครีม', hex: '#f2e6d5' },
  { id: 'pink', label: 'ชมพู', hex: '#f08aa8' },
  { id: 'coral', label: 'คอรัล', hex: '#e86f58' },
  { id: 'teal', label: 'ทีล', hex: '#299ead' },
  { id: 'matcha', label: 'มัทฉะ', hex: '#58bd78' },
  { id: 'gold', label: 'ทอง', hex: '#e5b23a' },
]

export function getPalette(palName: PaletteName, mood: Mood): PixelPalette {
  const base =
    palName === 'matcha'
      ? {
          priT: ['#aef2b5', '#58bd78'] as [string, string],
          priM: ['#3e9c63', '#29704c'] as [string, string],
          priD: ['#256345', '#174231'] as [string, string],
          priHi: '#d8ffd9',
          accT: ['#fff0b8', '#f2bd52'] as [string, string],
          accM: ['#d99630', '#a86b1e'] as [string, string],
          accD: ['#8f5519', '#613814'] as [string, string],
          secT: ['#ffb89c', '#eb755b'] as [string, string],
          secM: ['#cc5341', '#993730'] as [string, string],
          secD: ['#852e2b', '#591e20'] as [string, string],
          woodL: ['#f0c994', '#cfa06b'] as [string, string],
          woodM: ['#b5824e', '#8c5e38'] as [string, string],
          woodD: ['#784d2e', '#523220'] as [string, string],
          grain: '#613d25',
          swatches: ['#58bd78', '#f2bd52', '#eb755b', '#b5824e', '#fff5dc'],
        }
      : palName === 'plum'
        ? {
            priT: ['#f5a6c8', '#cf6496'] as [string, string],
            priM: ['#a84678', '#7d305c'] as [string, string],
            priD: ['#69274f', '#471a38'] as [string, string],
            priHi: '#ffd6e9',
            accT: ['#ffda8a', '#f79f40'] as [string, string],
            accM: ['#d4772c', '#9e5120'] as [string, string],
            accD: ['#87401a', '#592914'] as [string, string],
            secT: ['#94e3f2', '#42adc9'] as [string, string],
            secM: ['#2e85a6', '#1e5c7a'] as [string, string],
            secD: ['#1b4d69', '#11334a'] as [string, string],
            woodL: ['#c9876d', '#9c5f50'] as [string, string],
            woodM: ['#854c43', '#5c3133'] as [string, string],
            woodD: ['#4f282c', '#331922'] as [string, string],
            grain: '#3d1e24',
            swatches: ['#cf6496', '#f79f40', '#42adc9', '#854c43', '#ffe9d6'],
          }
        : palName === 'pink'
          ? {
              priT: ['#ffc2d4', '#f28cab'] as [string, string],
              priM: ['#d96688', '#b04569'] as [string, string],
              priD: ['#8c3253', '#611e39'] as [string, string],
              priHi: '#ffe6ee',
              accT: ['#fff2c4', '#f7c963'] as [string, string],
              accM: ['#dba13d', '#ab7624'] as [string, string],
              accD: ['#8a5a18', '#5c3810'] as [string, string],
              secT: ['#d9f2ee', '#91d6cf'] as [string, string],
              secM: ['#5cb5ad', '#3b8c87'] as [string, string],
              secD: ['#2b6b6b', '#1b474a'] as [string, string],
              woodL: ['#f7d9d0', '#debaaf'] as [string, string],
              woodM: ['#c4958c', '#996e6b'] as [string, string],
              woodD: ['#785152', '#523438'] as [string, string],
              grain: '#634044',
              swatches: ['#f28cab', '#f7c963', '#91d6cf', '#c4958c', '#fff2f5'],
            }
          : palName === 'black'
            ? {
                priT: ['#666270', '#4a4654'] as [string, string],
                priM: ['#3a3642', '#292630'] as [string, string],
                priD: ['#211e26', '#16141a'] as [string, string],
                priHi: '#9e9aa8',
                accT: ['#f0e6d5', '#c9baa3'] as [string, string],
                accM: ['#9e8f7b', '#756858'] as [string, string],
                accD: ['#574c40', '#383029'] as [string, string],
                secT: ['#ffd494', '#e09a4a'] as [string, string],
                secM: ['#b87430', '#875020'] as [string, string],
                secD: ['#663a18', '#422410'] as [string, string],
                woodL: ['#947f70', '#705e54'] as [string, string],
                woodM: ['#5c4c45', '#403431'] as [string, string],
                woodD: ['#332928', '#21191a'] as [string, string],
                grain: '#2b2224',
                swatches: ['#3a3642', '#c9baa3', '#e09a4a', '#5c4c45', '#f0e6d5'],
              }
            : {
                priT: ['#6ee8e6', '#3ac2c9'] as [string, string],
                priM: ['#299ead', '#1b768c'] as [string, string],
                priD: ['#1c6c82', '#124b61'] as [string, string],
                priHi: '#aafff5',
                accT: ['#ffef8a', '#ffca3d'] as [string, string],
                accM: ['#f0a822', '#c77e14'] as [string, string],
                accD: ['#bd7512', '#8f520d'] as [string, string],
                secT: ['#ffb09e', '#ff7566'] as [string, string],
                secM: ['#ed534c', '#bd353a'] as [string, string],
                secD: ['#ad3237', '#7d2029'] as [string, string],
                woodL: ['#f5b473', '#d98f50'] as [string, string],
                woodM: ['#bf7241', '#944f2c'] as [string, string],
                woodD: ['#85452a', '#5e2e1e'] as [string, string],
                grain: '#693420',
                swatches: ['#299ead', '#ffca3d', '#ff7566', '#bf7241', '#fff8e8'],
              }

  if (mood === 'night') {
    const nt = (pair: [string, string]): [string, string] => mixPair(pair, '#221a42', 0.4)
    return {
      ...base,
      priT: nt(base.priT),
      priM: nt(base.priM),
      priD: nt(base.priD),
      priHi: mixHex(base.priHi, '#6a6399', 0.4),
      accT: nt(base.accT),
      accM: nt(base.accM),
      accD: nt(base.accD),
      secT: nt(base.secT),
      secM: nt(base.secM),
      secD: nt(base.secD),
      woodL: nt(base.woodL),
      woodM: nt(base.woodM),
      woodD: nt(base.woodD),
      grain: mixHex(base.grain, '#1a1230', 0.4),
      shadow: '#120c26',
      lamp: ['#fff3ad', '#ff9d42', '#cc5f2e'],
      lampOn: true,
      beam: '#ffb36b',
      beamAir: '#593b6b',
      led: '#58f2e8',
      partyLed: ['#ff789e', '#ffe66b', '#5cf7ed'],
      screenOn: true,
    }
  }
  if (mood === 'golden') {
    const gt = (pair: [string, string]): [string, string] => mixPair(pair, '#ffaa63', 0.22)
    return {
      ...base,
      priT: gt(base.priT),
      priM: gt(base.priM),
      priD: gt(base.priD),
      priHi: mixHex(base.priHi, '#ffdca8', 0.24),
      accT: gt(base.accT),
      accM: gt(base.accM),
      accD: gt(base.accD),
      secT: gt(base.secT),
      secM: gt(base.secM),
      secD: gt(base.secD),
      woodL: gt(base.woodL),
      woodM: gt(base.woodM),
      woodD: gt(base.woodD),
      grain: mixHex(base.grain, '#5e2c1f', 0.22),
      shadow: '#271530',
      lamp: ['#fff7b8', '#ffa440', '#d4662c'],
      lampOn: true,
      beam: '#ffe099',
      beamAir: '#9e6869',
      led: '#78ffe8',
      partyLed: ['#ff947a', '#ffef78', '#78f5ff'],
      screenOn: true,
    }
  }
  return {
    ...base,
    shadow: '#9e847b',
    lamp: ['#fff8bd', '#ffc233', '#d4821a'],
    lampOn: false,
    beam: '#ffe5a3',
    beamAir: '#f5dfc2',
    led: '#4cd9c4',
    partyLed: ['#ff8a7a', '#ffd24d', '#5cd6e6'],
    screenOn: false,
  }
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexRgb(a)
  const [r2, g2, b2] = hexRgb(b)
  return rgbHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}

function mixPair(pair: [string, string], target: string, t: number): [string, string] {
  return [mixHex(pair[0], target, t), mixHex(pair[1], target, t)]
}

/** Tints the entire house/apartment (walls, trim, floors, tiles, curtains, slab & bg) to match the chosen color-base theme. */
function tintRoomPalette(rp: RoomPalette, palName: PaletteName, mood: Mood): RoomPalette {
  if (palName === 'teal') return rp
  const night = mood === 'night'
  const golden = mood === 'golden'

  if (palName === 'pink') {
    const wallT = night ? '#6e3554' : golden ? '#f2adc0' : '#ffd1df'
    const wallS = night ? '#592844' : golden ? '#e090a8' : '#f2b8cb'
    const trimT = night ? '#2e1222' : golden ? '#6e2e49' : '#8a3d5e'
    const floorT = night ? '#6e4054' : golden ? '#d998a3' : '#e8bfcc'
    const deckT = night ? '#5e3247' : golden ? '#ad6678' : '#cf8a9f'
    return {
      ...rp,
      wallL: mixPair(rp.wallL, wallT, 0.72),
      wallR: mixPair(rp.wallR, wallS, 0.72),
      stripe: mixHex(rp.stripe, night ? '#4a1f38' : '#e69ab5', 0.75),
      trim: mixHex(rp.trim, trimT, 0.78),
      cap: mixHex(rp.cap, trimT, 0.74),
      floorL: mixPair(rp.floorL, floorT, 0.56),
      floorL2: mixPair(rp.floorL2, mixHex(floorT, '#3d1c2b', 0.14), 0.56),
      floorB: mixPair(rp.floorB, wallT, 0.52),
      floorB2: mixPair(rp.floorB2, wallS, 0.52),
      floorK: mixPair(rp.floorK, night ? '#5e4052' : '#ffe3ec', 0.62),
      bathA: mixHex(rp.bathA, night ? '#8c4b6e' : '#f5a6c2', 0.78),
      bathB: mixHex(rp.bathB, night ? '#5c314b' : '#fff2f7', 0.7),
      tileLine: mixHex(rp.tileLine, trimT, 0.55),
      deck: mixPair(rp.deck, deckT, 0.62),
      deck2: mixPair(rp.deck2, mixHex(deckT, '#3b1929', 0.15), 0.62),
      slab: mixHex(rp.slab, trimT, 0.72),
      ao: mixHex(rp.ao, night ? '#1f0b17' : '#783c59', 0.72),
      curt: mixPair(rp.curt, night ? '#a63865' : '#eb6c99', 0.8),
      fringe: mixHex(rp.fringe, '#fff2f7', 0.6),
      bg: mixHex(rp.bg, night ? '#261121' : golden ? '#e8b3c2' : '#f7dce5', 0.68),
    }
  }

  if (palName === 'black') {
    const wallT = night ? '#24212b' : golden ? '#4f4a57' : '#5e5a69'
    const wallS = night ? '#1a1821' : golden ? '#3d3945' : '#4a4754'
    const trimT = night ? '#110f14' : '#1f1c24'
    const floorT = night ? '#2b2833' : golden ? '#52494d' : '#4a4652'
    const floorD = night ? '#211f29' : golden ? '#423a3f' : '#3a3742'
    return {
      ...rp,
      wallL: mixPair(rp.wallL, wallT, 0.84),
      wallR: mixPair(rp.wallR, wallS, 0.84),
      stripe: mixHex(rp.stripe, night ? '#16141c' : '#383440', 0.86),
      trim: mixHex(rp.trim, trimT, 0.88),
      cap: mixHex(rp.cap, trimT, 0.85),
      floorL: mixPair(rp.floorL, floorT, 0.78),
      floorL2: mixPair(rp.floorL2, floorD, 0.78),
      floorB: mixPair(rp.floorB, '#3d3947', 0.76),
      floorB2: mixPair(rp.floorB2, '#2e2b36', 0.76),
      floorK: mixPair(rp.floorK, night ? '#302d38' : '#696573', 0.8),
      bathA: mixHex(rp.bathA, night ? '#292730' : '#45424f', 0.85),
      bathB: mixHex(rp.bathB, night ? '#474452' : '#c9c6d1', 0.78),
      tileLine: mixHex(rp.tileLine, trimT, 0.78),
      deck: mixPair(rp.deck, night ? '#29252e' : '#4f4a54', 0.78),
      deck2: mixPair(rp.deck2, night ? '#1e1b24' : '#3e3a42', 0.78),
      slab: mixHex(rp.slab, '#141218', 0.88),
      ao: '#0f0d12',
      curt: mixPair(rp.curt, night ? '#1f1c26' : '#383440', 0.85),
      fringe: mixHex(rp.fringe, '#d4cdc5', 0.72),
      bg: mixHex(rp.bg, night ? '#121017' : golden ? '#332d38' : '#2d2a33', 0.82),
    }
  }

  if (palName === 'matcha') {
    const wallT = night ? '#334d3d' : golden ? '#cbd4a9' : '#d6ebd1'
    const wallS = night ? '#263d30' : golden ? '#b4bd95' : '#bed9b8'
    const trimT = night ? '#192b21' : '#3d543a'
    const floorT = night ? '#4c5e4b' : golden ? '#c2b588' : '#c9c79b'
    return {
      ...rp,
      wallL: mixPair(rp.wallL, wallT, 0.65),
      wallR: mixPair(rp.wallR, wallS, 0.65),
      stripe: mixHex(rp.stripe, night ? '#22382c' : '#a8c9a1', 0.65),
      trim: mixHex(rp.trim, trimT, 0.68),
      cap: mixHex(rp.cap, trimT, 0.64),
      floorL: mixPair(rp.floorL, floorT, 0.42),
      floorL2: mixPair(rp.floorL2, mixHex(floorT, '#2b3824', 0.14), 0.42),
      floorB: mixPair(rp.floorB, wallT, 0.42),
      floorB2: mixPair(rp.floorB2, wallS, 0.42),
      floorK: mixPair(rp.floorK, night ? '#3c4d3e' : '#e8f0dc', 0.56),
      bathA: mixHex(rp.bathA, night ? '#3c6e58' : '#85c49b', 0.68),
      bathB: mixHex(rp.bathB, night ? '#2a4538' : '#f2faf0', 0.58),
      tileLine: mixHex(rp.tileLine, trimT, 0.45),
      slab: mixHex(rp.slab, trimT, 0.62),
      ao: mixHex(rp.ao, night ? '#101f17' : '#4a6144', 0.6),
      curt: mixPair(rp.curt, night ? '#346949' : '#5aa673', 0.72),
      bg: mixHex(rp.bg, night ? '#16241d' : golden ? '#cfd1ad' : '#dce8d5', 0.6),
    }
  }

  // plum
  const wallT = night ? '#4a2e59' : golden ? '#cca1c7' : '#e3c8eb'
  const wallS = night ? '#3b2447' : golden ? '#b58bb3' : '#d0b0db'
  const trimT = night ? '#241230' : '#4d2654'
  const floorT = night ? '#573d5e' : golden ? '#b88ea3' : '#c9acc7'
  return {
    ...rp,
    wallL: mixPair(rp.wallL, wallT, 0.65),
    wallR: mixPair(rp.wallR, wallS, 0.65),
    stripe: mixHex(rp.stripe, night ? '#341f40' : '#bf9cc9', 0.65),
    trim: mixHex(rp.trim, trimT, 0.68),
    cap: mixHex(rp.cap, trimT, 0.64),
    floorL: mixPair(rp.floorL, floorT, 0.42),
    floorL2: mixPair(rp.floorL2, mixHex(floorT, '#2e1836', 0.14), 0.42),
    floorB: mixPair(rp.floorB, wallT, 0.44),
    floorB2: mixPair(rp.floorB2, wallS, 0.44),
    floorK: mixPair(rp.floorK, night ? '#473652' : '#f2e4f5', 0.56),
    bathA: mixHex(rp.bathA, night ? '#6e4582' : '#b88ad1', 0.68),
    bathB: mixHex(rp.bathB, night ? '#3c264a' : '#f8f0fc', 0.58),
    tileLine: mixHex(rp.tileLine, trimT, 0.45),
    slab: mixHex(rp.slab, trimT, 0.62),
    ao: mixHex(rp.ao, night ? '#170b21' : '#573261', 0.62),
    curt: mixPair(rp.curt, night ? '#82316b' : '#b05698', 0.72),
    bg: mixHex(rp.bg, night ? '#1d1129' : golden ? '#cfb0c9' : '#e4d5eb', 0.6),
  }
}

function baseRoomPal(mood: Mood, theme: ThemeStyle): RoomPalette {
  if (theme === 'retro') {
    if (mood === 'night') {
      return {
        wallL: ['#3b4b7a', '#29355c'],
        wallR: ['#34426e', '#222b4d'],
        stripe: '#46598f',
        trim: '#1e1b33',
        cap: '#24223d',
        floorL: ['#667099', '#4c5578'],
        floorL2: ['#576085', '#404869'],
        floorB: ['#5c527a', '#433b5c'],
        floorB2: ['#4e4569', '#38314f'],
        floorK: ['#697087', '#4e5469'],
        bathA: '#3e788f',
        bathB: '#5d8fa3',
        tileLine: '#2e344d',
        grass: ['#34695c', '#214d45'],
        deck: ['#6b4844', '#4a3133'],
        deck2: ['#5c3d3b', '#3f282b'],
        tile: ['#634d5e', '#473647'],
        slab: '#18162b',
        ao: '#121226',
        win: ['#282f6b', '#61569e'],
        glass: ['#4a6b96', '#2c4166'],
        curt: ['#d95569', '#9c3348'],
        fringe: '#fff0d6',
        bg: '#1a1833',
      }
    }
    if (mood === 'golden') {
      return {
        wallL: ['#ffe6a8', '#e8b878'],
        wallR: ['#c2e3f0', '#8fb8cf'],
        stripe: '#f5cf82',
        trim: '#4d3347',
        cap: '#573a4f',
        floorL: ['#e0a462', '#bd8042'],
        floorL2: ['#cf9252', '#ab6e35'],
        floorB: ['#c9b2db', '#a38ab8'],
        floorB2: ['#ba9fcd', '#947aa8'],
        floorK: ['#f0d9ad', '#d1b586'],
        bathA: '#6ab8d4',
        bathB: '#f2e8dc',
        tileLine: '#7d4c2a',
        grass: ['#66bd75', '#3e8c58'],
        deck: ['#ab6844', '#7a4530'],
        deck2: ['#995a3a', '#693927'],
        tile: ['#c78d7a', '#996057'],
        slab: '#3d2536',
        ao: '#52303b',
        win: ['#ffd98a', '#ff8f70'],
        glass: ['#ffdfb8', '#d9988c'],
        curt: ['#ff6e6e', '#c93e47'],
        fringe: '#fff7e0',
        bg: '#f2cfa7',
      }
    }
    return {
      wallL: ['#fff0bd', '#fae096'],
      wallR: ['#c7ebfc', '#9ed5f0'],
      stripe: '#ffdf85',
      trim: '#4f3a5c',
      cap: '#5c4469',
      floorL: ['#f0be78', '#d99d57'],
      floorL2: ['#e0ab65', '#c98b47'],
      floorB: ['#d9c7ed', '#bfa8db'],
      floorB2: ['#ccb7e0', '#b096cc'],
      floorK: ['#fff2cc', '#ebd9a4'],
      bathA: '#78d4e8',
      bathB: '#ffffff',
      tileLine: '#9c6838',
      grass: ['#78db83', '#49b561'],
      deck: ['#cf8d53', '#a36436'],
      deck2: ['#bd7d48', '#8f552d'],
      tile: ['#e6b8a2', '#c98f79'],
      slab: '#5c3f4d',
      ao: '#735a66',
      win: ['#8ce0ff', '#f2fcff'],
      glass: ['#b8ebfc', '#8ac9e3'],
      curt: ['#ff6f61', '#d94545'],
      fringe: '#fff9eb',
      bg: '#dfeef5',
    }
  }

  if (theme === 'lofi') {
    if (mood === 'night') {
      return {
        wallL: ['#3b3054', '#251d38'],
        wallR: ['#322847', '#1e1730'],
        stripe: '#32284a',
        trim: '#170f24',
        cap: '#1d142b',
        floorL: ['#5c3d3e', '#422a2f'],
        floorL2: ['#4f3336', '#382229'],
        floorB: ['#4c3b57', '#352840'],
        floorB2: ['#40314a', '#2c2136'],
        floorK: ['#524454', '#392f3d'],
        bathA: '#365866',
        bathB: '#4f7180',
        tileLine: '#26151c',
        grass: ['#29524c', '#193836'],
        deck: ['#4f3233', '#362024'],
        deck2: ['#42282a', '#2b191d'],
        tile: ['#4f3c4a', '#362836'],
        slab: '#120c1c',
        ao: '#0d0817',
        win: ['#1a1e47', '#4d3573'],
        glass: ['#3f5a80', '#243657'],
        curt: ['#7d2d5c', '#4f1b40'],
        fringe: '#d4a89e',
        bg: '#120b1c',
      }
    }
    if (mood === 'golden') {
      return {
        wallL: ['#594163', '#3d2b4a'],
        wallR: ['#4c3757', '#33233f'],
        stripe: '#4f3959',
        trim: '#241326',
        cap: '#2e1930',
        floorL: ['#8a5248', '#693a38'],
        floorL2: ['#78453e', '#572e2f'],
        floorB: ['#6e4f69', '#4f364d'],
        floorB2: ['#5e425b', '#422c40'],
        floorK: ['#785c5e', '#574045'],
        bathA: '#4e7885',
        bathB: '#859ca3',
        tileLine: '#3d1f24',
        grass: ['#42735c', '#295242'],
        deck: ['#6b3e38', '#4a2827'],
        deck2: ['#5c3430', '#3d2020'],
        tile: ['#704c52', '#52343d'],
        slab: '#211326',
        ao: '#1c0f24',
        win: ['#ffbd78', '#b5556e'],
        glass: ['#bd858a', '#7d4f63'],
        curt: ['#a83b6e', '#6e244d'],
        fringe: '#f2cbb8',
        bg: '#261830',
      }
    }
    return {
      wallL: ['#594e73', '#403657'],
      wallR: ['#4d4366', '#362e4d'],
      stripe: '#4f4569',
      trim: '#261d36',
      cap: '#302542',
      floorL: ['#8f6457', '#704c45'],
      floorL2: ['#7d554a', '#5e3e3a'],
      floorB: ['#735e78', '#57445c'],
      floorB2: ['#645069', '#4a394f'],
      floorK: ['#7d6c75', '#5e5059'],
      bathA: '#548291',
      bathB: '#9fb3ba',
      tileLine: '#422a2a',
      grass: ['#49826b', '#2f5e4e'],
      deck: ['#704c45', '#4f3331'],
      deck2: ['#61403b', '#422a29'],
      tile: ['#755a66', '#57404c'],
      slab: '#261c36',
      ao: '#241933',
      win: ['#8ab8e8', '#d4c4ed'],
      glass: ['#9ab8d4', '#6b85a6'],
      curt: ['#9c3f6e', '#69284f'],
      fringe: '#f2d6c4',
      bg: '#2d253d',
    }
  }

  // Default: Cozy Japandi / Mid-Century Home
  if (mood === 'night') {
    return {
      wallL: ['#4e3e5e', '#362945'],
      wallR: ['#423452', '#2c223b'],
      stripe: '#433554',
      trim: '#291a26',
      cap: '#301f2d',
      floorL: ['#7d5a48', '#634538'],
      floorL2: ['#6e4e3e', '#543a2f'],
      floorB: ['#69526b', '#4f3c54'],
      floorB2: ['#5c475e', '#433247'],
      floorK: ['#7d6459', '#614c45'],
      bathA: '#477382',
      bathB: '#60899c',
      tileLine: '#4a3128',
      grass: ['#3b695e', '#264d47'],
      deck: ['#6e4844', '#4f3133'],
      deck2: ['#5e3c3a', '#42282b'],
      tile: ['#69505e', '#4f3a4a'],
      slab: '#221936',
      ao: '#170f21',
      win: ['#252957', '#564580'],
      glass: ['#4c6b94', '#2d4369'],
      curt: ['#87474e', '#592c36'],
      fringe: '#d4b998',
      bg: '#1f1629',
    }
  }
  if (mood === 'golden') {
    return {
      wallL: ['#ffdfbe', '#e3b18f'],
      wallR: ['#f0c7ab', '#cc967a'],
      stripe: '#f5ccad',
      trim: '#5c382e',
      cap: '#694136',
      floorL: ['#d99c62', '#ba7e4a'],
      floorL2: ['#c98c55', '#a86f40'],
      floorB: ['#c49a94', '#9e7474'],
      floorB2: ['#b58b86', '#8f6768'],
      floorK: ['#dbc0a4', '#ba9c82'],
      bathA: '#7ea8b5',
      bathB: '#e3cfbe',
      tileLine: '#8a5432',
      grass: ['#73ad6e', '#4a8057'],
      deck: ['#a66544', '#754230'],
      deck2: ['#94583b', '#663829'],
      tile: ['#c28d7e', '#94625d'],
      slab: '#40253b',
      ao: '#4a2a2e',
      win: ['#ffd994', '#e3826b'],
      glass: ['#ffe2b8', '#d99a8c'],
      curt: ['#cf6f5f', '#9c4b44'],
      fringe: '#fff0d6',
      bg: '#e8c29e',
    }
  }
  return {
    wallL: ['#fcf4e6', '#ebd9c0'],
    wallR: ['#f2e5d2', '#dcc8ad'],
    stripe: '#e8dac5',
    trim: '#6e4938',
    cap: '#785240',
    floorL: ['#e6bc85', '#cf9e65'],
    floorL2: ['#d9ad75', '#c28f57'],
    floorB: ['#dfd0c0', '#c7b6a7'],
    floorB2: ['#d1c1b2', '#b8a799'],
    floorK: ['#f0e2ce', '#d9c6ad'],
    bathA: '#98d9db',
    bathB: '#fffcf5',
    tileLine: '#a17347',
    grass: ['#92e08b', '#5cb865'],
    deck: ['#cf9159', '#a3673c'],
    deck2: ['#bd804c', '#8f5832'],
    tile: ['#e3bfa8', '#c7967f'],
    slab: '#6e4e44',
    ao: '#8c6d56',
    win: ['#a3e6ff', '#f0fcff'],
    glass: ['#b8ebfc', '#8ac9e3'],
    curt: ['#db846b', '#b05c4a'],
    fringe: '#fff8eb',
    bg: '#efe0c8',
  }
}

export function roomPal(mood: Mood, theme: ThemeStyle = 'japandi', palName: PaletteName = 'teal'): RoomPalette {
  return tintRoomPalette(baseRoomPal(mood, theme), palName, mood)
}
