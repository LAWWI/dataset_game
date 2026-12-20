// Before the game (app 3.5.0): for each of the 3 speaker kinds (A portable, B desktop, C home theater), what the
// person would use it for and whether they have one. Stored in type_uses; one entry per kind.
import type { SpeakerKind } from './products'

export const USE_KINDS: { kind: SpeakerKind; letter: 'A' | 'B' | 'C'; title: string; blurb: string; examples: string[] }[] = [
  { kind: 'portable', letter: 'A', title: 'ลำโพงพกพา', blurb: 'ลำโพงบลูทูธมีแบตในตัว หยิบไปได้ทุกที่ เช่น JBL Flip, Bose SoundLink', examples: ['P-JBL-FLIP4', 'P-BOSE-SOUNDLINKFLEX'] },
  { kind: 'desktop', letter: 'B', title: 'ลำโพงตั้งโต๊ะ', blurb: 'ลำโพงวางประจำที่บนโต๊ะหรือชั้น รวมลำโพงคอมและลำโพงอัจฉริยะ เช่น Sonos One, KEF LSX, Echo Dot', examples: ['D-SONOS-ONE', 'D-KEF-LSX'] },
  { kind: 'theater', letter: 'C', title: 'ลำโพงโฮมเธียเตอร์', blurb: 'ชุดลำโพงใหญ่สำหรับทีวี เช่น ซาวด์บาร์ ชุด 5.1 และลำโพงตั้งพื้น', examples: ['T-SAMSUNG-HWJ250', 'T-LOGITECH-Z5500DIGITAL'] },
]

export const USES: [code: string, th: string][] = [
  ['music', 'ฟังเพลงทั่วไป'],
  ['movie', 'ดูหนัง ซีรีส์ หรือยูทูบ'],
  ['game', 'เล่นเกม'],
  ['work', 'ทำงาน เรียน หรือประชุมออนไลน์'],
  ['party', 'ปาร์ตี้หรือสังสรรค์กับเพื่อน'],
  ['outdoor', 'เที่ยว แคมป์ปิ้ง หรือใช้นอกบ้าน'],
  ['exercise', 'เปิดเพลงตอนออกกำลังกาย'],
  ['relax', 'เปิดคลอตอนพักผ่อนหรือก่อนนอน'],
  ['karaoke', 'ร้องคาราโอเกะ'],
  ['voice', 'สั่งงานด้วยเสียงหรือคุมบ้านอัจฉริยะ'],
]
/** Picked alone: the person would not use this kind at all. */
export const NO_USE: [string, string] = ['none', 'ไม่ใช้ลำโพงแบบนี้']
export const USE_TH: Record<string, string> = Object.fromEntries([...USES, NO_USE])

export const OWN: [code: 'have' | 'want' | 'no', th: string][] = [
  ['have', 'มีอยู่แล้ว'],
  ['want', 'ยังไม่มี แต่สนใจ'],
  ['no', 'ไม่มี และไม่สนใจ'],
]
export const OWN_TH: Record<string, string> = Object.fromEntries(OWN)

export interface KindUse { uses: string[]; own: 'have' | 'want' | 'no'; ms: number }
export type TypeUses = Partial<Record<SpeakerKind, KindUse>>
