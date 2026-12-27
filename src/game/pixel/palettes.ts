import type { Mood, PaletteName } from './core'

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
  cap: string
  floorL: [string, string]
  floorB: [string, string]
  floorK: [string, string]
  bathA: string
  bathB: string
  tileLine: string
  grass: [string, string]
  deck: [string, string]
  tile: [string, string]
  slab: string
  win: [string, string]
  glass: [string, string]
}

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
    return {
      ...base,
      shadow: '#120c26',
      woodL: ['#a86852', '#874d44'],
      woodM: ['#78423d', '#542c33'],
      woodD: ['#4c262f', '#301824'],
      grain: '#381c26',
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
    return {
      ...base,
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

export function roomPal(mood: Mood): RoomPalette {
  if (mood === 'night') {
    return {
      wallL: ['#463b6e', '#2c244a'],
      wallR: ['#39305e', '#221c3d'],
      cap: '#1f1733',
      floorL: ['#7d5852', '#634342'],
      floorB: ['#695270', '#4f3c59'],
      floorK: ['#82645a', '#664d47'],
      bathA: '#477382',
      bathB: '#60899c',
      tileLine: '#4d363a',
      grass: ['#3b695e', '#264d47'],
      deck: ['#6e4844', '#4f3133'],
      tile: ['#69505e', '#4f3a4a'],
      slab: '#221936',
      win: ['#262959', '#5e4a87'],
      glass: ['#4c6b94', '#2d4369'],
    }
  }
  if (mood === 'golden') {
    return {
      wallL: ['#ffd9b8', '#dba78c'],
      wallR: ['#e8b79f', '#bd8778'],
      cap: '#523047',
      floorL: ['#cc9166', '#a86e4e'],
      floorB: ['#ba8f8c', '#946a70'],
      floorK: ['#d4aa8c', '#b08770'],
      bathA: '#7ea8b5',
      bathB: '#e3cfbe',
      tileLine: '#7a4c39',
      grass: ['#73ad6e', '#4a8057'],
      deck: ['#a66544', '#754230'],
      tile: ['#c28d7e', '#94625d'],
      slab: '#40253b',
      win: ['#ffcf8a', '#d9756c'],
      glass: ['#ffe2b8', '#d99a8c'],
    }
  }
  return {
    wallL: ['#fff3e3', '#ebd6bc'],
    wallR: ['#f2e2ce', '#dbc4a9'],
    cap: '#704f46',
    floorL: ['#e8c18e', '#cf9f6d'],
    floorB: ['#dbcab9', '#c4b1a3'],
    floorK: ['#f0dfc8', '#d9c4ab'],
    bathA: '#98d9db',
    bathB: '#fffcf5',
    tileLine: '#b08258',
    grass: ['#92e08b', '#5cb865'],
    deck: ['#cf9159', '#a3673c'],
    tile: ['#e3bfa8', '#c7967f'],
    slab: '#6e4e44',
    win: ['#a3e6ff', '#ebfbff'],
    glass: ['#b8ebfc', '#8ac9e3'],
  }
}
