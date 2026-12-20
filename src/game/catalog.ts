// The room-decorating game (app 3.x): three areas of a home, spots to decorate in each, and an in-game shop.
// Clicking a spot opens the shop (Verdict Mall) for that spot. Since 3.1.0 every product is a real product with its
// real brand and name (src/game/products.ts for speakers): speakers come in 3 kinds, portable, desktop and home theater.
// Every speaker a person sees can become a Like (bought) / Not Like (looked at, not bought) example.
import { KIND_TH, REAL_SPEAKERS, SOUND_TH, STYLE_TH, type RealSpeaker, type SpeakerKind } from './products'

export const GAME_CATALOG = 'real-v1'
/** Play money for the whole home. Enough for a mid-range item at every spot, not for premium everywhere. */
export const BUDGET_THB = 40000

export type RoomId = 'living' | 'bedroom' | 'outdoor'
export type Category = 'speaker' | 'lamp' | 'plant' | 'vase' | 'art' | 'scent' | 'clock' | 'rug' | 'lights' | 'chair'

export interface Room { id: RoomId; name: string; blurb: string; wall: string; floor: string }
export const ROOMS: Room[] = [
  { id: 'living', name: 'ห้องนั่งเล่น', blurb: 'มุมดูหนัง ฟังเพลง และรับแขก', wall: '#f3e6d3', floor: '#c9a57c' },
  { id: 'bedroom', name: 'ห้องนอน', blurb: 'มุมพักผ่อนและโต๊ะทำงานส่วนตัว', wall: '#dfe7ef', floor: '#b8916a' },
  { id: 'outdoor', name: 'นอกบ้าน', blurb: 'ระเบียงและสวนหน้าบ้าน ไว้นั่งเล่นและปาร์ตี้', wall: '#bfe3f2', floor: '#8cc084' },
]
export const ROOM_BY_ID = Object.fromEntries(ROOMS.map(r => [r.id, r])) as Record<RoomId, Room>

export interface Spot {
  id: string
  room: RoomId
  name: string
  /** What the shop sells for this spot. The first one is the tab the shop opens on. */
  cats: Category[]
}

export const SPOTS: Spot[] = [
  { id: 'l_tv', room: 'living', name: 'ชั้นวางทีวี', cats: ['speaker'] },
  { id: 'l_shelf', room: 'living', name: 'ชั้นวางของมุมห้อง', cats: ['speaker', 'vase', 'clock'] },
  { id: 'l_wall', room: 'living', name: 'ผนังเหนือโซฟา', cats: ['art', 'clock'] },
  { id: 'l_sofa', room: 'living', name: 'โต๊ะข้างโซฟา', cats: ['lamp', 'plant'] },
  { id: 'l_floor', room: 'living', name: 'พื้นกลางห้อง', cats: ['rug', 'vase', 'scent'] },
  { id: 'b_bedside', room: 'bedroom', name: 'โต๊ะหัวเตียง', cats: ['speaker', 'lamp', 'clock'] },
  { id: 'b_desk', room: 'bedroom', name: 'โต๊ะทำงาน', cats: ['speaker', 'lamp'] },
  { id: 'b_wall', room: 'bedroom', name: 'ผนังหัวเตียง', cats: ['art', 'clock'] },
  { id: 'b_window', room: 'bedroom', name: 'ขอบหน้าต่าง', cats: ['plant', 'scent', 'vase'] },
  { id: 'o_patio', room: 'outdoor', name: 'โต๊ะริมระเบียง', cats: ['speaker', 'lights', 'plant'] },
  { id: 'o_party', room: 'outdoor', name: 'มุมปาร์ตี้หน้าบ้าน', cats: ['speaker', 'lights'] },
  { id: 'o_garden', room: 'outdoor', name: 'สนามหญ้า', cats: ['chair', 'plant', 'lights'] },
]
export const SPOT_BY_ID = Object.fromEntries(SPOTS.map(s => [s.id, s])) as Record<string, Spot>
export const SPEAKER_SPOTS = SPOTS.filter(s => s.cats.includes('speaker'))

export const CAT_TH: Record<Category, string> = {
  speaker: 'ลำโพง', lamp: 'โคมไฟ', plant: 'ต้นไม้', vase: 'แจกัน', art: 'ภาพ/ของแต่งผนัง', scent: 'กลิ่นหอม',
  clock: 'นาฬิกา', rug: 'พรม', lights: 'ไฟประดับ', chair: 'เก้าอี้สนาม',
}

/** One thing for sale. Speakers have ids like P-JBL-FLIP6; other things have ids like d_lamp_hektar. */
export interface Product {
  id: string
  cat: Category
  brand: string
  /** Product name as the maker sells it (for decor: a short Thai description after the maker's name). */
  name: string
  thb: number
  icon: string
  tone: string
  /** Short facts shown as chips on the cards and the product page. */
  specs: string[]
  /** Rows of the spec table on the product page. */
  table: [string, string][]
  blurb: string
  isSpeaker: boolean
  /** Speakers: portable, desktop or home theater. */
  kind?: SpeakerKind
  /** Speakers: which drawing to use. */
  shape?: RealSpeaker['shape']
  /** A licensed photo in public/products/, when the team adds one. */
  img?: string
}

const KIND_ICON: Record<SpeakerKind, string> = { portable: 'spk_portable', desktop: 'spk_desktop', theater: 'spk_soundbar' }

export const speakerProduct = (s: RealSpeaker): Product => ({
  id: s.id, cat: 'speaker', brand: s.brand, name: `${s.brand} ${s.model}`, thb: s.thb, icon: KIND_ICON[s.kind], tone: s.color, isSpeaker: true,
  kind: s.kind, shape: s.shape, img: s.img, blurb: s.blurb,
  specs: [KIND_TH[s.kind], SOUND_TH[s.sound], s.specs[0][1]],
  table: [['ประเภท', KIND_TH[s.kind]], ['แบรนด์', s.brand], ['รุ่น', s.model], ['สี', s.colorName], ['เสียง', SOUND_TH[s.sound]], ['สไตล์', STYLE_TH[s.style]], ...s.specs],
})

const D = (id: string, cat: Category, brand: string, model: string, thb: number, icon: string, tone: string, blurb: string, ...specs: string[]): Product =>
  ({ id: `d_${id}`, cat, brand, name: `${brand} ${model}`, thb, icon, tone, specs, blurb, isSpeaker: false,
    table: [['หมวด', CAT_TH[cat]], ['แบรนด์', brand], ['สินค้า', model], ...specs.map((x, i): [string, string] => [i === 0 ? 'จุดเด่น' : 'รายละเอียด', x])] })

/** Everything that isn't a speaker: real brands and real product lines sold in Thailand. */
export const DECOR: Product[] = [
  D('lamp_hektar', 'lamp', 'IKEA', 'HEKTAR โคมไฟตั้งพื้น', 1990, 'lamp', '#3a3a44', 'โคมไฟตั้งพื้นโลหะสไตล์อินดัสเทรียล', 'สูง 181 ซม.', 'หัวโคมปรับทิศได้'),
  D('lamp_tertial', 'lamp', 'IKEA', 'TERTIAL โคมไฟทำงาน', 449, 'lamp', '#b9bfc6', 'โคมไฟแขนพับได้ ส่องตรงจุด', 'ปรับแขนได้', 'หนีบหรือตั้งโต๊ะ'),
  D('lamp_xiaomi', 'lamp', 'Xiaomi', 'Mi Smart LED Bedside Lamp 2', 1190, 'bulb', '#e8eef5', 'โคมหัวเตียงอัจฉริยะ เปลี่ยนสีได้', 'สั่งผ่านแอป', 'ปรับสีได้'),
  D('lamp_huego', 'lamp', 'Philips Hue', 'Go โคมไฟพกพา', 3190, 'bulb', '#ffc845', 'โคมไฟอัจฉริยะไร้สาย ยกไปวางได้ทุกที่', 'แบตในตัว', 'สั่งผ่านแอป'),
  D('lamp_muji', 'lamp', 'Muji', 'โคมไฟตั้งโต๊ะ LED', 2490, 'lamp', '#d8b98f', 'โคมไฟเรียบง่ายแบบญี่ปุ่น', 'แสงนวล', 'ปรับความสว่างได้'),
  D('lamp_salt', 'lamp', 'Index Living Mall', 'โคมไฟหินเกลือ', 690, 'lamp', '#f08a24', 'แสงส้มนวล ๆ ให้ห้องอบอุ่น', 'งานทำมือ'),
  D('plant_fejka', 'plant', 'IKEA', 'FEJKA ต้นไม้ประดิษฐ์', 599, 'plant', '#4f7a3a', 'ต้นไม้ปลอมเหมือนจริง ไม่ต้องรดน้ำ', 'ไม่ต้องดูแล'),
  D('plant_succulent', 'plant', 'IKEA', 'SUCCULENT ไม้อวบน้ำ', 199, 'plant', '#9cb39a', 'ไม้อวบน้ำกระถางเล็ก ดูแลง่าย', 'กระถาง 9 ซม.'),
  D('plant_monstera', 'plant', 'HomePro', 'ต้นมอนสเตอร่า กระถาง 10 นิ้ว', 790, 'plant', '#2f6b3a', 'ไม้ใบใหญ่ ห้องดูมีชีวิต', 'ชอบแสงรำไร'),
  D('plant_fig', 'plant', 'Index Living Mall', 'ต้นไทรใบสัก', 1290, 'plant', '#3f7a52', 'ไม้ประดับต้นสูง โปร่งตา', 'สูงราว 1.2 ม.'),
  D('plant_palm', 'plant', 'HomePro', 'ต้นปาล์มไผ่', 1890, 'plant', '#4f8a5a', 'ทนแดด วางนอกบ้านได้', 'กระถางใหญ่'),
  D('vase_viljestark', 'vase', 'IKEA', 'VILJESTARK แจกันแก้วใส', 129, 'vase', '#a9cfe8', 'แจกันแก้วทรงสูงเรียบ ๆ', 'แก้วใส'),
  D('vase_berakna', 'vase', 'IKEA', 'BERÄKNA แจกันแก้ว', 299, 'vase', '#9cb39a', 'แจกันแก้วทรงกลมสีอ่อน', 'แก้วสี'),
  D('vase_kahler', 'vase', 'Kähler', 'Hammershøi แจกันเซรามิก', 2590, 'vase', '#e8eef5', 'แจกันเซรามิกดีไซน์เดนมาร์ก ลายร่องคลื่น', 'งานดีไซน์'),
  D('vase_muji', 'vase', 'Muji', 'แจกันเซรามิก', 590, 'vase', '#d8b98f', 'แจกันเซรามิกเคลือบด้าน', 'เรียบง่าย'),
  D('vase_dried', 'vase', 'Index Living Mall', 'แจกันพร้อมดอกไม้แห้ง', 690, 'vase', '#c4683f', 'มาพร้อมดอกไม้แห้ง จัดเสร็จแล้ว', 'ไม่ต้องดูแล'),
  D('art_bild', 'art', 'IKEA', 'BILD โปสเตอร์ใส่กรอบ', 599, 'frame', '#d9443c', 'โปสเตอร์ลายกราฟิกพร้อมกรอบ', 'ขนาด 50×70 ซม.'),
  D('art_ribba', 'art', 'IKEA', 'RIBBA ชุดกรอบรูป', 399, 'frame', '#f2a516', 'กรอบรูปเรียงเป็นแกลเลอรี', 'ใส่รูปเองได้'),
  D('art_lindbyn', 'art', 'IKEA', 'LINDBYN กระจกทรงโค้ง', 1990, 'window', '#a9cfe8', 'กระจกบานใหญ่ ห้องดูกว้างขึ้น', 'กรอบดำ'),
  D('art_mosslanda', 'art', 'IKEA', 'MOSSLANDA ชั้นวางรูป', 349, 'shelf', '#8a5a2b', 'ชั้นลอยไว้วางรูปและของสะสม', 'ติดผนัง'),
  D('art_canvas', 'art', 'Index Living Mall', 'ภาพพิมพ์บนแคนวาส', 1990, 'frame', '#6a4c93', 'ภาพศิลปะบนผ้าใบ', 'พร้อมแขวน'),
  D('art_guitar', 'art', 'Yamaha', 'F310 กีตาร์โปร่ง พร้อมขาแขวน', 4690, 'guitar', '#c46b8a', 'แขวนผนังได้ หยิบมาเล่นได้จริง', 'กีตาร์โปร่งรุ่นยอดนิยม'),
  D('scent_karma_candle', 'scent', 'Karmakamet', 'เทียนหอมในโถแก้ว', 890, 'candle', '#f08a24', 'เทียนหอมกลิ่นไม้หอมแบบไทย', 'จุดได้นาน'),
  D('scent_karma_reed', 'scent', 'Karmakamet', 'ก้านไม้หอมปรับอากาศ', 1190, 'vase', '#d8b98f', 'หอมเบา ๆ ทั้งวัน ไม่ต้องจุด', 'ไม่ใช้ไฟ'),
  D('scent_muji', 'scent', 'Muji', 'เครื่องพ่นอโรมา', 1990, 'diffuser', '#9cb39a', 'เครื่องพ่นไอน้ำหอม', 'ตั้งเวลาได้'),
  D('scent_yankee', 'scent', 'Yankee Candle', 'เทียนหอม Large Jar', 1290, 'candle', '#e0337a', 'เทียนหอมโถใหญ่ หลายกลิ่น', 'จุดได้นานมาก'),
  D('scent_bbw', 'scent', 'Bath & Body Works', 'เทียนหอม 3 ไส้', 1350, 'candle', '#f2a516', 'เทียนหอม 3 ไส้ กลิ่นแรง', 'หอมทั้งห้อง'),
  D('clock_kupong', 'clock', 'IKEA', 'KUPONG นาฬิกาแขวนผนัง', 349, 'clock', '#7d8794', 'นาฬิกาแขวนหน้าปัดใหญ่ อ่านง่าย', 'เรียบง่าย'),
  D('clock_dekad', 'clock', 'IKEA', 'DEKAD นาฬิกาปลุก', 299, 'clock', '#d9443c', 'นาฬิกาปลุกกระดิ่งเรโทร', 'เสียงกระดิ่ง'),
  D('clock_muji', 'clock', 'Muji', 'นาฬิกาแขวนผนังไม้', 1290, 'clock', '#8a5a2b', 'นาฬิกาไม้เดินเงียบ', 'ไม่มีเสียงติ๊ก'),
  D('clock_casio', 'clock', 'Casio', 'นาฬิกาปลุกดิจิทัล', 690, 'clock', '#3f7cac', 'นาฬิกาดิจิทัล มีไฟหน้าจอ', 'บอกอุณหภูมิ'),
  D('rug_stockholm', 'rug', 'IKEA', 'STOCKHOLM พรมทอเรียบ', 4990, 'rug', '#2c3e70', 'พรมทอมือลายเรขาคณิต', 'ขนาด 170×240 ซม.'),
  D('rug_lohals', 'rug', 'IKEA', 'LOHALS พรมปอกระเจา', 1990, 'rug', '#c9a57c', 'พรมเส้นใยธรรมชาติ', 'ทนทาน'),
  D('rug_vindum', 'rug', 'IKEA', 'VINDUM พรมขนยาว', 2990, 'rug', '#7d8794', 'พรมขนยาวนุ่มมาก', 'นั่งพื้นสบาย'),
  D('rug_tiphede', 'rug', 'IKEA', 'TIPHEDE พรมทอเรียบ', 299, 'rug', '#e8a0b4', 'พรมผืนเล็ก ซักได้', 'ราคาประหยัด'),
  D('rug_round', 'rug', 'Index Living Mall', 'พรมขนนุ่มทรงกลม', 1490, 'rug', '#e0337a', 'พรมกลมสีสด', 'กว้าง 1.5 ม.'),
  D('lights_solvinden', 'lights', 'IKEA', 'SOLVINDEN ไฟประดับโซลาร์', 399, 'lantern', '#ffc845', 'ไฟประดับชาร์จด้วยแสงแดด', 'ไม่ต้องเดินสาย'),
  D('lights_hue_strip', 'lights', 'Philips Hue', 'Outdoor Lightstrip', 4290, 'bulb', '#e0337a', 'ไฟเส้นกลางแจ้ง เปลี่ยนสีตามเพลงได้', 'สั่งผ่านแอป'),
  D('lights_string', 'lights', 'Philips', 'ไฟกระพริบ LED 10 เมตร', 490, 'bulb', '#ffc845', 'ไฟเส้นกระพริบกันน้ำ', 'กันน้ำ'),
  D('lights_lantern', 'lights', 'HomePro', 'ตะเกียงโซลาร์เซลล์', 690, 'lantern', '#f08a24', 'ตะเกียงไฟแสงอุ่น', 'ชาร์จด้วยแดด'),
  D('chair_applaro', 'chair', 'IKEA', 'ÄPPLARÖ เก้าอี้สนาม', 2490, 'chair', '#8a5a2b', 'เก้าอี้ไม้ใช้กลางแจ้ง', 'ไม้เนื้อแข็ง'),
  D('chair_quechua', 'chair', 'Decathlon', 'Quechua เก้าอี้พับแคมป์ปิ้ง', 690, 'chair', '#3f7a52', 'เก้าอี้พับพกพา', 'น้ำหนักเบา'),
  D('chair_beanbag', 'chair', 'Index Living Mall', 'บีนแบ็กกันน้ำ', 1590, 'chair', '#f2a516', 'เบาะนั่งกันน้ำ วางนอกบ้านได้', 'กันน้ำ'),
  D('chair_hammock', 'chair', 'HomePro', 'เปลญวนพร้อมขาตั้ง', 2290, 'chair', '#4f8a7a', 'เปลนอนเล่นพร้อมโครงตั้ง', 'รับน้ำหนัก 120 กก.'),
]
export const DECOR_BY_ID = Object.fromEntries(DECOR.map(d => [d.id, d])) as Record<string, Product>

/** What one person's shop shows at each spot, tab by tab (drawn once per person, never from an answer). */
export type Shops = Record<string, Partial<Record<Category, Product[]>>>

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

/**
 * What each spot's shop lists, tab by tab. Every speaker spot lists every speaker (all 3 kinds); the person can
 * filter by kind, brand and price like in a real store. The order is shuffled per person and per spot, never from an answer.
 */
export function buildShops(): Shops {
  const shops: Shops = {}
  for (const spot of SPOTS) {
    const tabs: Partial<Record<Category, Product[]>> = {}
    for (const cat of spot.cats) {
      tabs[cat] = cat === 'speaker' ? shuffle(REAL_SPEAKERS.map(speakerProduct)) : shuffle(DECOR.filter(d => d.cat === cat))
    }
    shops[spot.id] = tabs
  }
  return shops
}

/** Every product in one person's shops, by id. */
export const productIndex = (shops: Shops): Record<string, Product> =>
  Object.fromEntries(Object.values(shops).flatMap(t => Object.values(t).flat()).map(p => [p!.id, p!]))
