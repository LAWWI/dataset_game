import { MORE_SPEAKER_COLORS, MORE_SPEAKER_ROWS } from './products-more'
// Real products for the in-game shop (catalog real-v1 from app 3.1.0; real-v2 from 3.4.0 swaps 45 drawn models for models with open-licence photos): real brands and real product names.
// Prices are play prices close to Thai retail prices at the end of 2026, rounded; they are not checked against a live store.
// Pictures are drawn in the game (src/components/ProductArt.tsx). Product photos are not used: maker photos are
// copyrighted. A real photo the team may use is picked up from src/assets/products/<product id>.jpg (see its README).

export type SpeakerKind = 'portable' | 'desktop' | 'theater'
export type Style = 'minimal' | 'retro' | 'rugged' | 'rgb'
export type Sound = 'bass' | 'balanced' | 'vocal' | 'surround'
export type Tier = 'budget' | 'mid' | 'upper' | 'premium'

export interface RealSpeaker {
  id: string
  brand: string
  model: string
  kind: SpeakerKind
  thb: number
  style: Style
  sound: Sound
  /** Main selling point, in the same words as the older catalog where they match. */
  feature: 'waterproof' | 'battery' | 'assistant' | 'multiroom' | 'surround' | 'wired'
  size: 'compact' | 'medium' | 'large'
  color: string
  colorName: string
  /** Drawing used for the product picture. */
  shape: 'tube' | 'box' | 'mini' | 'retro' | 'pebble' | 'pair' | 'woodpair' | 'bar' | 'barsub' | 'tower' | 'party'
  specs: [string, string][]
  blurb: string
  img?: string
}

export const tierOf = (thb: number): Tier => (thb <= 1000 ? 'budget' : thb <= 3000 ? 'mid' : thb <= 8000 ? 'upper' : 'premium')

const S = (id: string, brand: string, model: string, kind: SpeakerKind, thb: number, style: Style, sound: Sound, feature: RealSpeaker['feature'],
  size: RealSpeaker['size'], color: string, colorName: string, shape: RealSpeaker['shape'], specs: [string, string][], blurb: string): RealSpeaker =>
  ({ id, brand, model, kind, thb, style, sound, feature, size, color, colorName, shape, specs, blurb })

const FEATURE_TH: Record<RealSpeaker['feature'], string> = { waterproof: 'กันน้ำ', battery: 'แบตเตอรี่อึด', assistant: 'สั่งงานด้วยเสียง/ต่อ Wi-Fi', multiroom: 'ต่อหลายห้อง', surround: 'เสียงรอบทิศ', wired: 'ต่อสาย/บลูทูธ' }
const SIZE_TH: Record<RealSpeaker['size'], string> = { compact: 'เล็ก', medium: 'กลาง', large: 'ใหญ่' }
const slug = (x: string) => x.toUpperCase().replace(/&/g, 'AND').replace(/\+/g, 'PLUS').replace(/\(.*?\)/g, '').replace(/[^A-Z0-9]/g, '')

/** The compact rows in products-more.ts as speakers. Their spec rows are generic: kind, main feature and size. */
function MORE_SPEAKERS(): RealSpeaker[] {
  return MORE_SPEAKER_ROWS.trim().split('\n').map(line => {
    const [brand, model, kind, thb, style, sound, feature, size, color, colorName, shape, blurb] = line.split('|')
    const k = kind as SpeakerKind
    return S(`${k === 'portable' ? 'P' : k === 'desktop' ? 'D' : 'T'}-${slug(brand)}-${slug(model)}`, brand, model, k, Number(thb), style as Style, sound as Sound,
      feature as RealSpeaker['feature'], size as RealSpeaker['size'], MORE_SPEAKER_COLORS[color as keyof typeof MORE_SPEAKER_COLORS], colorName, shape as RealSpeaker['shape'],
      [['จุดเด่น', FEATURE_TH[feature as RealSpeaker['feature']]], ['ขนาด', SIZE_TH[size as RealSpeaker['size']]], ['ข้อมูล', 'สเปกย่อ ดูรายละเอียดเต็มจากผู้ผลิต']], blurb)
  })
}

export const REAL_SPEAKERS: RealSpeaker[] = [
  // ── portable
  S('P-JBL-FLIP6', 'JBL', 'Flip 6', 'portable', 4990, 'minimal', 'bass', 'waterproof', 'compact', '#2c5aa0', 'น้ำเงิน', 'tube',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 12 ชม.'], ['เชื่อมต่อ', 'Bluetooth 5.1']], 'ลำโพงพกพาทรงกระบอก เสียงเบสชัด ใช้ได้ทั้งในบ้านและข้างนอก'),
  S('P-JBL-CHARGE5', 'JBL', 'Charge 5', 'portable', 6990, 'rugged', 'bass', 'battery', 'medium', '#3a3a44', 'ดำ', 'tube',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 20 ชม.'], ['พิเศษ', 'ชาร์จมือถือได้']], 'ลำโพงพกพาตัวใหญ่ขึ้น แบตอึด ชาร์จมือถือต่อได้'),
  S('P-JBL-GO4', 'JBL', 'Go 4', 'portable', 1690, 'minimal', 'balanced', 'waterproof', 'compact', '#e0337a', 'ชมพู', 'mini',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 7 ชม.'], ['ขนาด', 'เล็กพกใส่กระเป๋าได้']], 'ลำโพงจิ๋ว ราคาเบา พกไปได้ทุกที่'),
  S('P-SONY-XB100', 'Sony', 'SRS-XB100', 'portable', 2190, 'rugged', 'bass', 'waterproof', 'compact', '#7d8794', 'เทา', 'mini',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 16 ชม.'], ['พิเศษ', 'มีสายคล้อง']], 'ลำโพงเล็กทรงกระบอก มีสายคล้อง แขวนกระเป๋าได้'),
  S('P-MARSHALL-EMBERTON2', 'Marshall', 'Emberton II', 'portable', 6490, 'retro', 'balanced', 'battery', 'compact', '#1b1530', 'ดำทอง', 'retro',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'มากกว่า 30 ชม.'], ['เสียง', 'รอบทิศทาง']], 'ดีไซน์แอมป์กีตาร์คลาสสิก แบตอึดมาก'),
  S('P-BOSE-FLEX', 'Bose', 'SoundLink Flex', 'portable', 5490, 'minimal', 'balanced', 'waterproof', 'compact', '#e8eef5', 'ขาว', 'box',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 12 ชม.'], ['พิเศษ', 'ลอยน้ำได้']], 'ลำโพงพกพาทรงแบน ทนทาน เสียงใสสมดุล'),
  S('P-UE-WONDERBOOM4', 'Ultimate Ears', 'Wonderboom 4', 'portable', 3990, 'rugged', 'surround', 'waterproof', 'compact', '#2fbf9b', 'เขียว', 'pebble',
    [['กันน้ำกันฝุ่น', 'IP67 ลอยน้ำได้'], ['แบตเตอรี่', 'สูงสุด 14 ชม.'], ['เสียง', '360 องศา']], 'ลำโพงทรงกลม เสียงรอบทิศ เอาไปริมสระได้'),
  S('P-ANKER-MOTION300', 'Anker Soundcore', 'Motion 300', 'portable', 2990, 'minimal', 'vocal', 'battery', 'compact', '#2c3e70', 'กรมท่า', 'box',
    [['กันน้ำ', 'IPX7'], ['แบตเตอรี่', 'สูงสุด 13 ชม.'], ['เสียง', 'Hi-Res Audio ไร้สาย']], 'ลำโพงพกพาเสียงละเอียด ราคาคุ้ม'),
  S('P-JBL-CLIP5', 'JBL', 'Clip 5', 'portable', 2290, 'rugged', 'balanced', 'waterproof', 'compact', '#ff6b4a', 'ส้ม', 'mini',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 12 ชม.'], ['พิเศษ', 'ตะขอเกี่ยวในตัว']], 'ลำโพงเล็กมีตะขอ เกี่ยวกระเป๋าหรือราวได้'),
  S('P-JBL-XTREME4', 'JBL', 'Xtreme 4', 'portable', 11990, 'rugged', 'bass', 'battery', 'large', '#2c3e70', 'น้ำเงินเข้ม', 'tube',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 24 ชม. เปลี่ยนแบตได้'], ['พิเศษ', 'สายสะพาย']], 'ลำโพงพกพาตัวใหญ่ เบสแรง สะพายไปปาร์ตี้ได้'),
  S('P-SONY-ULTFIELD1', 'Sony', 'ULT Field 1', 'portable', 4990, 'rugged', 'bass', 'waterproof', 'compact', '#2fbf9b', 'เขียวมิ้นต์', 'tube',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 12 ชม.'], ['พิเศษ', 'ปุ่ม ULT เพิ่มเบส']], 'ลำโพงพกพาสายเบส ทนน้ำทนกระแทก'),
  S('P-MARSHALL-WILLEN2', 'Marshall', 'Willen II', 'portable', 3990, 'retro', 'balanced', 'waterproof', 'compact', '#1b1530', 'ดำทอง', 'mini',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'มากกว่า 17 ชม.'], ['พิเศษ', 'สายรัดยาง']], 'ลำโพงจิ๋วสไตล์มาร์แชล รัดกับจักรยานหรือกระเป๋าได้'),
  S('P-BOSE-SOUNDLINKMAX', 'Bose', 'SoundLink Max', 'portable', 14900, 'minimal', 'balanced', 'battery', 'large', '#2c5aa0', 'น้ำเงิน', 'box',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 20 ชม.'], ['พิเศษ', 'หูหิ้วเชือกถอดได้']], 'ลำโพงพกพาตัวท็อปของ Bose เสียงเต็มห้อง'),
  S('P-BO-BEOSOUNDA1', 'Bang & Olufsen', 'Beosound A1 2nd Gen', 'portable', 12900, 'minimal', 'balanced', 'assistant', 'compact', '#d8b98f', 'ทองอ่อน', 'pebble',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 18 ชม.'], ['สั่งงาน', 'ด้วยเสียง']], 'ลำโพงอะลูมิเนียมทรงจาน ดีไซน์หรูจากเดนมาร์ก'),
  S('P-TRIBIT-STORMBOXMICRO2', 'Tribit', 'StormBox Micro 2', 'portable', 1690, 'rugged', 'bass', 'waterproof', 'compact', '#3a3a44', 'ดำ', 'mini',
    [['กันน้ำกันฝุ่น', 'IP67'], ['แบตเตอรี่', 'สูงสุด 12 ชม.'], ['พิเศษ', 'สายรัดแฮนด์จักรยาน']], 'ลำโพงจิ๋วราคาประหยัด เสียงดังเกินตัว'),
  S('P-ANKER-BOOM2', 'Anker Soundcore', 'Boom 2', 'portable', 3990, 'rgb', 'bass', 'waterproof', 'medium', '#2fbf9b', 'เขียว', 'tube',
    [['กันน้ำ', 'IPX7 ลอยน้ำได้'], ['แบตเตอรี่', 'สูงสุด 24 ชม.'], ['ไฟ', 'RGB ตามจังหวะ']], 'ลำโพงพกพามีไฟ RGB ลอยน้ำได้ เหมาะปาร์ตี้ริมสระ'),
  // ── desktop / shelf
  S('D-EDIFIER-R1280T', 'Edifier', 'R1280T', 'desktop', 3590, 'retro', 'vocal', 'wired', 'medium', '#8a5a2b', 'ลายไม้', 'woodpair',
    [['รูปแบบ', 'ลำโพงวางชั้นคู่'], ['เชื่อมต่อ', 'สาย RCA 2 ช่อง'], ['พิเศษ', 'มีรีโมต']], 'ลำโพงคู่ตู้ไม้ คลาสสิก เสียงร้องชัด'),
  S('D-EDIFIER-MR4', 'Edifier', 'MR4', 'desktop', 3990, 'minimal', 'balanced', 'wired', 'medium', '#3a3a44', 'ดำ', 'pair',
    [['รูปแบบ', 'ลำโพงมอนิเตอร์สตูดิโอ'], ['เชื่อมต่อ', 'TRS, RCA, AUX'], ['เหมาะกับ', 'ฟังเพลง ทำเพลง']], 'ลำโพงมอนิเตอร์เสียงตรง เหมาะกับโต๊ะทำงาน'),
  S('D-CREATIVE-PEBBLEV3', 'Creative', 'Pebble V3', 'desktop', 1290, 'minimal', 'vocal', 'wired', 'compact', '#e8eef5', 'ขาว', 'pebble',
    [['เชื่อมต่อ', 'USB-C และ Bluetooth'], ['ขนาด', 'เล็ก วางข้างจอ'], ['ไฟ', 'ใช้ไฟจาก USB']], 'ลำโพงคอมทรงกลมมน เล็กน่ารัก'),
  S('D-LOGITECH-Z207', 'Logitech', 'Z207', 'desktop', 1290, 'minimal', 'balanced', 'wired', 'compact', '#3a3a44', 'ดำ', 'pair',
    [['เชื่อมต่อ', 'Bluetooth และ 3.5 มม.'], ['รูปแบบ', 'ลำโพงคอม 2 ตัว'], ['ใช้กับ', 'คอม มือถือ']], 'ลำโพงคอมคู่ ราคาประหยัด ต่อบลูทูธได้'),
  S('D-AUDIOENGINE-A2W', 'Audioengine', 'A2+ Wireless', 'desktop', 10900, 'minimal', 'balanced', 'wired', 'compact', '#b9bfc6', 'ขาว', 'pair',
    [['เชื่อมต่อ', 'Bluetooth, USB, RCA'], ['รูปแบบ', 'ลำโพงตั้งโต๊ะพรีเมียม'], ['เสียง', 'ละเอียด สมดุล']], 'ลำโพงตั้งโต๊ะระดับพรีเมียม ตัวเล็กเสียงใหญ่'),
  S('D-RAZER-LEVIATHANV2X', 'Razer', 'Leviathan V2 X', 'desktop', 3990, 'rgb', 'bass', 'wired', 'medium', '#1b1530', 'ดำ ไฟ RGB', 'bar',
    [['รูปแบบ', 'ซาวด์บาร์วางใต้จอคอม'], ['ไฟ', 'RGB Chroma'], ['เชื่อมต่อ', 'USB-C, Bluetooth']], 'ซาวด์บาร์เกมมิ่งใต้จอ ไฟ RGB'),
  S('D-MARSHALL-ACTON3', 'Marshall', 'Acton III', 'desktop', 12990, 'retro', 'bass', 'multiroom', 'medium', '#1b1530', 'ดำ', 'retro',
    [['รูปแบบ', 'ลำโพงบ้าน วางชั้น'], ['เชื่อมต่อ', 'Bluetooth, AUX'], ['ปุ่ม', 'ปรับเบส/แหลมแบบอนาล็อก']], 'ลำโพงบ้านดีไซน์แอมป์ เสียงหนักแน่น'),
  S('D-BOSE-COMPANION2', 'Bose', 'Companion 2 Series III', 'desktop', 3990, 'minimal', 'balanced', 'wired', 'compact', '#3a3a44', 'ดำ', 'pair',
    [['รูปแบบ', 'ลำโพงคอม 2 ตัว'], ['เชื่อมต่อ', '3.5 มม. 2 ช่อง'], ['พิเศษ', 'ช่องเสียบหูฟัง']], 'ลำโพงคอมเสียงสะอาด ใช้ง่าย'),
  S('D-EDIFIER-R1700BT', 'Edifier', 'R1700BT', 'desktop', 4990, 'retro', 'balanced', 'wired', 'medium', '#8a5a2b', 'ลายไม้', 'woodpair',
    [['รูปแบบ', 'ลำโพงวางชั้นคู่'], ['เชื่อมต่อ', 'Bluetooth, RCA 2 ช่อง'], ['พิเศษ', 'ปรับเบส/แหลมได้']], 'ลำโพงตู้ไม้คู่ ต่อบลูทูธได้ เสียงอบอุ่น'),
  S('D-EDIFIER-QR65', 'Edifier', 'QR65', 'desktop', 6990, 'rgb', 'balanced', 'wired', 'compact', '#e8eef5', 'ขาว ไฟ RGB', 'pair',
    [['รูปแบบ', 'ลำโพงมอนิเตอร์ตั้งโต๊ะ'], ['ไฟ', 'RGB'], ['พิเศษ', 'ชาร์จเร็ว 65W ในตัว']], 'ลำโพงตั้งโต๊ะมีไฟ RGB และพอร์ตชาร์จเร็วในตัว'),
  S('D-CREATIVE-PEBBLEX', 'Creative', 'Pebble X', 'desktop', 2590, 'rgb', 'balanced', 'wired', 'compact', '#3a3a44', 'ดำ ไฟ RGB', 'pebble',
    [['เชื่อมต่อ', 'USB-C, Bluetooth, AUX'], ['ไฟ', 'RGB'], ['ขนาด', 'วางข้างจอ']], 'ลำโพงคอมทรงกลมรุ่นใหญ่ขึ้น มีไฟ RGB'),
  S('D-LOGITECH-G560', 'Logitech', 'G560', 'desktop', 7490, 'rgb', 'bass', 'wired', 'medium', '#1b1530', 'ดำ ไฟ RGB', 'pair',
    [['รูปแบบ', 'ลำโพงคู่ + ซับวูฟเฟอร์'], ['ไฟ', 'LIGHTSYNC RGB'], ['เหมาะกับ', 'เล่นเกม']], 'ชุดลำโพงเกมมิ่งพร้อมซับ ไฟซิงก์กับเกม'),
  S('D-KANTO-YU2', 'Kanto', 'YU2', 'desktop', 7990, 'minimal', 'balanced', 'wired', 'compact', '#e0337a', 'ชมพู', 'pair',
    [['รูปแบบ', 'ลำโพงตั้งโต๊ะคู่'], ['เชื่อมต่อ', 'USB, AUX'], ['สี', 'มีหลายสีสดใส']], 'ลำโพงตั้งโต๊ะสีสด ตัวเล็กเสียงดี'),
  S('D-AUDIOENGINE-A5W', 'Audioengine', 'A5+ Wireless', 'desktop', 22900, 'minimal', 'balanced', 'wired', 'large', '#8a5a2b', 'ลายไม้', 'woodpair',
    [['รูปแบบ', 'ลำโพงวางชั้นคู่ขนาดใหญ่'], ['เชื่อมต่อ', 'Bluetooth, RCA'], ['เหมาะกับ', 'ห้องขนาดกลาง']], 'ลำโพงวางชั้นตัวใหญ่ เสียงเต็มห้อง'),
  S('D-KLIPSCH-THEFIVES', 'Klipsch', 'The Fives', 'desktop', 29900, 'retro', 'balanced', 'wired', 'large', '#8a5a2b', 'วอลนัท', 'woodpair',
    [['รูปแบบ', 'ลำโพงวางชั้นคู่'], ['เชื่อมต่อ', 'HDMI ARC, Bluetooth, Phono'], ['พิเศษ', 'ต่อเครื่องเล่นแผ่นเสียงได้']], 'ลำโพงตู้ไม้สไตล์วินเทจ ต่อทีวีและแผ่นเสียงได้'),
  S('D-MARSHALL-STANMORE3', 'Marshall', 'Stanmore III', 'desktop', 14990, 'retro', 'bass', 'multiroom', 'large', '#e8dcc4', 'ครีม', 'retro',
    [['รูปแบบ', 'ลำโพงบ้าน วางชั้น'], ['เชื่อมต่อ', 'Bluetooth, RCA'], ['ปุ่ม', 'ปรับเบส/แหลมแบบอนาล็อก']], 'ลำโพงบ้านไซซ์กลางของมาร์แชล เสียงหนักแน่น'),
  // ── home theater (soundbars)
  S('T-SONY-HTS400', 'Sony', 'HT-S400', 'theater', 8990, 'minimal', 'bass', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '2.1 ช่อง'], ['ซับวูฟเฟอร์', 'ไร้สาย'], ['กำลังขับ', '330 วัตต์']], 'ซาวด์บาร์พร้อมซับไร้สาย ดูหนังเบสแน่น'),
  S('T-SAMSUNG-HWC450', 'Samsung', 'HW-C450', 'theater', 4990, 'minimal', 'bass', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '2.1 ช่อง'], ['ซับวูฟเฟอร์', 'มีสาย'], ['โหมด', 'เกม / ดูหนัง']], 'ซาวด์บาร์ราคาเริ่มต้น มีซับวูฟเฟอร์'),
  S('T-LG-S65Q', 'LG', 'S65Q', 'theater', 7990, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '3.1 ช่อง'], ['รองรับ', 'DTS Virtual:X'], ['เชื่อมต่อ', 'HDMI ARC, Bluetooth']], 'ซาวด์บาร์ 3.1 ช่อง เสียงพูดชัดกลางจอ'),
  S('T-JBL-BAR300', 'JBL', 'Bar 300', 'theater', 12900, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'bar',
    [['ช่องเสียง', '5.0 ช่อง'], ['รองรับ', 'Dolby Atmos'], ['ดีไซน์', 'ตัวเดียวจบ ไม่มีซับ']], 'ซาวด์บาร์ตัวเดียว เสียงรอบทิศ Dolby Atmos'),
  S('T-SONOS-BEAM2', 'Sonos', 'Beam (Gen 2)', 'theater', 17900, 'minimal', 'surround', 'assistant', 'medium', '#e8eef5', 'ขาว', 'bar',
    [['รองรับ', 'Dolby Atmos'], ['สั่งงาน', 'ด้วยเสียง'], ['เชื่อมต่อ', 'Wi-Fi, HDMI eARC']], 'ซาวด์บาร์อัจฉริยะ ต่อเป็นชุดลำโพงทั้งบ้านได้'),
  S('T-BOSE-SMARTSOUNDBAR', 'Bose', 'Smart Soundbar', 'theater', 19900, 'minimal', 'vocal', 'assistant', 'medium', '#3a3a44', 'ดำ', 'bar',
    [['รองรับ', 'Dolby Atmos'], ['พิเศษ', 'โหมดเสียงพูดชัด'], ['สั่งงาน', 'ด้วยเสียง']], 'ซาวด์บาร์เสียงพูดชัด เหมาะกับดูซีรีส์'),
  S('T-YAMAHA-SRB20A', 'Yamaha', 'SR-B20A', 'theater', 6990, 'minimal', 'vocal', 'surround', 'medium', '#3a3a44', 'ดำ', 'bar',
    [['ซับวูฟเฟอร์', 'ในตัว'], ['พิเศษ', 'Clear Voice'], ['เชื่อมต่อ', 'HDMI ARC, Bluetooth']], 'ซาวด์บาร์ตัวกะทัดรัด มีซับในตัว'),
  S('T-SONY-HTA3000', 'Sony', 'HT-A3000', 'theater', 21990, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'bar',
    [['ช่องเสียง', '3.1 ช่อง'], ['รองรับ', 'Dolby Atmos, DTS:X'], ['พิเศษ', 'เพิ่มลำโพงหลังได้']], 'ซาวด์บาร์ระดับสูง เสียงโรงหนังในบ้าน'),
  S('T-SONOS-ARCULTRA', 'Sonos', 'Arc Ultra', 'theater', 39900, 'minimal', 'surround', 'assistant', 'large', '#3a3a44', 'ดำ', 'bar',
    [['รองรับ', 'Dolby Atmos'], ['ช่องเสียง', '9.1.4'], ['เชื่อมต่อ', 'Wi-Fi, HDMI eARC']], 'ซาวด์บาร์ตัวท็อป เสียงรอบทิศเหมือนโรงหนัง'),
  S('T-SAMSUNG-HWQ600C', 'Samsung', 'HW-Q600C', 'theater', 12990, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '3.1.2 ช่อง'], ['รองรับ', 'Dolby Atmos'], ['ซับวูฟเฟอร์', 'ไร้สาย']], 'ซาวด์บาร์พร้อมซับ มีลำโพงยิงเพดาน'),
  S('T-SONY-HTS20R', 'Sony', 'HT-S20R', 'theater', 8990, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '5.1 ช่อง'], ['ชุด', 'ซาวด์บาร์ + ซับ + ลำโพงหลัง 2 ตัว'], ['กำลังขับ', '400 วัตต์']], 'ชุดโฮมเธียเตอร์ 5.1 มีลำโพงหลัง เสียงล้อมรอบจริง'),
  S('T-YAMAHA-YAS109', 'Yamaha', 'YAS-109', 'theater', 7990, 'minimal', 'vocal', 'assistant', 'large', '#3a3a44', 'ดำ', 'bar',
    [['ซับวูฟเฟอร์', 'ในตัว 2 ตัว'], ['รองรับ', 'DTS Virtual:X'], ['สั่งงาน', 'ด้วยเสียง']], 'ซาวด์บาร์ตัวเดียวมีซับในตัว เสียงพูดชัด'),
  S('T-POLK-SIGNAS4', 'Polk Audio', 'Signa S4', 'theater', 12990, 'minimal', 'surround', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '3.1.2 ช่อง'], ['รองรับ', 'Dolby Atmos'], ['ซับวูฟเฟอร์', 'ไร้สาย']], 'ซาวด์บาร์ Dolby Atmos พร้อมซับ ราคาคุ้ม'),
  S('T-JBL-BAR500', 'JBL', 'Bar 500', 'theater', 22900, 'minimal', 'bass', 'surround', 'large', '#3a3a44', 'ดำ', 'barsub',
    [['ช่องเสียง', '5.1 ช่อง'], ['รองรับ', 'Dolby Atmos'], ['ซับวูฟเฟอร์', '10 นิ้ว ไร้สาย']], 'ซาวด์บาร์พร้อมซับตัวใหญ่ เบสหนักสะใจ'),
  S('T-BOSE-TVSPEAKER', 'Bose', 'TV Speaker', 'theater', 9900, 'minimal', 'vocal', 'surround', 'medium', '#3a3a44', 'ดำ', 'bar',
    [['รูปแบบ', 'ซาวด์บาร์ตัวเดียว'], ['พิเศษ', 'เน้นเสียงพูด'], ['เชื่อมต่อ', 'HDMI ARC, Optical, Bluetooth']], 'ซาวด์บาร์เล็ก เสียงพูดในทีวีชัดขึ้นทันที'),
  S('T-KLIPSCH-R610F', 'Klipsch', 'R-610F (คู่)', 'theater', 21900, 'retro', 'bass', 'wired', 'large', '#3a3a44', 'ดำ', 'tower',
    [['รูปแบบ', 'ลำโพงตั้งพื้นคู่'], ['ดอกลำโพง', 'ฮอร์นทวีตเตอร์ + วูฟเฟอร์ 6.5 นิ้ว'], ['ใช้กับ', 'แอมป์หรือรีซีฟเวอร์']], 'ลำโพงตั้งพื้นทรงสูงคู่ สำหรับชุดโฮมเธียเตอร์เต็มรูปแบบ'),
  ...MORE_SPEAKERS(),
]
export const REAL_SPEAKER_BY_ID = Object.fromEntries(REAL_SPEAKERS.map(s => [s.id, s])) as Record<string, RealSpeaker>
export const KIND_TH: Record<SpeakerKind, string> = { portable: 'ลำโพงพกพา', desktop: 'ลำโพงตั้งโต๊ะ', theater: 'ลำโพงโฮมเธียเตอร์' }
export const SOUND_TH: Record<Sound, string> = { bass: 'เบสหนัก', balanced: 'เสียงสมดุล', vocal: 'เสียงร้อง/เสียงพูดชัด', surround: 'เสียงรอบทิศ' }
export const STYLE_TH: Record<Style, string> = { minimal: 'มินิมอล', retro: 'เรโทร', rugged: 'สายลุย', rgb: 'ไฟ RGB' }

const COLOR_EN: Record<string, string> = {
  '#2c5aa0': 'blue', '#3a3a44': 'black', '#e0337a': 'pink', '#7d8794': 'grey', '#1b1530': 'black', '#e8eef5': 'white',
  '#2fbf9b': 'green', '#2c3e70': 'navy', '#8a5a2b': 'wood', '#b9bfc6': 'white', '#ff6b4a': 'orange', '#d8b98f': 'gold',
  '#e8dcc4': 'cream',
}
export const colorEn = (s: RealSpeaker) => COLOR_EN[s.color] ?? 'other'

/** English one-line description used in the fine-tuning export. */
export function realSpeakerText(s: RealSpeaker): string {
  const kind = s.kind === 'theater' ? 'home theater soundbar' : `${s.kind} speaker`
  return `${s.brand} ${s.model}, ${kind}, ${s.size}, ${colorEn(s)}, ${s.style} design, ${s.sound} sound, ${s.feature}, ${s.thb} THB (${tierOf(s.thb)})`
}
