// Real product photos the team adds to src/assets/products/, found by file name (= product id). Products without a
// photo keep their drawing. Each photo's credit (author, licence, source) lives in src/assets/products/credits.ts.
import { PHOTO_CREDITS, type PhotoCredit } from '../assets/products/credits'

const files = import.meta.glob('../assets/products/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const byId: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) byId[path.split('/').pop()!.replace(/\.[a-z]+$/i, '').toLowerCase()] = url

export const photoOf = (id: string): string | undefined => byId[id.toLowerCase()]
const creditKeys = Object.fromEntries(Object.entries(PHOTO_CREDITS).map(([k, v]) => [k.toLowerCase(), v]))
export const creditOf = (id: string): PhotoCredit | undefined => creditKeys[id.toLowerCase()]
/** Ids (lower case) of every photo file found, for tests and the credits list. */
export const PHOTO_IDS = Object.keys(byId)
export const CREDIT_IDS = Object.keys(creditKeys)
/** Every credit as written, for the credits list. */
export const CREDIT_LIST = Object.entries(PHOTO_CREDITS)
