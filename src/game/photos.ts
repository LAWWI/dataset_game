// Real product photos: files the team adds to src/assets/products/ (found by file name = product id), else an
// openly licensed Wikimedia Commons photo of the exact model (src/assets/products/commons.ts). Products with neither
// keep their drawing. Every photo has a credit (author, licence, source).
import { PHOTO_CREDITS, type PhotoCredit } from '../assets/products/credits'
import { COMMONS_PHOTOS as SPEAKER_PHOTOS } from '../assets/products/commons'
import { COMMONS_DECOR_PHOTOS } from '../assets/products/commons-decor'

/** Every Commons photo: speakers (commons.ts) and home decor (commons-decor.ts, app 3.7.0). */
const COMMONS_PHOTOS = { ...SPEAKER_PHOTOS, ...COMMONS_DECOR_PHOTOS }

const files = import.meta.glob('../assets/products/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const byId: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) byId[path.split('/').pop()!.replace(/\.[a-z]+$/i, '').toLowerCase()] = url

const commons = Object.fromEntries(Object.entries(COMMONS_PHOTOS).map(([k, v]) => [k.toLowerCase(), v]))
export const photoOf = (id: string): string | undefined => byId[id.toLowerCase()] ?? commons[id.toLowerCase()]?.src
const creditKeys = Object.fromEntries(Object.entries(PHOTO_CREDITS).map(([k, v]) => [k.toLowerCase(), v]))
export const creditOf = (id: string): PhotoCredit | undefined => {
  const k = id.toLowerCase()
  if (byId[k]) return creditKeys[k]
  const c = commons[k]
  return c ? { author: c.author, license: c.license, source: c.source } : undefined
}
/** Ids (lower case) of every photo file found, for tests and the credits list. */
export const PHOTO_IDS = Object.keys(byId)
export const CREDIT_IDS = Object.keys(creditKeys)
/** Every credit, for the credits list: the team's files first, then the Commons photos not replaced by a file. */
export const CREDIT_LIST: [string, PhotoCredit][] = [
  ...Object.entries(PHOTO_CREDITS),
  ...Object.entries(COMMONS_PHOTOS).filter(([k]) => !byId[k.toLowerCase()]).map(([k, c]): [string, PhotoCredit] => [k, { author: c.author, license: c.license, source: c.source }]),
]
/** Products shown with a real photo. */
export const REAL_PHOTO_IDS = [...new Set([...Object.keys(byId), ...Object.keys(commons)])]
