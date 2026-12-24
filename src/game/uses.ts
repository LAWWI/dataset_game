// Before the game: for each of the 3 TALLRec speaker categories (A compact/portable/desktop, B home theater, C PA/party),
// what the person would use it for and whether they have one. Stored in type_uses (unconstrained jsonb); one entry per kind.
export type UseKind = 'compact' | 'theater' | 'pa'

export const USE_KINDS: { kind: UseKind; letter: 'A' | 'B' | 'C'; title: string; blurb: string; examples: string[] }[] = [
  { kind: 'compact', letter: 'A', title: 'ลำโพงพกพา / ตั้งโต๊ะ', blurb: 'ลำโพงขนาดเล็กและส่วนตัว ทั้งพกพา ลำโพงคอม และลำโพงอัจฉริยะ เช่น JBL Flip 4, Sonos One', examples: ['P-JBL-FLIP4', 'D-SONOS-ONE'] },
  { kind: 'theater', letter: 'B', title: 'ลำโพงโฮมเธียเตอร์', blurb: 'ชุดลำโพงใหญ่สำหรับทีวี เช่น ซาวด์บาร์ ชุด 5.1 และลำโพงตั้งพื้น เช่น Samsung HW-J250, Logitech Z-5500', examples: ['T-SAMSUNG-HWJ250', 'T-LOGITECH-Z5500DIGITAL'] },
  { kind: 'pa', letter: 'C', title: 'ลำโพง PA / ปาร์ตี้', blurb: 'ลำโพงกำลังขับสูงสำหรับงานปาร์ตี้ งานกลางแจ้ง หรือต่อไมค์/เครื่องดนตรี เช่น JBL PartyBox 710, Bose S1 Pro+', examples: ['P-JBL-PARTYBOX710', 'P-BOSE-S1PROPLUS'] },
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
export type TypeUses = Partial<Record<UseKind, KindUse>>
