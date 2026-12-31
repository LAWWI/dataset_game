import { describe, it, expect } from 'vitest'
import { render, fireEvent, cleanup } from '@testing-library/react'
import { PHOTO_IDS, CREDIT_LIST, photoOf, creditOf, REAL_PHOTO_IDS } from '../src/game/photos'
import { COMMONS_PHOTOS } from '../src/assets/products/commons'
import { COMMONS_DECOR_PHOTOS } from '../src/assets/products/commons-decor'
import { buildShops, SPOTS, SHOP_DECOR, NO_BRAND } from '../src/game/catalog'
import { DECOR, speakerProduct } from '../src/game/catalog'
import { REAL_SPEAKERS } from '../src/game/products'
import { ProductArt } from '../src/components/ProductArt'

const ids = new Set([...REAL_SPEAKERS.map(s => s.id), ...DECOR.map(d => d.id)].map(x => x.toLowerCase()))

describe('real product photos', () => {
  it('every photo file is named after a product and has a credit with author, licence and source', () => {
    const credited = new Set(CREDIT_LIST.map(([id]) => id.toLowerCase()))
    for (const id of PHOTO_IDS) {
      expect(ids.has(id), `${id} is not a product id`).toBe(true)
      expect(credited.has(id), `${id} has no credit in src/assets/products/credits.ts`).toBe(true)
    }
    for (const [id, c] of CREDIT_LIST) {
      expect(ids.has(id.toLowerCase()), `credit for unknown product ${id}`).toBe(true)
      expect(c.author && c.license && c.source, id).toBeTruthy()
    }
  })
  it('a product with a photo shows it, and falls back to the drawing if the file fails to load', () => {
    const p = { ...speakerProduct(REAL_SPEAKERS[0]), img: '/missing.jpg' }
    const { container } = render(<ProductArt p={p} />)
    const img = container.querySelector('img')!
    expect(img.getAttribute('alt')).toBe(p.name)
    fireEvent.error(img)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg')).toBeTruthy()
    cleanup()
  })
  it('products without a photo keep the drawing', () => {
    const p = speakerProduct(REAL_SPEAKERS[0])
    expect(p.img).toBe(photoOf(p.id))
  })
  it('the Wikimedia Commons photos belong to real speakers, come from Commons with an open licence, and reach the shop', () => {
    const open = ['CC0', 'Public domain', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY 3.0', 'CC BY-SA 3.0', 'CC BY 2.0', 'CC BY-SA 2.0']
    const entries = Object.entries(COMMONS_PHOTOS)
    expect(entries.length).toBeGreaterThanOrEqual(131)
    const shop = buildShops().l_tv.speaker!
    for (const [id, c] of entries) {
      expect(REAL_SPEAKERS.some(s => s.id === id), id).toBe(true)
      expect(c.src.startsWith('https://thumb.wikimedia.org/wikipedia/commons/thumb/'), id).toBe(true)
      expect(c.source.startsWith('https://commons.wikimedia.org/wiki/File:'), id).toBe(true)
      expect(open, `${id}: ${c.license}`).toContain(c.license)
      expect(photoOf(id)).toBe(c.src)
      expect(creditOf(id)).toMatchObject({ author: c.author, license: c.license })
      expect(shop.find(p => p.id === id)!.img).toBe(c.src)
    }
    expect(REAL_PHOTO_IDS.length).toBe(new Set([...PHOTO_IDS, ...entries.map(([k]) => k.toLowerCase()), ...Object.keys(COMMONS_DECOR_PHOTOS).map(k => k.toLowerCase())]).size)
  })
  it('every Commons decor photo has an open licence and a credit, and a shop item without a photo is a named real product (3.18.0)', () => {
    const open = ['CC0', 'Public domain', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY 3.0', 'CC BY-SA 3.0', 'CC BY 2.0', 'CC BY-SA 2.0']
    for (const [id, c] of Object.entries(COMMONS_DECOR_PHOTOS)) {
      const d = DECOR.find(x => x.id === id)
      expect(d, id).toBeTruthy()
      expect(d!.img).toBe(c.src)
      expect(c.src.startsWith('https://thumb.wikimedia.org/wikipedia/commons/thumb/'), id).toBe(true)
      expect(c.source.startsWith('https://commons.wikimedia.org/wiki/File:'), id).toBe(true)
      expect(open, `${id}: ${c.license}`).toContain(c.license)
      expect(creditOf(id)).toMatchObject({ author: c.author, license: c.license })
    }
    expect(SHOP_DECOR.filter(d => !d.img).every(d => d.brand !== NO_BRAND && d.specs.length > 0)).toBe(true)
    expect(SHOP_DECOR.filter(d => d.brand === NO_BRAND).every(d => !d.name.startsWith(NO_BRAND))).toBe(true)
    const shops = buildShops()
    for (const spot of SPOTS) for (const [cat, items] of Object.entries(shops[spot.id])) {
      if (cat === 'speaker') continue
      for (const p of items!) expect(p.img || p.brand !== NO_BRAND, `${spot.id} ${p.id}`).toBeTruthy()
    }
    expect(shops.b_rug.rug!.length).toBeGreaterThanOrEqual(4)
    expect(shops.b_art.art!.length).toBeGreaterThanOrEqual(4)
    expect(shops.o_rug.rug!.length).toBeGreaterThanOrEqual(4)
  })
})
