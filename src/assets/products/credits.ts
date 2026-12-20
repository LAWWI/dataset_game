// Credits for product photos in this folder. Every photo file needs an entry here, keyed by its product id
// (the file name without the extension); the tests fail otherwise. Use only photos the team may use: your own photo,
// one taken with permission, or one under an open licence (for example CC BY, CC BY-SA or CC0) with its credit.
// Example:
//   'P-JBL-FLIP6': { author: 'ทีม Verdict', license: 'ถ่ายเอง', source: 'ถ่ายที่ร้านค้า 2026-12' },
//   'T-SONOS-BEAM2': { author: 'Jane Doe', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:...' },
export interface PhotoCredit { author: string; license: string; source: string }
export const PHOTO_CREDITS: Record<string, PhotoCredit> = {}
