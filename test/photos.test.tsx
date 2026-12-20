import { describe, it, expect } from 'vitest'
import { render, fireEvent, cleanup } from '@testing-library/react'
import { PHOTO_IDS, CREDIT_LIST, photoOf } from '../src/game/photos'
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
})
