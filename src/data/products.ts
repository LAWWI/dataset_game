import type { ActivityId } from './questions'

// Generic products with no copied images. Since 2.7.0 no card shows a brand. Speakers in 2.4.0–2.6.x showed a real brand
// name drawn from SPEAKER_BRANDS (kept so those rows can still be read and analysed).
// Speakers come from one catalog with full attributes, so every speaker shown can become
// a Like (picked) / Not Like (shown, not picked) example for fine-tuning.

export const CATALOG_VERSION = 'spk-v4'

export type SpeakerField = 'speaker_type' | 'speaker_style' | 'speaker_sound' | 'speaker_price' | 'speaker_feature' | 'speaker_use'

export interface Speaker {
  id: string
  name: string
  type: 'portable' | 'smart' | 'bookshelf' | 'party' | 'soundbar' | 'desktop'
  style: 'minimal' | 'retro' | 'rugged' | 'rgb'
  sound: 'bass' | 'balanced' | 'vocal' | 'surround'
  price: 'budget' | 'mid' | 'upper' | 'premium'
  feature: 'waterproof' | 'battery' | 'assistant' | 'multiroom'
  use: 'room' | 'outdoor' | 'party' | 'desk'
  size: 'compact' | 'medium' | 'large'
  color: 'black' | 'white' | 'grey' | 'wood' | 'colorful' | 'pastel'
  thb: number
}

export const SPEAKERS: Speaker[] = [
  { id: 'S01', name: 'ลำโพงพกพา ยางหุ้มกันกระแทก', type: 'portable', style: 'rugged', sound: 'bass', price: 'budget', feature: 'waterproof', use: 'outdoor', size: 'compact', color: 'black', thb: 890 },
  { id: 'S02', name: 'ลำโพงอัจฉริยะ หุ้มผ้าสีเทา', type: 'smart', style: 'minimal', sound: 'balanced', price: 'mid', feature: 'assistant', use: 'room', size: 'compact', color: 'grey', thb: 2490 },
  { id: 'S03', name: 'ลำโพงวางชั้นคู่ ตู้ไม้วอลนัท', type: 'bookshelf', style: 'retro', sound: 'vocal', price: 'upper', feature: 'multiroom', use: 'room', size: 'medium', color: 'wood', thb: 5900 },
  { id: 'S04', name: 'ลำโพงปาร์ตี้ ไฟ RGB วิ่งตามเพลง', type: 'party', style: 'rgb', sound: 'bass', price: 'upper', feature: 'battery', use: 'party', size: 'large', color: 'colorful', thb: 6990 },
  { id: 'S05', name: 'ลำโพงพกพา ทรงกระบอกสีพื้น', type: 'portable', style: 'minimal', sound: 'balanced', price: 'mid', feature: 'battery', use: 'desk', size: 'compact', color: 'black', thb: 1590 },
  { id: 'S06', name: 'ลำโพงอัจฉริยะ ทรงวิทยุยุค 70', type: 'smart', style: 'retro', sound: 'vocal', price: 'mid', feature: 'assistant', use: 'room', size: 'compact', color: 'wood', thb: 2990 },
  { id: 'S07', name: 'ลำโพงวางชั้นไร้สาย สีขาวด้าน', type: 'bookshelf', style: 'minimal', sound: 'balanced', price: 'premium', feature: 'multiroom', use: 'room', size: 'medium', color: 'white', thb: 12900 },
  { id: 'S08', name: 'ลำโพงปาร์ตี้กันน้ำ มีล้อลาก', type: 'party', style: 'rugged', sound: 'bass', price: 'premium', feature: 'waterproof', use: 'outdoor', size: 'large', color: 'black', thb: 9900 },
  { id: 'S09', name: 'ลำโพงพกพามีไฟ เสียงรอบทิศ', type: 'portable', style: 'rgb', sound: 'surround', price: 'budget', feature: 'battery', use: 'party', size: 'compact', color: 'colorful', thb: 790 },
  { id: 'S10', name: 'ลำโพงอัจฉริยะ เสียง 360°', type: 'smart', style: 'minimal', sound: 'surround', price: 'upper', feature: 'multiroom', use: 'room', size: 'compact', color: 'black', thb: 4590 },
  { id: 'S11', name: 'ลำโพงตั้งโต๊ะ ตู้ไม้', type: 'bookshelf', style: 'retro', sound: 'bass', price: 'mid', feature: 'multiroom', use: 'desk', size: 'medium', color: 'wood', thb: 2290 },
  { id: 'S12', name: 'ลำโพงจิ๋ว ห้อยกระเป๋า', type: 'portable', style: 'rugged', sound: 'vocal', price: 'budget', feature: 'waterproof', use: 'outdoor', size: 'compact', color: 'black', thb: 590 },
  { id: 'S13', name: 'ลำโพงทาวเวอร์ เสียงรอบทิศ', type: 'party', style: 'minimal', sound: 'surround', price: 'mid', feature: 'battery', use: 'party', size: 'large', color: 'black', thb: 3490 },
  { id: 'S14', name: 'ลำโพงพกพา หุ้มหนัง มีหูหิ้ว', type: 'portable', style: 'retro', sound: 'balanced', price: 'upper', feature: 'battery', use: 'outdoor', size: 'medium', color: 'wood', thb: 4290 },
  { id: 'S15', name: 'ลำโพงเกมมิ่ง สั่งงานด้วยเสียง', type: 'smart', style: 'rgb', sound: 'bass', price: 'budget', feature: 'assistant', use: 'desk', size: 'compact', color: 'colorful', thb: 990 },
  { id: 'S16', name: 'ลำโพงคอมพิวเตอร์คู่ ไฟ RGB', type: 'bookshelf', style: 'rgb', sound: 'surround', price: 'budget', feature: 'multiroom', use: 'desk', size: 'medium', color: 'colorful', thb: 1290 },
  { id: 'S17', name: 'ลำโพงปาร์ตี้ ตู้ไม้ไมค์คาราโอเกะ', type: 'party', style: 'retro', sound: 'vocal', price: 'mid', feature: 'battery', use: 'party', size: 'large', color: 'wood', thb: 2890 },
  { id: 'S18', name: 'ลำโพงอัจฉริยะกันน้ำ ใช้ในครัว/ห้องน้ำ', type: 'smart', style: 'rugged', sound: 'vocal', price: 'mid', feature: 'waterproof', use: 'room', size: 'compact', color: 'black', thb: 1990 },
  { id: 'S19', name: 'ลำโพงพกพาพรีเมียม อะลูมิเนียม', type: 'portable', style: 'minimal', sound: 'vocal', price: 'premium', feature: 'waterproof', use: 'outdoor', size: 'compact', color: 'grey', thb: 8900 },
  { id: 'S20', name: 'ลำโพงวางชั้นสตูดิโอ ฟังละเอียด', type: 'bookshelf', style: 'minimal', sound: 'vocal', price: 'premium', feature: 'multiroom', use: 'desk', size: 'medium', color: 'black', thb: 15900 },
  { id: 'S21', name: 'ลำโพงพกพาเรโทร ปุ่มหมุน', type: 'portable', style: 'retro', sound: 'bass', price: 'mid', feature: 'battery', use: 'room', size: 'compact', color: 'wood', thb: 1890 },
  { id: 'S22', name: 'ลำโพงพกพาไฟวิบวับ กันน้ำ', type: 'portable', style: 'rgb', sound: 'bass', price: 'mid', feature: 'waterproof', use: 'outdoor', size: 'compact', color: 'colorful', thb: 1490 },
  { id: 'S23', name: 'ลำโพงลอยน้ำ ใช้ข้างสระ', type: 'portable', style: 'rugged', sound: 'surround', price: 'mid', feature: 'waterproof', use: 'party', size: 'compact', color: 'black', thb: 1790 },
  { id: 'S24', name: 'ลำโพงพกพา สั่งงานด้วยเสียง', type: 'portable', style: 'minimal', sound: 'vocal', price: 'upper', feature: 'assistant', use: 'desk', size: 'compact', color: 'black', thb: 3290 },
  { id: 'S25', name: 'ลำโพงอัจฉริยะมีจอสัมผัส', type: 'smart', style: 'minimal', sound: 'vocal', price: 'upper', feature: 'assistant', use: 'desk', size: 'medium', color: 'black', thb: 5490 },
  { id: 'S26', name: 'ลำโพงอัจฉริยะ ไฟ RGB', type: 'smart', style: 'rgb', sound: 'surround', price: 'mid', feature: 'multiroom', use: 'party', size: 'compact', color: 'colorful', thb: 2790 },
  { id: 'S27', name: 'ลำโพงอัจฉริยะตัวจิ๋ว', type: 'smart', style: 'minimal', sound: 'balanced', price: 'budget', feature: 'assistant', use: 'room', size: 'compact', color: 'black', thb: 890 },
  { id: 'S28', name: 'ลำโพงอัจฉริยะ ตู้ไม้เบสหนัก', type: 'smart', style: 'retro', sound: 'bass', price: 'premium', feature: 'multiroom', use: 'room', size: 'medium', color: 'wood', thb: 9490 },
  { id: 'S29', name: 'ลำโพงอัจฉริยะ ทนแดดทนฝน', type: 'smart', style: 'rugged', sound: 'balanced', price: 'upper', feature: 'battery', use: 'outdoor', size: 'compact', color: 'black', thb: 3990 },
  { id: 'S30', name: 'ลำโพงวางชั้น ไฟ RGB เบสแน่น', type: 'bookshelf', style: 'rgb', sound: 'bass', price: 'upper', feature: 'assistant', use: 'room', size: 'medium', color: 'colorful', thb: 4990 },
  { id: 'S31', name: 'ลำโพงวางชั้น บอดี้โลหะ', type: 'bookshelf', style: 'rugged', sound: 'balanced', price: 'mid', feature: 'battery', use: 'desk', size: 'medium', color: 'grey', thb: 2590 },
  { id: 'S32', name: 'ลำโพงตั้งโต๊ะเรโทร มีวิทยุ', type: 'bookshelf', style: 'retro', sound: 'balanced', price: 'budget', feature: 'battery', use: 'desk', size: 'medium', color: 'wood', thb: 990 },
  { id: 'S33', name: 'ลำโพงวางชั้นพรีเมียม เสียงรอบทิศ', type: 'bookshelf', style: 'minimal', sound: 'surround', price: 'premium', feature: 'assistant', use: 'room', size: 'medium', color: 'black', thb: 18900 },
  { id: 'S34', name: 'ลำโพงวางชั้นงบน้อย เสียงร้องชัด', type: 'bookshelf', style: 'rugged', sound: 'vocal', price: 'budget', feature: 'waterproof', use: 'room', size: 'medium', color: 'black', thb: 790 },
  { id: 'S35', name: 'ลำโพงปาร์ตี้ทรงสูง ไฟ RGB', type: 'party', style: 'rgb', sound: 'bass', price: 'mid', feature: 'battery', use: 'party', size: 'large', color: 'colorful', thb: 2990 },
  { id: 'S36', name: 'ลำโพงปาร์ตี้ลุยแคมป์ กันน้ำ', type: 'party', style: 'rugged', sound: 'surround', price: 'upper', feature: 'waterproof', use: 'outdoor', size: 'large', color: 'black', thb: 5990 },
  { id: 'S37', name: 'ลำโพงปาร์ตี้งบประหยัด มีไมค์', type: 'party', style: 'minimal', sound: 'vocal', price: 'budget', feature: 'battery', use: 'party', size: 'large', color: 'black', thb: 990 },
  { id: 'S38', name: 'ลำโพงปาร์ตี้พรีเมียม สั่งด้วยเสียง', type: 'party', style: 'minimal', sound: 'balanced', price: 'premium', feature: 'assistant', use: 'party', size: 'large', color: 'black', thb: 14900 },
  { id: 'S39', name: 'ลำโพงปาร์ตี้เรโทร ทรงกระเป๋าเดินทาง', type: 'party', style: 'retro', sound: 'balanced', price: 'upper', feature: 'multiroom', use: 'outdoor', size: 'large', color: 'wood', thb: 4590 },
  { id: 'S40', name: 'ลำโพงตั้งพื้น เสียงรอบทิศ ไฟ RGB', type: 'party', style: 'rgb', sound: 'surround', price: 'premium', feature: 'multiroom', use: 'room', size: 'large', color: 'colorful', thb: 10900 },
  { id: 'S41', name: 'ซาวด์บาร์ทรงบาง', type: 'soundbar', style: 'minimal', sound: 'surround', price: 'upper', feature: 'multiroom', use: 'room', size: 'medium', color: 'black', thb: 4990 },
  { id: 'S42', name: 'ซาวด์บาร์พร้อมซับวูฟเฟอร์', type: 'soundbar', style: 'minimal', sound: 'bass', price: 'premium', feature: 'multiroom', use: 'room', size: 'large', color: 'black', thb: 12900 },
  { id: 'S43', name: 'ซาวด์บาร์จิ๋ว วางใต้จอ', type: 'soundbar', style: 'minimal', sound: 'vocal', price: 'budget', feature: 'multiroom', use: 'desk', size: 'compact', color: 'white', thb: 990 },
  { id: 'S44', name: 'ซาวด์บาร์หุ้มผ้า สั่งด้วยเสียง', type: 'soundbar', style: 'minimal', sound: 'balanced', price: 'upper', feature: 'assistant', use: 'room', size: 'medium', color: 'grey', thb: 6490 },
  { id: 'S45', name: 'ซาวด์บาร์เกมมิ่ง ไฟ RGB', type: 'soundbar', style: 'rgb', sound: 'bass', price: 'mid', feature: 'assistant', use: 'desk', size: 'compact', color: 'colorful', thb: 2490 },
  { id: 'S46', name: 'ซาวด์บาร์ตู้ไม้วอลนัท', type: 'soundbar', style: 'retro', sound: 'vocal', price: 'upper', feature: 'multiroom', use: 'room', size: 'medium', color: 'wood', thb: 5590 },
  { id: 'S47', name: 'ซาวด์บาร์โฮมเธียเตอร์ เสียงรอบทิศ', type: 'soundbar', style: 'minimal', sound: 'surround', price: 'premium', feature: 'assistant', use: 'room', size: 'large', color: 'black', thb: 18900 },
  { id: 'S48', name: 'ซาวด์บาร์แบตในตัว พกออกนอกบ้าน', type: 'soundbar', style: 'rugged', sound: 'balanced', price: 'mid', feature: 'battery', use: 'outdoor', size: 'medium', color: 'grey', thb: 2890 },
  { id: 'S49', name: 'ซาวด์บาร์สีพาสเทล', type: 'soundbar', style: 'minimal', sound: 'balanced', price: 'mid', feature: 'multiroom', use: 'room', size: 'compact', color: 'pastel', thb: 1990 },
  { id: 'S50', name: 'ซาวด์บาร์คาราโอเกะ มีไมค์', type: 'soundbar', style: 'rgb', sound: 'vocal', price: 'upper', feature: 'battery', use: 'party', size: 'large', color: 'colorful', thb: 4290 },
  { id: 'S51', name: 'ลำโพงคอมคู่ ไร้สาย สีขาว', type: 'desktop', style: 'minimal', sound: 'balanced', price: 'budget', feature: 'battery', use: 'desk', size: 'compact', color: 'white', thb: 690 },
  { id: 'S52', name: 'ลำโพงมอนิเตอร์สตูดิโอ', type: 'desktop', style: 'minimal', sound: 'vocal', price: 'premium', feature: 'multiroom', use: 'desk', size: 'medium', color: 'black', thb: 9900 },
  { id: 'S53', name: 'ลำโพงคอม ไฟ RGB เบสแน่น', type: 'desktop', style: 'rgb', sound: 'bass', price: 'mid', feature: 'multiroom', use: 'desk', size: 'medium', color: 'colorful', thb: 1890 },
  { id: 'S54', name: 'ลำโพงตั้งโต๊ะเรโทร ปุ่มหมุนไม้', type: 'desktop', style: 'retro', sound: 'balanced', price: 'mid', feature: 'battery', use: 'desk', size: 'compact', color: 'wood', thb: 2490 },
  { id: 'S55', name: 'ลำโพงคอมพร้อมซับ 2.1', type: 'desktop', style: 'minimal', sound: 'bass', price: 'upper', feature: 'multiroom', use: 'desk', size: 'large', color: 'black', thb: 3490 },
  { id: 'S56', name: 'ลำโพงตั้งโต๊ะมีจอเล็ก สั่งด้วยเสียง', type: 'desktop', style: 'minimal', sound: 'vocal', price: 'upper', feature: 'assistant', use: 'desk', size: 'compact', color: 'white', thb: 3990 },
  { id: 'S57', name: 'ลำโพงตั้งโต๊ะทรงกลม สีพาสเทล', type: 'desktop', style: 'minimal', sound: 'balanced', price: 'budget', feature: 'battery', use: 'room', size: 'compact', color: 'pastel', thb: 890 },
  { id: 'S58', name: 'ลำโพงคอมบอดี้อะลูมิเนียม', type: 'desktop', style: 'rugged', sound: 'surround', price: 'upper', feature: 'multiroom', use: 'desk', size: 'medium', color: 'grey', thb: 4590 },
  { id: 'S59', name: 'ลำโพงตั้งโต๊ะเกมมิ่ง เสียงรอบทิศ', type: 'desktop', style: 'rgb', sound: 'surround', price: 'mid', feature: 'assistant', use: 'desk', size: 'medium', color: 'colorful', thb: 2690 },
  { id: 'S60', name: 'ลำโพงตั้งโต๊ะกันน้ำ ใช้ในครัว', type: 'desktop', style: 'rugged', sound: 'vocal', price: 'budget', feature: 'waterproof', use: 'room', size: 'compact', color: 'white', thb: 790 },
]

/**
 * Real brands a speaker card can carry. Each card lists only brands that really sell that kind of speaker
 * at roughly that price and look (a soundbar never gets a brand that makes no soundbars, a retro wood speaker
 * leans to retro brands, a gaming one to gaming brands). For each person, one brand per card is drawn at random
 * from its list, so the same model is seen under two or three brands across people. That keeps brand from being
 * tied one-to-one to the other attributes, and the dataset can tell a liking for the brand apart from a liking
 * for the type, sound or price. The brand shown is saved with the pick and with every Like / Not Like label.
 * Used in 2.4.0–2.6.x only: since 2.7.0 cards carry no brand and the brand column stays empty.
 */
export const SPEAKER_BRANDS: Record<string, string[]> = {
  S01: ['Anker Soundcore', 'Tribit', 'Xiaomi'], S02: ['Google', 'Amazon', 'Xiaomi'], S03: ['Edifier', 'Yamaha', 'Audioengine'], S04: ['JBL', 'Sony', 'LG'],
  S05: ['JBL', 'Sony', 'Anker Soundcore'], S06: ['Marshall', 'Amazon', 'Google'], S07: ['Sonos', 'KEF', 'Audioengine'], S08: ['JBL', 'Sony'],
  S09: ['Xiaomi', 'Tribit', 'Anker Soundcore'], S10: ['Apple', 'Google', 'Amazon'], S11: ['Edifier', 'Microlab'], S12: ['Anker Soundcore', 'Tribit', 'Xiaomi'],
  S13: ['Aiwa', 'Philips'], S14: ['Marshall', 'Harman Kardon'], S15: ['Xiaomi', 'Amazon'], S16: ['Creative', 'Logitech', 'Microlab'],
  S17: ['Aiwa', 'Philips'], S18: ['Amazon', 'Google', 'Xiaomi'], S19: ['Bang & Olufsen', 'Bose', 'Sonos'], S20: ['KEF', 'Yamaha', 'Audioengine'],
  S21: ['Marshall', 'Anker Soundcore'], S22: ['JBL', 'Anker Soundcore', 'Tribit'], S23: ['Ultimate Ears', 'JBL'], S24: ['Bose', 'Ultimate Ears', 'JBL'],
  S25: ['Google', 'Amazon'], S26: ['Amazon', 'Xiaomi'], S27: ['Amazon', 'Google', 'Xiaomi'], S28: ['Marshall', 'Sonos', 'Bose'],
  S29: ['Bose', 'Sonos'], S30: ['Edifier', 'Creative'], S31: ['Edifier', 'Microlab'], S32: ['Philips', 'Aiwa'],
  S33: ['Sonos', 'KEF', 'Bose'], S34: ['Microlab', 'Edifier'], S35: ['Aiwa', 'Philips'], S36: ['JBL', 'Sony'],
  S37: ['Aiwa', 'Philips'], S38: ['Sony', 'JBL', 'Bose'], S39: ['Marshall', 'Aiwa'], S40: ['Sony', 'LG', 'JBL'],
  S41: ['Samsung', 'LG', 'Sony'], S42: ['Samsung', 'Sony', 'JBL'], S43: ['Xiaomi', 'Creative', 'Edifier'], S44: ['Bose', 'Sonos', 'Samsung'],
  S45: ['Razer', 'Creative'], S46: ['Yamaha', 'Philips'], S47: ['Sonos', 'Bose', 'Samsung', 'Sony'], S48: ['Xiaomi', 'Creative'],
  S49: ['Xiaomi', 'Creative'], S50: ['LG', 'Aiwa'], S51: ['Logitech', 'Creative', 'Microlab'], S52: ['Yamaha', 'KRK', 'Audioengine'],
  S53: ['Razer', 'Creative', 'Logitech'], S54: ['Marshall', 'Edifier'], S55: ['Logitech', 'Creative', 'Edifier'], S56: ['Google', 'Amazon'],
  S57: ['Xiaomi', 'Anker Soundcore', 'Tribit'], S58: ['Edifier', 'Harman Kardon', 'Audioengine'], S59: ['Razer', 'Creative', 'Logitech'], S60: ['Xiaomi', 'Tribit', 'Anker Soundcore'],
}
export const BRANDS = [...new Set(Object.values(SPEAKER_BRANDS).flat())].sort()

export const TH = {
  type: { portable: 'พกพา', smart: 'อัจฉริยะ', bookshelf: 'วางชั้น', party: 'ปาร์ตี้', soundbar: 'ซาวด์บาร์', desktop: 'ตั้งโต๊ะ/คอม' },
  style: { minimal: 'มินิมอล', retro: 'เรโทร', rugged: 'สายลุย', rgb: 'ไฟ RGB' },
  sound: { bass: 'เบสหนัก', balanced: 'เสียงสมดุล', vocal: 'เสียงร้องชัด', surround: 'รอบทิศ 360°' },
  price: { budget: 'ไม่เกิน 1,000 บาท', mid: '1,000–3,000 บาท', upper: '3,000–8,000 บาท', premium: 'มากกว่า 8,000 บาท' },
  feature: { waterproof: 'กันน้ำ', battery: 'แบตอึด', assistant: 'สั่งด้วยเสียง', multiroom: 'ต่อหลายตัวได้' },
  use: { room: 'ห้องนอน/ห้องนั่งเล่น', outdoor: 'นอกบ้าน เที่ยว', party: 'ปาร์ตี้ สังสรรค์', desk: 'โต๊ะทำงาน' },
} as const
export const TH_SIZE = { compact: 'ขนาดเล็ก', medium: 'ขนาดกลาง', large: 'ขนาดใหญ่' } as const
export const TH_COLOR = { black: 'สีดำ', white: 'สีขาว', grey: 'สีเทา', wood: 'ลายไม้', colorful: 'หลากสี', pastel: 'สีพาสเทล' } as const
const COLOR_TONE: Record<Speaker['color'], string> = { black: '#3a3a44', white: '#b9bfc6', grey: '#7d8794', wood: '#8a5a2b', colorful: '#e0337a', pastel: '#e8a0b4' }

const STYLE_TONE: Record<Speaker['style'], string> = { minimal: '#7d8794', retro: '#8a5a2b', rugged: '#4f7a3a', rgb: '#e0337a' }
const TYPE_ICON: Record<Speaker['type'], string> = { portable: 'spk_portable', smart: 'spk_smart', bookshelf: 'spk_bookshelf', party: 'spk_party', soundbar: 'spk_soundbar', desktop: 'spk_desktop' }
const FIELD_KEY: Record<SpeakerField, keyof typeof TH> = {
  speaker_type: 'type', speaker_style: 'style', speaker_sound: 'sound', speaker_price: 'price', speaker_feature: 'feature', speaker_use: 'use',
}

/** English one-line description used in the fine-tuning export. */
export function speakerText(s: Speaker, brand?: string | null): string {
  return `${brand ? `${brand} ` : ''}${s.type} speaker, ${s.size}, ${s.color}, ${s.style} design, ${s.sound} sound, ${s.feature}, for ${s.use}, ${s.thb} THB (${s.price})`
}

export interface Option {
  id: string
  name: string
  detail: string
  badge?: string
  icon: string
  tone: string
  isSpeaker: boolean
  value?: string
  /** Speakers: the brand shown on the card for this person. */
  brand?: string
}

export interface Round {
  id: string
  kind: 'mixed' | 'taste' | 'speaker' | 'check' | 'ask'
  activity: ActivityId
  field?: SpeakerField
  prompt: string
  hint: string
  options: Option[]
  /** Text of the "none of these" button; set on every round that shows speakers. */
  noneLabel?: string
  /** For the attention check: the option the person was asked to pick. */
  expect?: string
  /**
   * The step builds on an earlier step: the items listed for the person's pick there are added to this
   * step's options (e.g. a swimmer sees goggles, a runner sees running shoes), and the step says what it follows.
   */
  link?: { round: string; items?: Record<string, Option[]>; fallback?: Option[] }
  /**
   * When earlier picks show an interest in music (two picks of a speaker, headphones, a guitar…), one ordinary item is
   * swapped for a music item. The speakers stay the same and the number of options stays the same.
   */
  musicSwap?: { out: string; in: Option }
  /** Set once the step is shown: the earlier pick it built on, and whether the music item was swapped in. */
  builtOn?: string | null
  builtOnName?: string | null
  music?: boolean | null
  /** Random per person, set when the steps are built: places linked items in a fixed, random order for this person. */
  seed?: number
}

/** Picks that show an interest in music. Any speaker picked counts too. */
export const MUSIC_CUES = new Set([
  'decor_guitar', 'item_headphones', 'wg_earbuds', 'wg_swim_audio', 'wg_openear',
  'fin_headphones', 'gear_guitar', 'bp_ukulele', 'gs_headset', 'pb_mic',
])
/** Two signs are needed, so one stray click on a speaker doesn't count as an interest in music. */
export const MUSIC_MIN_CUES = 2
/**
 * A speaker picked where only speakers are shown (kind 'speaker', the home speaker step) is not a sign of an interest
 * in music: everyone is asked to choose one there. Only a speaker that won against other things counts.
 */
export const musicCues = (before: { picked: string; picked_is_speaker: boolean; kind?: string }[]) =>
  before.filter(p => (p.picked_is_speaker && p.kind !== 'speaker') || MUSIC_CUES.has(p.picked)).length

export const NONE_ID = 'none'

export function speakerOption(s: Speaker, field?: SpeakerField, brand?: string): Option {
  const key = field ? FIELD_KEY[field] : undefined
  return {
    ...(brand ? { brand } : {}),
    id: s.id,
    name: s.name,
    detail: `${TH.sound[s.sound]} · ${TH.feature[s.feature]} · ${TH_SIZE[s.size]} · ${s.thb.toLocaleString('th-TH')} บาท`,
    icon: TYPE_ICON[s.type],
    tone: COLOR_TONE[s.color] ?? STYLE_TONE[s.style],
    isSpeaker: true,
    value: key ? s[key] : undefined,
  }
}

/** Same order every time for the same seed (so a step looks the same when the person goes back to it). */
const seeded = <T,>(a: T[], seed: number): T[] => {
  let t = seed >>> 0
  const rnd = () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

/**
 * Where each speaker makes sense. Checked by hand against its name, type and size, so a kitchen speaker
 * only shows in the kitchen, a computer speaker only on a desk or a gaming corner, and a big party speaker
 * never on a desk. In the mixed steps a speaker is one more thing you could bring or place. The home activity is the one
 * place with a speaker-only step (one step per kind of accessory); no step asks about music.
 * The workout step shows no speaker at all (people don't carry one to work out); its audio item is earbuds.
 */
export type Scene = 'decor' | 'tv' | 'desk' | 'kitchen' | 'trip' | 'beach' | 'game' | 'party'
export const SPEAKER_SCENES: Record<string, Scene[]> = {
  S01: ['trip', 'beach'], S02: ['decor', 'kitchen'], S03: ['decor', 'tv'], S04: ['party'], S05: ['desk', 'trip'],
  S06: ['decor', 'kitchen'], S07: ['decor', 'tv'], S08: ['party', 'beach'], S09: ['party', 'trip'], S10: ['decor', 'tv'],
  S11: ['desk'], S12: ['trip', 'beach'], S13: ['party', 'tv'], S14: ['trip', 'decor'], S15: ['game', 'desk'],
  S16: ['game', 'desk'], S17: ['party'], S18: ['kitchen'], S19: ['beach', 'trip'], S20: ['desk', 'decor'],
  S21: ['decor', 'kitchen'], S22: ['beach', 'party'], S23: ['beach'], S24: ['desk', 'kitchen'], S25: ['kitchen', 'desk'],
  S26: ['game', 'party'], S27: ['kitchen', 'decor'], S28: ['decor', 'tv'], S29: ['beach', 'trip'], S30: ['game', 'tv'],
  S31: ['desk'], S32: ['desk', 'kitchen'], S33: ['tv', 'decor'], S34: ['decor', 'tv'], S35: ['party'],
  S36: ['trip', 'beach'], S37: ['party'], S38: ['party'], S39: ['trip', 'party'], S40: ['tv', 'party'],
  S41: ['tv'], S42: ['tv'], S43: ['desk', 'game'], S44: ['tv'], S45: ['game'],
  S46: ['tv'], S47: ['tv'], S48: ['trip'], S49: ['tv'], S50: ['party'],
  S51: ['desk'], S52: ['desk'], S53: ['game', 'desk'], S54: ['desk', 'decor'], S55: ['game', 'desk'],
  S56: ['desk', 'kitchen'], S57: ['decor', 'desk'], S58: ['desk', 'game'], S59: ['game'], S60: ['kitchen'],
}

/**
 * How many speakers each step shows. In the mixed steps the rest of the step is non-audio items. The home speaker step
 * (kind 'speaker') shows speakers only: the home activity is split into one step per kind of accessory (lamp, plant,
 * wall decor, speaker, scent), so the person picks a speaker from speakers there. Since 2.6.0 that step shows all six
 * speaker types, one model of each, so the pick is a choice across every type (a full choice set) and not a choice
 * among whichever four types happened to be drawn.
 */
export const SCENE_SPEAKERS = {
  home_speaker: 6, desk_finish: 3, kitchen_gadget: 2, trip_gear: 2,
  beach_pack: 3, game_setup: 3, party_bring: 4,
} as const
export type SceneRound = keyof typeof SCENE_SPEAKERS
/** Different speaker models one person sees in the whole test. */
export const TOTAL_SPEAKERS = Object.values(SCENE_SPEAKERS).reduce((x, y) => x + y, 0)
/** Which scene each step draws its speakers for (exported for the tests). */
export const SCENE_POOL: Record<SceneRound, Scene[]> = {
  home_speaker: ['decor', 'tv'], desk_finish: ['desk'], kitchen_gadget: ['kitchen'], trip_gear: ['trip'],
  beach_pack: ['beach'], game_setup: ['game'], party_bring: ['party'],
}
export const fitsScene = (scene: Scene, s: Speaker) => (SPEAKER_SCENES[s.id] ?? []).includes(scene)
/** True when the speaker suits one of the scenes this step draws from. */
export const fitsRound = (round: SceneRound, s: Speaker) => SCENE_POOL[round].some(sc => fitsScene(sc, s))

/** The steps that show one speaker of every type (all six). */
export const ALL_TYPES_ROUNDS: readonly SceneRound[] = ['home_speaker']
// Most constrained scenes are filled first: the home speaker step needs one living-room model of every type,
// and portable, party and desktop speakers have only two such models each, so it goes before the others.
const DRAW_ORDER: SceneRound[] = ['home_speaker', 'beach_pack', 'trip_gear', 'kitchen_gadget', 'party_bring', 'game_setup', 'desk_finish']

/**
 * Speakers for one person with no model shown twice (23 different models out of 60).
 * The draw is random and does not depend on any answer, so which speakers a person sees is never
 * steered by what they picked earlier (the answers only change the non-speaker items around them).
 * Inside a step, speakers of different types are preferred, so a pick says which type the person goes for.
 * Random with retries; returns null in the rare case it can't fill every step.
 */
function drawSpeakers(): Record<SceneRound, Speaker[]> | null {
  const used = new Set<string>()
  const out = {} as Record<SceneRound, Speaker[]>
  for (const round of DRAW_ORDER) {
    const n = SCENE_SPEAKERS[round]
    const pool = shuffle(SPEAKERS.filter(x => fitsRound(round, x) && !used.has(x.id)))
    const pick: Speaker[] = []
    for (const x of pool) if (pick.length < n && !pick.some(y => y.type === x.type)) pick.push(x)
    for (const x of pool) if (pick.length < n && !pick.includes(x)) pick.push(x)
    // a scene with one type only says nothing about type: draw again
    if (pick.length < n || (n > 1 && new Set(pick.map(x => x.type)).size < 2)) return null
    // a step that shows every type must have each type exactly once
    if (ALL_TYPES_ROUNDS.includes(round) && new Set(pick.map(x => x.type)).size !== n) return null
    pick.forEach(x => used.add(x.id))
    out[round] = pick
  }
  return out
}

/** One brand for this card, at random from the brands that really sell this kind of speaker. Never depends on an answer. */
export const drawBrand = (s: Speaker): string => {
  const list = SPEAKER_BRANDS[s.id]
  return list[Math.floor(Math.random() * list.length)]
}

const N = (id: string, name: string, detail: string, icon: string, tone: string, value?: string): Option =>
  ({ id, name, detail, icon, tone, isSpeaker: false, value: value ?? id })
const C = (id: string, name: string, tone: string): Option => N(id, name, '', 'swatch', tone)

export const NONE_LABEL = 'ไม่ถูกใจสักอัน'

export interface Activity { id: ActivityId; title: string; scene: string; icon: string; tone: string }

export const ACTIVITIES: Activity[] = [
  { id: 'home', title: 'แต่งบ้านหลังใหม่', scene: 'คุณเพิ่งย้ายเข้าบ้านใหม่ มาแต่งให้เป็นแบบของคุณกัน', icon: 'home', tone: '#4f8a7a' },
  { id: 'desk', title: 'จัดมุมทำงาน', scene: 'จัดมุมทำงานหรืออ่านหนังสือให้เข้ากับตัวคุณ', icon: 'place_desk', tone: '#3f7cac' },
  { id: 'kitchen', title: 'ทำอาหารมื้อเย็น', scene: 'วันนี้อยู่บ้าน ตั้งใจทำอาหารเองสักมื้อ', icon: 'place_kitchen', tone: '#d9843c' },
  { id: 'trip', title: 'ทริปแคมป์ปิ้ง', scene: 'วันหยุดยาวนี้ไปกางเต็นท์กับเพื่อน เตรียมของกัน', icon: 'place_tent', tone: '#e0582f' },
  { id: 'workout', title: 'วันออกกำลังกาย', scene: 'ตั้งใจว่าสัปดาห์นี้จะออกกำลังให้ได้ เลือกแบบที่ใช่', icon: 'place_gym', tone: '#2f9f8f' },
  { id: 'beach', title: 'วันหยุดริมทะเล', scene: 'ได้หยุดหนึ่งวันเต็ม ๆ ไปเที่ยวทะเลกัน', icon: 'place_beach', tone: '#2f8fd0' },
  { id: 'game', title: 'คืนเล่นเกม', scene: 'คืนวันศุกร์ว่างทั้งคืน ได้เวลาเล่นเกมแล้ว', icon: 'place_game', tone: '#6a4c93' },
  { id: 'party', title: 'ปาร์ตี้ที่บ้านเพื่อน', scene: 'คืนนี้มีปาร์ตี้เล็ก ๆ ที่บ้านเพื่อน', icon: 'place_party', tone: '#c46b8a' },
]

/**
 * One screen of the journey: an activity intro, a page of 4 personality items, or one pick step.
 * A pick step with onlyIf shows only when the person did not pick `not` in that earlier step
 * (no step uses it now; kept so the journey can branch again later).
 */
export type Screen =
  | { type: 'intro'; activity: ActivityId }
  | { type: 'items'; activity: ActivityId; items: string[] }
  | { type: 'pick'; activity: ActivityId; round: string; onlyIf?: { round: string; not: string } }

/** Order of screens: every activity alternates pick steps with pages of personality items. */
export const SCREENS: Screen[] = [
  { type: 'intro', activity: 'home' },
  { type: 'pick', activity: 'home', round: 'home_wall' },
  { type: 'items', activity: 'home', items: ['h1', 'h3', 'h5', 'h7'] },
  { type: 'pick', activity: 'home', round: 'home_light' },
  { type: 'pick', activity: 'home', round: 'home_plant' },
  { type: 'items', activity: 'home', items: ['h2', 'h4', 'h6', 'h8'] },
  { type: 'pick', activity: 'home', round: 'home_art' },
  { type: 'pick', activity: 'home', round: 'home_speaker' },
  { type: 'pick', activity: 'home', round: 'home_scent' },
  { type: 'intro', activity: 'desk' },
  { type: 'pick', activity: 'desk', round: 'desk_light' },
  { type: 'items', activity: 'desk', items: ['d1', 'd3', 'd5', 'd7'] },
  { type: 'pick', activity: 'desk', round: 'desk_item' },
  { type: 'items', activity: 'desk', items: ['d2', 'd4', 'd6', 'd8'] },
  { type: 'pick', activity: 'desk', round: 'desk_finish' },
  { type: 'intro', activity: 'kitchen' },
  { type: 'pick', activity: 'kitchen', round: 'kitchen_menu' },
  { type: 'items', activity: 'kitchen', items: ['k1', 'k2', 'k3', 'k4'] },
  { type: 'pick', activity: 'kitchen', round: 'kitchen_gadget' },
  { type: 'intro', activity: 'trip' },
  { type: 'pick', activity: 'trip', round: 'trip_shoes' },
  { type: 'items', activity: 'trip', items: ['t1', 't3', 't5', 't7'] },
  { type: 'pick', activity: 'trip', round: 'trip_bag' },
  { type: 'pick', activity: 'trip', round: 'trip_check' },
  { type: 'items', activity: 'trip', items: ['t2', 't4', 't6', 't8'] },
  { type: 'pick', activity: 'trip', round: 'trip_gear' },
  { type: 'intro', activity: 'workout' },
  { type: 'pick', activity: 'workout', round: 'workout_type' },
  { type: 'items', activity: 'workout', items: ['w1', 'w2', 'w3', 'w4'] },
  { type: 'pick', activity: 'workout', round: 'workout_gear' },
  { type: 'intro', activity: 'beach' },
  { type: 'pick', activity: 'beach', round: 'beach_spot' },
  { type: 'items', activity: 'beach', items: ['b1', 'b2', 'b3', 'b4'] },
  { type: 'pick', activity: 'beach', round: 'beach_pack' },
  { type: 'intro', activity: 'game' },
  { type: 'pick', activity: 'game', round: 'game_genre' },
  { type: 'items', activity: 'game', items: ['g1', 'g2', 'g3', 'g4'] },
  { type: 'pick', activity: 'game', round: 'game_setup' },
  { type: 'intro', activity: 'party' },
  { type: 'pick', activity: 'party', round: 'party_food' },
  { type: 'items', activity: 'party', items: ['p1', 'p3', 'p5', 'p7'] },
  { type: 'pick', activity: 'party', round: 'party_light' },
  { type: 'items', activity: 'party', items: ['p2', 'p4', 'p6', 'p8'] },
  { type: 'pick', activity: 'party', round: 'party_bring' },
]

/** True when this screen should show, given the picks so far (round id → picked option id). */
export function screenShows(s: Screen, picked: Record<string, string | undefined>): boolean {
  if (s.type !== 'pick' || !s.onlyIf) return true
  const prev = picked[s.onlyIf.round]
  return prev !== undefined && prev !== s.onlyIf.not
}

/**
 * The step as this person sees it, given their earlier picks (in the order they were made).
 * Only non-speaker items change; the speakers drawn for the step are the same whatever the person answered.
 */
export function resolveRound(r: Round, before: { round: string; picked: string; picked_is_speaker: boolean; kind?: string }[], all: Round[]): Round {
  let options = r.options
  let builtOn: string | null = null, builtOnName: string | null = null
  if (r.link) {
    const prev = before.find(p => p.round === r.link!.round)
    builtOn = prev?.picked ?? null
    builtOnName = all.find(x => x.id === r.link!.round)?.options.find(o => o.id === builtOn)?.name ?? null
    const extra = (builtOn && r.link.items?.[builtOn]) || r.link.fallback || []
    options = [...extra, ...options]
  }
  let music: boolean | null = null
  if (r.musicSwap) {
    music = musicCues(before) >= MUSIC_MIN_CUES
    const swap = r.musicSwap
    if (music) options = options.map(o => (o.id === swap.out ? swap.in : o))
  }
  const changed = options !== r.options
  return { ...r, options: changed && r.kind !== 'ask' ? seeded(options, r.seed ?? 1) : options, builtOn, builtOnName, music }
}

/** Pick steps for one person: speakers are drawn at random from the catalog and no model is shown twice. */
export function buildRounds(): Round[] {
  let d = drawSpeakers()
  for (let t = 0; !d && t < 500; t++) d = drawSpeakers()
  if (!d) throw new Error('could not draw speakers')
  // speakers in a scene record their type as picked_value, so the picks CSV shows which type won
  // since 2.7.0 speaker cards show no brand (the person judges the speaker itself); rows from 2.4.0–2.6.x carry one
  const sp = (round: SceneRound) => d[round].map(s => speakerOption(s, 'speaker_type'))
  const R = (id: string, activity: ActivityId, kind: Round['kind'], prompt: string, hint: string, options: Option[], field?: SpeakerField, more: Partial<Round> = {}): Round =>
    // every round's options are shuffled per person, so no option (e.g. a speaker in a scene) always sits in the same slot
    ({ id, activity, kind, prompt, hint, options: kind === 'ask' ? options : shuffle(options), field, noneLabel: kind === 'check' || kind === 'ask' ? undefined : NONE_LABEL, seed: Math.floor(Math.random() * 2 ** 31), ...more })
  const S = (id: SceneRound, activity: ActivityId, prompt: string, hint: string, items: Option[], more: Partial<Round> = {}): Round =>
    R(id, activity, 'mixed', prompt, hint, [...items, ...sp(id)], 'speaker_type', more)
  return [
    // ── แต่งบ้าน
    R('home_wall', 'home', 'taste', 'เลือกสีผนังห้องนั่งเล่น', 'สีไหนที่อยู่แล้วสบายใจที่สุด', [
      C('wall_white', 'ขาวนวล', '#f3ecdc'), C('wall_grey', 'เทาหมอก', '#a9b0b7'), C('wall_beige', 'เบจไม้', '#d8b98f'), C('wall_sage', 'เขียวเซจ', '#9cb39a'),
      C('wall_sky', 'ฟ้าพาสเทล', '#a9cfe8'), C('wall_navy', 'กรมท่า', '#2c3e70'), C('wall_terracotta', 'ส้มอิฐ', '#c4683f'), C('wall_peach', 'ชมพูพีช', '#f2b8a2')]),
    // one step per kind of accessory: each step shows only that kind of thing
    R('home_light', 'home', 'taste', 'เลือกโคมไฟให้มุมนั่งเล่น', 'เลือกได้ชิ้นเดียว', [
      N('lamp_floor', 'โคมไฟตั้งพื้นทรงสูง', 'แสงอุ่นทั่วมุมห้อง', 'lamp', '#ffc845'), N('lamp_table', 'โคมไฟตั้งโต๊ะเซรามิก', 'วางข้างโซฟาพอดี', 'lamp', '#d8b98f'),
      N('lamp_pendant', 'โคมไฟห้อยเพดานงานสาน', 'อบอุ่นแบบธรรมชาติ', 'lantern', '#8a5a2b'), N('lamp_strip', 'ไฟเส้น LED หลังทีวี', 'เปลี่ยนสีได้ตามอารมณ์', 'bulb', '#e0337a'),
      N('lamp_salt', 'โคมไฟหินเกลือ', 'แสงส้มนวล ๆ', 'lamp', '#f08a24'), N('lamp_smart', 'หลอดไฟอัจฉริยะ สั่งผ่านมือถือ', 'ตั้งเวลาเปิดปิดได้', 'bulb', '#3f7cac'),
      N('lamp_arc', 'โคมไฟก้านโค้งเหนือโซฟา', 'ส่องลงมาตรงที่นั่งอ่านหนังสือ', 'lamp', '#2c3e70'), N('lamp_lantern', 'ตะเกียงไฟวินเทจ', 'แสงสลัว ๆ แบบคาเฟ่', 'lantern', '#c4683f')]),
    R('home_plant', 'home', 'taste', 'เลือกต้นไม้หรือของสีเขียวมาวางในห้อง', 'เลือกได้อย่างเดียว', [
      N('plant_monstera', 'มอนสเตอร่าใบใหญ่', 'มุมห้องดูมีชีวิต', 'plant', '#4f7a3a'), N('plant_fig', 'ไทรใบสักในกระถางดินเผา', 'สูงโปร่ง ดูโล่ง', 'plant', '#2f6b3a'),
      N('plant_cactus', 'แคคตัสหลายกระถาง', 'ดูแลง่าย ไม่ต้องรดน้ำบ่อย', 'plant', '#9cb39a'), N('plant_hanging', 'พลูด่างแขวนริมหน้าต่าง', 'ใบห้อยลงมาสวย ๆ', 'plant', '#4f8a7a'),
      N('plant_bonsai', 'บอนไซ', 'ค่อย ๆ ตัดแต่งเป็นงานอดิเรก', 'plant', '#5b4636'), N('plant_dried', 'แจกันดอกไม้แห้ง', 'ไม่ต้องดูแลเลย', 'vase', '#d8b98f'),
      N('plant_herb', 'กระถางสมุนไพรริมหน้าต่าง', 'โหระพา สะระแหน่ เด็ดมาทำกับข้าวได้', 'pot', '#6b8e23'), N('plant_terrarium', 'สวนขวดแก้วใบเล็ก', 'ต้นไม้จิ๋วในโหลแก้ว', 'vase', '#4f8a7a')]),
    R('home_art', 'home', 'taste', 'เลือกของแต่งผนังห้องนั่งเล่น', 'เลือกได้ชิ้นเดียว', [
      N('art_poster', 'โปสเตอร์หนังเรื่องโปรดใส่กรอบ', 'บอกว่าเราชอบอะไร', 'frame', '#d9443c'), N('art_canvas', 'ภาพวาดสีน้ำมัน', 'งานศิลปะชิ้นโปรด', 'frame', '#6a4c93'),
      N('art_mirror', 'กระจกบานใหญ่ทรงโค้ง', 'ห้องดูกว้างขึ้น', 'window', '#a9cfe8'), N('art_shelf', 'ชั้นลอยโชว์ของสะสม', 'ตั้งของที่ชอบให้เห็น', 'shelf', '#8a5a2b'),
      N('decor_guitar', 'กีตาร์โปร่งแขวนผนัง', 'แต่งผนังได้ หยิบมาเล่นได้', 'guitar', '#c46b8a'), N('art_photos', 'รูปถ่ายกับคนที่รัก', 'เรียงเป็นแกลเลอรีเล็ก ๆ', 'frame', '#f2a516'),
      N('art_clock', 'นาฬิกาแขวนผนังดีไซน์เก๋', 'ใช้งานได้และสวยด้วย', 'clock', '#3f7cac'), N('art_books', 'ชั้นหนังสือติดผนัง', 'เรียงหนังสือเล่มโปรด', 'book', '#5b4636')]),
    R('home_speaker', 'home', 'speaker', 'เลือกลำโพงสำหรับห้องนั่งเล่น', 'เลือกได้ตัวเดียว', sp('home_speaker'), 'speaker_type'),
    R('home_scent', 'home', 'taste', 'อยากให้ห้องมีกลิ่นแบบไหน', 'เลือกได้อย่างเดียว', [
      N('scent_candle', 'เทียนหอม', 'จุดตอนเย็นให้ผ่อนคลาย', 'candle', '#f08a24'), N('scent_diffuser', 'เครื่องพ่นอโรมา', 'ห้องหอมทั้งวัน', 'diffuser', '#9cb39a'),
      N('scent_reed', 'ก้านไม้หอมในขวดแก้ว', 'หอมเบา ๆ ไม่ต้องเสียบปลั๊ก', 'vase', '#d8b98f'), N('scent_incense', 'กำยาน', 'กลิ่นหอมแบบดั้งเดิม', 'candle', '#8a5a2b'),
      N('scent_flowers', 'ดอกไม้สดในแจกัน', 'หอมตามธรรมชาติ', 'vase', '#e0337a'), N('scent_fresh', 'เปิดหน้าต่างให้ลมเข้า', 'ไม่ชอบกลิ่นปรุงแต่ง', 'window', '#a9cfe8'),
      N('scent_spray', 'สเปรย์หอมปรับอากาศ', 'ฉีดทีเดียวหอมทันที', 'bottle', '#c46b8a'), N('scent_coffee', 'กลิ่นกาแฟคั่วในห้อง', 'ชงกาแฟเองทุกเช้า', 'mug', '#6f4e37')]),
    // ── มุมทำงาน
    R('desk_light', 'desk', 'taste', 'แสงไฟแบบไหนที่ทำงานได้ดีที่สุด', 'นึกถึงมุมที่นั่งนาน ๆ', [
      N('light_daylight', 'ไฟขาวสว่าง', 'ชัด ตื่นตัว', 'bulb', '#e8eef5'), N('light_warm', 'ไฟส้มอุ่น', 'สบายตา ผ่อนคลาย', 'bulb', '#ffb347'),
      N('light_rgb', 'ไฟ RGB เปลี่ยนสี', 'ปรับตามอารมณ์', 'bulb', '#e0337a'), N('light_window', 'แสงธรรมชาติริมหน้าต่าง', 'เห็นวิวข้างนอก', 'window', '#a9cfe8'),
      N('light_reading', 'โคมไฟอ่านหนังสือ', 'ส่องเฉพาะจุด', 'lamp', '#4f8a7a'), N('light_strip', 'ไฟเส้นหลังจอ', 'ลดแสงจ้า ดูเท่', 'bulb', '#6a4c93')]),
    R('desk_item', 'desk', 'taste', 'ของบนโต๊ะที่ขาดไม่ได้', 'เลือกได้ชิ้นเดียว', [
      N('item_mug', 'แก้วกาแฟใบโปรด', 'เติมพลังระหว่างวัน', 'mug', '#8a5a2b'), N('item_cactus', 'ต้นไม้จิ๋ว', 'สีเขียวบนโต๊ะ', 'plant', '#4f7a3a'),
      N('item_planner', 'สมุดแพลนเนอร์', 'จดทุกอย่างให้เป็นระบบ', 'book', '#2c3e70'), N('item_keyboard', 'คีย์บอร์ดแมคคานิคอล', 'พิมพ์มันมือ', 'keyboard', '#4b2a8a'),
      N('item_figure', 'ฟิกเกอร์ตัวโปรด', 'ของสะสมที่ชอบ', 'figure', '#f08a24'), N('item_headphones', 'หูฟังครอบหูตัวโปรด', 'ใส่แล้วโฟกัสงานได้', 'headphones', '#a9b0b7')]),
    S('desk_finish', 'desk', 'เหลืองบอีกนิด เติมของชิ้นสุดท้ายบนโต๊ะ', 'เลือกได้ชิ้นเดียว', [
      N('fin_charger', 'แท่นชาร์จไร้สาย', 'วางมือถือแล้วชาร์จเลย', 'powerbank', '#2fbf9b'), N('fin_deskpad', 'แผ่นรองโต๊ะหนัง', 'โต๊ะดูเรียบร้อยขึ้น', 'rug', '#5b4636'),
      N('fin_monitor', 'ชั้นวางจอมีลิ้นชัก', 'จอสูงพอดีตา เก็บของได้', 'shelf', '#7d8794'), N('fin_board', 'บอร์ดแปะโน้ต', 'แปะงานที่ต้องทำให้เห็น', 'frame', '#ffc845')],
      { musicSwap: { out: 'fin_board', in: N('fin_headphones', 'หูฟังตัดเสียงรบกวน', 'ทำงานได้ไม่มีอะไรกวน', 'headphones', '#2c3e70') } }),
    // ── ทำอาหาร
    R('kitchen_menu', 'kitchen', 'taste', 'มื้อเย็นนี้อยากทำเมนูไหน', 'เลือกเมนูเดียว', [
      N('menu_kaprao', 'ผัดกะเพรา ไข่ดาว', 'ง่าย อร่อยแน่นอน', 'food', '#d9443c'), N('menu_pasta', 'สปาเกตตี', 'ทำทีเดียวกินได้หลายคน', 'food', '#f2a516'),
      N('menu_curry', 'แกงเขียวหวาน', 'ตำพริกแกงเองให้หอม', 'food', '#4f7a3a'), N('menu_steak', 'สเต๊กกับมันบด', 'มื้อพิเศษให้ตัวเอง', 'food', '#8a5a2b'),
      N('menu_salad', 'สลัดกับอกไก่', 'เบา ๆ สดชื่น', 'food', '#2fbf9b'), N('menu_bake', 'อบขนมไว้กินทั้งสัปดาห์', 'บ้านหอมกลิ่นเนย', 'food', '#c46b8a')]),
    S('kitchen_gadget', 'kitchen', 'ระหว่างทำเมนูนี้ อยากได้ของในครัวมาเพิ่มสักชิ้น', 'เลือกได้ชิ้นเดียว', [
      N('kit_airfryer', 'หม้อทอดไร้น้ำมัน', 'ทำได้หลายเมนู ล้างง่าย', 'pot', '#7d8794'), N('kit_coffee', 'เครื่องชงกาแฟ', 'กาแฟดี ๆ ทุกเช้า', 'mug', '#5b4636'),
      N('kit_knives', 'ชุดมีดกับเขียงไม้', 'หั่นสวย ใช้ได้นาน', 'knife', '#8a5a2b')], { link: { round: 'kitchen_menu', items: {
        menu_kaprao: [N('kit_wok', 'กระทะเหล็กใบลึก', 'ผัดไฟแรงได้หอม', 'pot', '#3a3a44')],
        menu_pasta: [N('kit_pastapot', 'หม้อต้มเส้นมีตะแกรง', 'ต้มแล้วยกสะเด็ดน้ำได้เลย', 'pot', '#a9b0b7')],
        menu_curry: [N('kit_mortar', 'ครกหินใบใหญ่', 'ตำพริกแกงเองได้หอมกว่า', 'pot', '#7d8794')],
        menu_steak: [N('kit_castiron', 'กระทะเหล็กหล่อ', 'จี่สเต๊กได้ผิวสวย', 'pot', '#1b1530')],
        menu_salad: [N('kit_spinner', 'ที่สลัดน้ำผัก', 'ผักแห้ง กรอบ น่ากิน', 'bottle', '#2fbf9b')],
        menu_bake: [N('kit_mixer', 'เครื่องผสมแป้ง', 'ตีแป้งตีครีมได้เบามือ', 'pot', '#c46b8a')],
      }, fallback: [N('kit_tablet', 'แท็บเล็ตเปิดสูตรอาหาร', 'วางข้างเตาดูสูตรได้', 'tablet', '#3f7cac')] } }),
    // ── แคมป์ปิ้ง
    R('trip_shoes', 'trip', 'taste', 'รองเท้าคู่ที่จะใส่ไปทริปนี้', 'เลือกจากสไตล์ที่ชอบ', [
      N('shoe_white', 'ผ้าใบสีขาว', 'เรียบ ใส่ได้กับทุกชุด', 'shoe', '#c9ced4'), N('shoe_sandal', 'รองเท้าแตะรัดส้น', 'สบาย ลุยน้ำได้', 'shoe', '#d8b98f'),
      N('shoe_trail', 'รองเท้าเดินป่า', 'ดอกยางลึก ลุยได้', 'shoe', '#4f7a3a'), N('shoe_neon', 'สนีกเกอร์สีจัด', 'โดดเด่น ไม่ซ้ำใคร', 'shoe', '#e0337a'),
      N('shoe_leather', 'หนังลำลอง', 'ดูดี เข้าร้านอาหารได้', 'shoe', '#8a5a2b'), N('shoe_slipon', 'สลิปออน', 'ถอดง่าย ใส่ง่าย', 'shoe', '#2c3e70'),
      N('shoe_running', 'รองเท้าวิ่ง', 'เบา เดินได้ทั้งวัน', 'shoe', '#2fbf9b'), N('shoe_boots', 'บูทหุ้มข้อสั้น', 'ลุคเท่ ทนทาน', 'shoe', '#5b4636')]),
    R('trip_bag', 'trip', 'taste', 'กระเป๋าใบไหนที่จะหยิบไป', 'ใบเดียวพอ', [
      N('bag_hiking', 'เป้เดินป่า', 'จุเยอะ มีช่องเยอะ', 'bag', '#4f7a3a'), N('bag_tote', 'กระเป๋าผ้า', 'เบา พับเก็บได้', 'bag', '#d8b98f'),
      N('bag_sling', 'กระเป๋าคาดอก', 'คล่องตัว ของจำเป็นพอ', 'bag', '#2c3e70'), N('bag_minimal', 'เป้มินิมอล', 'ทรงเรียบ สีเดียว', 'bag', '#a9b0b7'),
      N('bag_roller', 'กระเป๋าเดินทางล้อลาก', 'ใส่ได้ครบทุกอย่าง', 'bag', '#e0582f'), N('bag_leather', 'กระเป๋าหนังวินเทจ', 'คลาสสิก ใช้ได้นาน', 'bag', '#8a5a2b')]),
    { id: 'trip_check', activity: 'trip', kind: 'check', prompt: 'ข้อนี้เช็กว่าคุณยังอ่านอยู่ ช่วยกดเลือก “ขวดน้ำ” นะ', hint: 'ข้อนี้มีคำตอบเดียว', expect: 'chk_bottle', options: shuffle([
      N('chk_bottle', 'ขวดน้ำ', 'เติมได้ทั้งทริป', 'bottle', '#3f9ad8'), N('chk_hat', 'หมวก', 'กันแดด', 'hat', '#d8b98f'),
      N('chk_camera', 'กล้องถ่ายรูป', 'พกง่าย ถ่ายสวย', 'camera', '#6a4c93'), N('chk_book', 'หนังสือ', 'อ่านระหว่างทาง', 'book', '#8a5a2b'),
      N('chk_powerbank', 'แบตสำรอง', 'ชาร์จเร็ว', 'powerbank', '#2fbf9b'), N('chk_glasses', 'แว่นกันแดด', 'ทรงกลม', 'glasses', '#1b1530')]) },
    S('trip_gear', 'trip', 'คืนนี้นั่งรอบกองไฟ หยิบอะไรติดมือไปด้วย 1 ชิ้น', 'เลือกได้ชิ้นเดียว', [
      N('gear_lantern', 'ตะเกียงแคมป์ปิ้ง', 'ชาร์จได้ แสงอุ่น', 'lantern', '#ffc845'), N('gear_ereader', 'เครื่องอ่านอีบุ๊ก', 'พกหนังสือได้เป็นร้อยเล่ม', 'book', '#6a4c93'),
      N('gear_camera', 'กล้องฟิล์ม', 'เก็บภาพแบบวินเทจ', 'camera', '#8a5a2b'), N('gear_hammock', 'เปลญวนพกพา', 'นอนเล่นใต้ต้นไม้', 'rug', '#2fbf9b'),
      N('gear_cards', 'เกมการ์ด', 'เล่นกับเพื่อนตอนค่ำ', 'cards', '#d9443c')],
      { musicSwap: { out: 'gear_cards', in: N('gear_guitar', 'กีตาร์โปร่ง', 'เล่นร้องกันรอบกองไฟ', 'guitar', '#8a5a2b') } }),
    // ── ออกกำลังกาย
    R('workout_type', 'workout', 'taste', 'ออกกำลังแบบไหนที่อยากทำ', 'เลือกแบบเดียว', [
      N('wo_run', 'วิ่งในสวน', 'ได้อากาศ ได้วิว', 'shoe', '#2fbf9b'), N('wo_gym', 'เวตเทรนนิงในยิม', 'เห็นพัฒนาการชัด', 'dumbbell', '#3a3a44'),
      N('wo_yoga', 'โยคะ', 'ยืดเหยียด ใจสงบ', 'rug', '#9cb39a'), N('wo_swim', 'ว่ายน้ำ', 'เย็นสบาย ไม่เจ็บเข่า', 'wave', '#3f9ad8'),
      N('wo_bike', 'ปั่นจักรยาน', 'ไปได้ไกล เห็นอะไรเยอะ', 'bike', '#e0582f'), N('wo_dance', 'คลาสเต้น', 'สนุก เหงื่อออกไม่รู้ตัว', 'figure', '#c46b8a')]),
    // no speaker here: people don't carry a speaker to work out. The gear follows the workout picked,
    // and every set has one audio item (earbuds, or ones that suit swimming / cycling) as a plain music signal
    R('workout_gear', 'workout', 'taste', 'อยากได้อุปกรณ์ชิ้นไหนมาช่วยให้ซ้อมได้ดีขึ้น', 'เลือกได้ชิ้นเดียว', [], undefined, { link: { round: 'workout_type', items: {
      wo_run: [N('wg_earbuds', 'หูฟังไร้สายแบบสปอร์ต', 'ใส่แน่น ไม่หลุดตอนขยับ', 'earbuds', '#a9b0b7'), N('wg_watch', 'สมาร์ตวอตช์', 'นับก้าว จับชีพจร ดูเวลาซ้อม', 'watch', '#2c3e70'), N('wg_runshoes', 'รองเท้าวิ่งคู่ใหม่', 'เบา รับแรงกระแทกดี', 'shoe', '#2fbf9b'), N('wg_belt', 'สายคาดเอวใส่มือถือ', 'วิ่งได้ไม่ต้องถือ', 'bag', '#3a3a44')],
      wo_gym: [N('wg_earbuds', 'หูฟังไร้สายแบบสปอร์ต', 'ใส่แน่น ไม่หลุดตอนขยับ', 'earbuds', '#a9b0b7'), N('wg_gloves', 'ถุงมือยกเวต', 'จับแน่น ไม่เจ็บมือ', 'glove', '#3a3a44'), N('wg_shaker', 'แก้วเชคโปรตีน', 'ชงเสร็จดื่มได้ทันที', 'bottle', '#7d8794'), N('wg_towel', 'ผ้าขนหนูแห้งเร็ว', 'ซับเหงื่อ พับเล็ก', 'rug', '#a9cfe8')],
      wo_yoga: [N('wg_mat', 'เสื่อโยคะหนานุ่ม', 'ใช้ได้ทั้งในบ้านนอกบ้าน', 'rug', '#9cb39a'), N('wg_block', 'บล็อกโยคะกับสายยืด', 'ช่วยให้ท่ายากง่ายขึ้น', 'block', '#d8b98f'), N('wg_earbuds', 'หูฟังไร้สายแบบสปอร์ต', 'ใส่แน่น ไม่หลุดตอนขยับ', 'earbuds', '#a9b0b7'), N('wg_towel', 'ผ้าขนหนูแห้งเร็ว', 'ซับเหงื่อ พับเล็ก', 'rug', '#a9cfe8')],
      wo_swim: [N('wg_goggles', 'แว่นตาว่ายน้ำ', 'มองชัด ไม่ฝ้า', 'goggles', '#3f9ad8'), N('wg_cap', 'หมวกว่ายน้ำซิลิโคน', 'ใส่ง่าย ไม่ดึงผม', 'hat', '#e0337a'), N('wg_swim_audio', 'หูฟังกันน้ำ ใส่ว่ายได้', 'ใช้ในสระได้', 'earbuds', '#2f8fd0'), N('wg_towel', 'ผ้าขนหนูแห้งเร็ว', 'ซับเหงื่อ พับเล็ก', 'rug', '#a9cfe8')],
      wo_bike: [N('wg_helmet', 'หมวกกันน็อกจักรยาน', 'ปลอดภัย ระบายอากาศดี', 'helmet', '#e0582f'), N('wg_bikelight', 'ไฟหน้าจักรยาน', 'ปั่นตอนเย็นได้สบาย', 'bulb', '#ffc845'), N('wg_openear', 'หูฟังแบบไม่อุดหู', 'ยังได้ยินเสียงรถรอบตัว', 'earbuds', '#a9b0b7'), N('wg_bottle', 'กระบอกน้ำเก็บความเย็น', 'เย็นได้ทั้งวัน', 'bottle', '#3f9ad8')],
      wo_dance: [N('wg_danceshoes', 'รองเท้าเต้นพื้นนุ่ม', 'หมุนตัวได้ลื่น', 'shoe', '#c46b8a'), N('wg_earbuds', 'หูฟังไร้สายแบบสปอร์ต', 'ใส่แน่น ไม่หลุดตอนขยับ', 'earbuds', '#a9b0b7'), N('wg_watch', 'สมาร์ตวอตช์', 'นับก้าว จับชีพจร ดูเวลาซ้อม', 'watch', '#2c3e70'), N('wg_bottle', 'กระบอกน้ำเก็บความเย็น', 'เย็นได้ทั้งวัน', 'bottle', '#3f9ad8')],
    }, fallback: [N('wg_earbuds', 'หูฟังไร้สายแบบสปอร์ต', 'ใส่แน่น ไม่หลุดตอนขยับ', 'earbuds', '#a9b0b7'), N('wg_watch', 'สมาร์ตวอตช์', 'นับก้าว จับชีพจร ดูเวลาซ้อม', 'watch', '#2c3e70'), N('wg_mat', 'เสื่อโยคะหนานุ่ม', 'ใช้ได้ทั้งในบ้านนอกบ้าน', 'rug', '#9cb39a'), N('wg_bottle', 'กระบอกน้ำเก็บความเย็น', 'เย็นได้ทั้งวัน', 'bottle', '#3f9ad8')] } }),
    // ── ทะเล
    R('beach_spot', 'beach', 'taste', 'ทะเลแบบไหนที่อยากไป', 'เลือกที่เดียว', [
      N('spot_quiet', 'หาดทรายขาวเงียบ ๆ', 'นอนฟังเสียงคลื่น', 'umbrella', '#a9cfe8'), N('spot_lively', 'หาดคึกคัก มีร้านริมหาด', 'มีอะไรให้ทำทั้งวัน', 'umbrella', '#e0337a'),
      N('spot_island', 'เกาะดำน้ำดูปะการัง', 'ได้ลงไปดูใต้น้ำ', 'wave', '#2f8fd0'), N('spot_rocks', 'หาดหินจุดชมพระอาทิตย์ตก', 'ถ่ายรูปสวย', 'camera', '#f08a24'),
      N('spot_pool', 'พูลวิลล่าติดทะเล', 'ส่วนตัว สบายที่สุด', 'home', '#2fbf9b'), N('spot_village', 'หมู่บ้านชาวประมง', 'กินอาหารทะเลสด ๆ', 'food', '#8a5a2b')]),
    S('beach_pack', 'beach', 'ไปถึงที่นั่นแล้ว ขนอะไรไปวางด้วย 1 อย่าง', 'เลือกได้อย่างเดียว', [
      N('bp_cooler', 'กระติกน้ำแข็ง', 'เครื่องดื่มเย็นทั้งวัน', 'cooler', '#3f9ad8'), N('bp_float', 'ห่วงยางลายผลไม้', 'ลอยตัวเล่นน้ำ ถ่ายรูปน่ารัก', 'float', '#f2a516'),
      N('bp_mat', 'เสื่อกับร่มชายหาด', 'มีที่นั่งพักในร่ม', 'umbrella', '#e0582f')], {
      link: { round: 'beach_spot', items: {
        spot_quiet: [N('bp_book', 'หนังสือเล่มโปรด', 'อ่านใต้ร่มเงียบ ๆ', 'book', '#6a4c93')],
        spot_lively: [N('bp_frisbee', 'จานร่อน', 'เล่นกับเพื่อนบนหาด', 'frisbee', '#e0337a')],
        spot_island: [N('bp_snorkel', 'หน้ากากดำน้ำ', 'ดูปลาดูปะการังได้ชัด', 'goggles', '#2f8fd0')],
        spot_rocks: [N('bp_tripod', 'ขาตั้งกล้อง', 'ถ่ายพระอาทิตย์ตกให้นิ่ง', 'camera', '#f08a24')],
        spot_pool: [N('bp_lounger', 'เก้าอี้ผ้าใบนอนเล่น', 'นอนอาบแดดสบาย ๆ', 'chair', '#2fbf9b')],
        spot_village: [N('bp_basket', 'ตะกร้าปิกนิก', 'ใส่ของกินจากตลาด', 'food', '#8a5a2b')],
      }, fallback: [N('bp_frisbee', 'จานร่อน', 'เล่นกับเพื่อนบนหาด', 'frisbee', '#e0337a')] },
      musicSwap: { out: 'bp_float', in: N('bp_ukulele', 'อูคูเลเล่', 'นั่งดีดเล่นริมหาด', 'guitar', '#f2a516') },
    }),
    // ── เล่นเกม
    R('game_genre', 'game', 'taste', 'คืนนี้อยากเล่นเกมแบบไหน', 'เลือกแบบเดียว', [
      N('gg_story', 'เกมผจญภัยมีเนื้อเรื่อง', 'ดำดิ่งไปกับเรื่องราว', 'gamepad', '#6a4c93'), N('gg_shooter', 'เกมยิงแข่งออนไลน์', 'มันส์ แข่งกับคนจริง', 'gamepad', '#d9443c'),
      N('gg_racing', 'เกมแข่งรถ', 'ซิ่งให้สุดทาง', 'gamepad', '#4f7a3a'), N('gg_party', 'เกมปาร์ตี้หลายคน', 'เล่นง่าย ฮาทั้งห้อง', 'gamepad', '#f2a516'),
      N('gg_sim', 'เกมปลูกผัก สร้างเมือง', 'ชิล ๆ ค่อยเป็นค่อยไป', 'plant', '#2fbf9b'), N('gg_puzzle', 'เกมปริศนา', 'ได้ใช้สมอง', 'figure', '#3f7cac')]),
    S('game_setup', 'game', 'อัปเกรดมุมเล่นเกมได้ 1 อย่าง', 'เลือกได้อย่างเดียว', [
      N('gs_pad', 'จอยไร้สายตัวใหม่', 'จับถนัดมือ', 'gamepad', '#3a3a44'), N('gs_chair', 'เก้าอี้เกมมิ่ง', 'นั่งนาน ๆ ไม่ปวดหลัง', 'chair', '#d9443c'),
      N('gs_led', 'ไฟ LED รอบห้อง', 'บรรยากาศเปลี่ยนสีได้', 'bulb', '#e0337a'), N('gs_snack', 'ตู้เย็นมินิข้างโต๊ะ', 'ขนมกับน้ำพร้อมทั้งคืน', 'cooler', '#7d8794')], {
      link: { round: 'game_genre' },
      musicSwap: { out: 'gs_led', in: N('gs_headset', 'หูฟังเกมมิ่งมีไมค์', 'คุยกับทีมได้ชัด', 'headphones', '#6a4c93') },
    }),
    // ── ปาร์ตี้
    R('party_food', 'party', 'taste', 'เมนูที่อยากให้มีในปาร์ตี้', 'เลือกเมนูเดียว', [
      N('food_mookata', 'หมูกระทะ', 'ปิ้งไปคุยไป', 'food', '#d9443c'), N('food_pizza', 'พิซซ่า', 'แชร์กันง่าย', 'food', '#f2a516'),
      N('food_shabu', 'ชาบู', 'อุ่น ๆ นั่งกินนาน ๆ', 'food', '#e0582f'), N('food_somtam', 'ส้มตำ ไก่ย่าง', 'แซ่บ ๆ', 'food', '#4f7a3a'),
      N('food_snacks', 'ขนมกับเครื่องดื่ม', 'เดินหยิบได้ทั้งคืน', 'food', '#c46b8a'), N('food_fruit', 'ผลไม้กับสลัด', 'สดชื่น เบา ๆ', 'food', '#2fbf9b')]),
    R('party_light', 'party', 'taste', 'บรรยากาศไฟแบบไหน', 'เลือกแบบที่อยากให้เป็น', [
      N('plight_string', 'ไฟสตริงสีอุ่น', 'ดูอบอุ่น ถ่ายรูปสวย', 'bulb', '#ffc845'), N('plight_disco', 'ไฟดิสโก้หมุน', 'สนุก มันส์', 'bulb', '#e0337a'),
      N('plight_candle', 'เทียนรอบโต๊ะ', 'เงียบ ๆ คุยกันลึก', 'candle', '#f08a24'), N('plight_neon', 'ไฟนีออน', 'สีจัด เท่', 'bulb', '#6a4c93'),
      N('plight_bright', 'เปิดไฟสว่างปกติ', 'เห็นหน้ากันชัด ๆ', 'bulb', '#e8eef5'), N('plight_outdoor', 'ไฟสนามในสวน', 'นั่งกันกลางแจ้ง', 'lantern', '#4f7a3a')]),
    S('party_bring', 'party', 'คุณอาสาหิ้วของไปช่วยจัดปาร์ตี้ 1 อย่าง', 'เลือกได้อย่างเดียว', [
      N('pb_boardgame', 'บอร์ดเกม', 'เล่นด้วยกันทั้งวง', 'cards', '#4f7a3a'), N('pb_platter', 'ขนมจัดจานสวย ๆ', 'วางกลางโต๊ะให้หยิบ', 'food', '#c46b8a'),
      N('pb_instax', 'กล้องโพลารอยด์', 'ถ่ายแล้วได้รูปเลย', 'camera', '#6a4c93'), N('pb_balloons', 'ลูกโป่งกับป้ายตกแต่ง', 'ห้องดูเป็นงานปาร์ตี้ทันที', 'balloon', '#e0337a')], {
      link: { round: 'party_light' },
      musicSwap: { out: 'pb_balloons', in: N('pb_mic', 'ไมค์คาราโอเกะไร้สาย', 'ร้องกันได้ทั้งวง', 'mic', '#e0337a') },
    }),
  ]
}

export const ROUND_IDS = SCREENS.filter((s): s is Extract<Screen, { type: 'pick' }> => s.type === 'pick').map(s => s.round)
export const SPEAKER_BY_ID = Object.fromEntries(SPEAKERS.map(s => [s.id, s]))
export const AGE_RANGES = ['18–22', '23–29', '30–39', '40 ขึ้นไป']
