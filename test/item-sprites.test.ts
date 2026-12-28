import { describe, expect, it } from 'vitest'
import { buildShops } from '../src/game/catalog'
import { buildItemSprite, itemArchetype } from '../src/game/pixel/itemSprites'

const HEX6 = /^#[0-9a-f]{6}$/i

describe('itemSprites (Style B archetypes)', () => {
  it('classifies speaker kinds, small/tall plants, lamps, wall/table clocks, and S/M/L art', () => {
    const shops = buildShops()
    const speakers = shops.l_tv.speaker!
    expect(itemArchetype(speakers.find(p => p.kind === 'portable')!)).toBe('spk_portable')
    expect(itemArchetype(speakers.find(p => p.kind === 'desktop')!)).toBe('spk_desktop')
    expect(itemArchetype(speakers.find(p => p.kind === 'theater')!)).toBe('spk_theater')

    const plants = shops.l_wall.plant!
    const tallPlant = plants.find(p => /ตั้งพื้น|ใหญ่|มอนสเตอร่า|ไทร|สูง|ปาล์ม/.test(p.name))
    const smallPlant = plants.find(p => !/ตั้งพื้น|ใหญ่|มอนสเตอร่า|ไทร|สูง|ปาล์ม/.test(p.name))
    if (tallPlant) expect(itemArchetype(tallPlant)).toBe('plant_tall')
    if (smallPlant) expect(itemArchetype(smallPlant)).toBe('plant_small')

    const lamps = shops.l_sofa.lamp!
    const floorLamp = lamps.find(p => /ตั้งพื้น|HEKTAR|สูง/.test(p.name))
    const tableLamp = lamps.find(p => !/ตั้งพื้น|HEKTAR|สูง/.test(p.name))
    if (floorLamp) expect(itemArchetype(floorLamp)).toBe('lamp_floor')
    if (tableLamp) expect(itemArchetype(tableLamp)).toBe('lamp_table')

    const clocks = shops.b_wall.clock!
    const tableClock = clocks.find(p => /ตั้งโต๊ะ|ปลุก|พับได้|ดิจิทัล|Flip|Nixie|Wake-up|Echo|Smart Clock|Mina|Ray|BC02|Monitor/i.test(p.name))
    const wallClock = clocks.find(p => !/ตั้งโต๊ะ|ปลุก|พับได้|ดิจิทัล|Flip|Nixie|Wake-up|Echo|Smart Clock|Mina|Ray|BC02|Monitor/i.test(p.name))
    if (tableClock) expect(itemArchetype(tableClock)).toBe('clock_table')
    if (wallClock) expect(itemArchetype(wallClock)).toBe('clock')

    const arts = shops.b_art.art!
    const artLarge = arts.find(p => /ใหญ่|90×140|118×78|แคนวาส|Great Wave|Starry Night|Hexa|Lines|กีตาร์/i.test(p.name))
    const artSmall = arts.find(p => /เล็ก|กรอบรูป|อูคูเลเล่|Instant|KNOPPÄNG|RÖDALM|LOMVIKEN|SANNAHED/i.test(p.name))
    const artMed = arts.find(p =>
      !/ใหญ่|90×140|118×78|แคนวาส|Great Wave|Starry Night|Hexa|Lines|กีตาร์/i.test(p.name) &&
      !/เล็ก|กรอบรูป|อูคูเลเล่|Instant|KNOPPÄNG|RÖDALM|LOMVIKEN|SANNAHED/i.test(p.name),
    )
    if (artLarge) expect(itemArchetype(artLarge)).toBe('art_large')
    if (artSmall) expect(itemArchetype(artSmall)).toBe('art_small')
    if (artMed) expect(itemArchetype(artMed)).toBe('art_medium')
    if (artSmall && artMed && artLarge) {
      expect(buildItemSprite(artSmall, 'day').w).toBeLessThan(buildItemSprite(artMed, 'day').w)
      expect(buildItemSprite(artMed, 'day').w).toBeLessThan(buildItemSprite(artLarge, 'day').w)
    }
  })

  it('produces non-empty 6-digit hex sprites for every stocked category across moods', () => {
    const shops = buildShops()
    const samples = [
      shops.l_tv.speaker![0],
      shops.l_sofa.lamp![0],
      shops.l_wall.plant![0],
      shops.l_floor.vase![0],
      shops.l_scent.scent![0],
      shops.b_wall.clock![0],
      shops.custom_14.lights![0],
      shops.custom_15.chair![0],
      shops.b_rug.rug![0],
      shops.b_art.art![0],
    ]
    for (const p of samples) {
      for (const mood of ['day', 'golden', 'night'] as const) {
        const spr = buildItemSprite(p, mood)
        const colors = spr.buf.filter((c): c is string => c !== null)
        expect(colors.length, `${p.cat}-${mood}`).toBeGreaterThan(20)
        for (const c of colors) expect(c, `${p.cat}-${mood}`).toMatch(HEX6)
      }
    }
  })

  it('recolors placed item sprites when colorOverride is supplied', () => {
    const shops = buildShops()
    const spk = shops.l_tv.speaker![0]
    const pink = buildItemSprite(spk, 'day', '#f08aa8').buf.join(',')
    const black = buildItemSprite(spk, 'day', '#2e2b36').buf.join(',')
    expect(pink).not.toBe(black)
  })
})
