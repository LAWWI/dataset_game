// The room-decorating game (app 3.x): three areas of a home, spots to decorate in each, and an in-game shop.
// Clicking a spot opens the shop for that spot. Speakers in the shop come from the same 60-model catalog as
// before (src/data/products.ts), each with a real brand drawn per person, so every speaker a person sees can
// become a Like (bought) / Not Like (looked at, not bought) example.
import { drawBrand, SPEAKERS, SPEAKER_SCENES, TH, TH_COLOR, TH_SIZE, type Scene, type Speaker } from '../data/products'

export const GAME_CATALOG = 'room-v1'
/** Play money for the whole home. Enough for a mid-range item at every spot, not for premium everywhere. */
export const BUDGET_THB = 40000
/** Speakers listed in the shop of a spot that takes speakers. */
export const SPEAKERS_PER_SPOT = 6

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
  /** Position of the spot on the room picture, in percent of its width and height. */
  x: number
  y: number
  /** What the shop sells for this spot. The first one is the tab the shop opens on. */
  cats: Category[]
  /** Spots that take a speaker: which speakers fit there (same scene tags as before). */
  scenes?: Scene[]
}

export const SPOTS: Spot[] = [
  { id: 'l_tv', room: 'living', name: 'ชั้นวางทีวี', x: 50, y: 72, cats: ['speaker'], scenes: ['tv'] },
  { id: 'l_shelf', room: 'living', name: 'ชั้นวางของมุมห้อง', x: 85.5, y: 51, cats: ['speaker', 'vase', 'clock'], scenes: ['decor'] },
  { id: 'l_wall', room: 'living', name: 'ผนังเหนือทีวี', x: 50, y: 24, cats: ['art', 'clock'] },
  { id: 'l_sofa', room: 'living', name: 'ข้างโซฟา', x: 30.5, y: 72, cats: ['lamp', 'plant'] },
  { id: 'l_floor', room: 'living', name: 'พื้นหน้าโซฟา', x: 18, y: 92, cats: ['rug', 'vase', 'scent'] },
  { id: 'b_bedside', room: 'bedroom', name: 'โต๊ะหัวเตียง', x: 17, y: 72, cats: ['speaker', 'lamp', 'clock'], scenes: ['decor', 'kitchen'] },
  { id: 'b_desk', room: 'bedroom', name: 'โต๊ะทำงาน', x: 82, y: 69, cats: ['speaker', 'lamp'], scenes: ['desk', 'game'] },
  { id: 'b_wall', room: 'bedroom', name: 'ผนังหัวเตียง', x: 41, y: 27, cats: ['art', 'clock'] },
  { id: 'b_window', room: 'bedroom', name: 'ขอบหน้าต่าง', x: 64, y: 41, cats: ['plant', 'scent', 'vase'] },
  { id: 'o_patio', room: 'outdoor', name: 'โต๊ะริมระเบียง', x: 23, y: 74, cats: ['speaker', 'lights', 'plant'], scenes: ['trip', 'beach'] },
  { id: 'o_party', room: 'outdoor', name: 'มุมปาร์ตี้หน้าบ้าน', x: 72, y: 74, cats: ['speaker', 'lights'], scenes: ['party'] },
  { id: 'o_garden', room: 'outdoor', name: 'สนามหญ้า', x: 42, y: 91, cats: ['chair', 'plant', 'lights'] },
]
export const SPOT_BY_ID = Object.fromEntries(SPOTS.map(s => [s.id, s])) as Record<string, Spot>
export const SPEAKER_SPOTS = SPOTS.filter(s => s.cats.includes('speaker'))

export const CAT_TH: Record<Category, string> = {
  speaker: 'ลำโพง', lamp: 'โคมไฟ', plant: 'ต้นไม้', vase: 'แจกัน', art: 'ภาพ/ของแต่งผนัง', scent: 'กลิ่นหอม',
  clock: 'นาฬิกา', rug: 'พรม', lights: 'ไฟประดับ', chair: 'เก้าอี้สนาม',
}

/** One thing for sale. Speakers keep their catalog id (S01–S60); other things have ids like d_lamp_floor. */
export interface Product {
  id: string
  cat: Category
  name: string
  brand: string
  thb: number
  icon: string
  tone: string
  /** Short facts shown as chips on the product page. */
  specs: string[]
  isSpeaker: boolean
}

const TYPE_ICON: Record<Speaker['type'], string> = { portable: 'spk_portable', smart: 'spk_smart', bookshelf: 'spk_bookshelf', party: 'spk_party', soundbar: 'spk_soundbar', desktop: 'spk_desktop' }
const COLOR_TONE: Record<Speaker['color'], string> = { black: '#3a3a44', white: '#b9bfc6', grey: '#7d8794', wood: '#8a5a2b', colorful: '#e0337a', pastel: '#e8a0b4' }

export const speakerProduct = (s: Speaker, brand: string): Product => ({
  id: s.id, cat: 'speaker', name: s.name, brand, thb: s.thb, icon: TYPE_ICON[s.type], tone: COLOR_TONE[s.color], isSpeaker: true,
  specs: [`ลำโพง${TH.type[s.type]}`, TH.sound[s.sound], TH.feature[s.feature], TH.style[s.style], TH_SIZE[s.size], TH_COLOR[s.color], `เหมาะกับ${TH.use[s.use]}`],
})

const D = (id: string, cat: Category, name: string, brand: string, thb: number, icon: string, tone: string, ...specs: string[]): Product =>
  ({ id: `d_${id}`, cat, name, brand, thb, icon, tone, specs, isSpeaker: false })

/** Everything that isn't a speaker. Brands are ones that sell that kind of home item in Thailand, at about that price. */
export const DECOR: Product[] = [
  D('lamp_floor', 'lamp', 'โคมไฟตั้งพื้นทรงสูง', 'IKEA', 1290, 'lamp', '#ffc845', 'แสงอุ่น', 'สูง 150 ซม.'),
  D('lamp_table', 'lamp', 'โคมไฟตั้งโต๊ะเซรามิก', 'Index Living Mall', 890, 'lamp', '#d8b98f', 'แสงนวล', 'ฐานเซรามิก'),
  D('lamp_smart', 'lamp', 'โคมไฟอัจฉริยะ สั่งผ่านมือถือ', 'Xiaomi', 1490, 'bulb', '#3f7cac', 'ปรับสีได้', 'ตั้งเวลาได้'),
  D('lamp_salt', 'lamp', 'โคมไฟหินเกลือ', 'SB Design Square', 690, 'lamp', '#f08a24', 'แสงส้มนวล', 'งานทำมือ'),
  D('lamp_arc', 'lamp', 'โคมไฟก้านโค้ง', 'HomePro', 2490, 'lamp', '#2c3e70', 'ส่องลงที่นั่ง', 'ก้านโลหะ'),
  D('lamp_reading', 'lamp', 'โคมไฟอ่านหนังสือ หนีบโต๊ะ', 'Muji', 1190, 'lamp', '#e8eef5', 'แสงขาว', 'ปรับคอได้'),
  D('plant_monstera', 'plant', 'มอนสเตอร่าใบใหญ่', 'Index Living Mall', 790, 'plant', '#4f7a3a', 'กระถาง 10 นิ้ว', 'ชอบแสงรำไร'),
  D('plant_fig', 'plant', 'ไทรใบสักกระถางดินเผา', 'HomePro', 1290, 'plant', '#2f6b3a', 'สูง 1.2 ม.', 'กระถางดินเผา'),
  D('plant_cactus', 'plant', 'แคคตัสชุด 3 กระถาง', 'IKEA', 390, 'plant', '#9cb39a', 'ดูแลง่าย', 'กระถางเล็ก'),
  D('plant_hanging', 'plant', 'พลูด่างแขวน', 'Muji', 450, 'plant', '#4f8a7a', 'กระถางแขวน', 'ใบห้อยยาว'),
  D('plant_herb', 'plant', 'กระถางสมุนไพรชุดครัว', 'SB Design Square', 350, 'pot', '#6b8e23', 'โหระพา สะระแหน่', 'กินได้'),
  D('plant_palm', 'plant', 'ต้นปาล์มกระถางใหญ่', 'HomePro', 1890, 'plant', '#3f7a52', 'ทนแดด', 'วางนอกบ้านได้'),
  D('vase_ceramic', 'vase', 'แจกันเซรามิกเคลือบด้าน', 'Muji', 590, 'vase', '#d8b98f', 'สูง 25 ซม.'),
  D('vase_glass', 'vase', 'แจกันแก้วใสทรงกลม', 'IKEA', 290, 'vase', '#a9cfe8', 'แก้วใส'),
  D('vase_dried', 'vase', 'แจกันพร้อมดอกไม้แห้ง', 'Index Living Mall', 690, 'vase', '#c4683f', 'ไม่ต้องดูแล'),
  D('vase_rattan', 'vase', 'แจกันหวายสาน', 'SB Design Square', 490, 'vase', '#8a5a2b', 'งานจักสาน'),
  D('art_poster', 'art', 'โปสเตอร์หนังใส่กรอบ', 'IKEA', 590, 'frame', '#d9443c', 'กรอบ A2'),
  D('art_canvas', 'art', 'ภาพวาดสีน้ำมันบนแคนวาส', 'Index Living Mall', 1990, 'frame', '#6a4c93', 'งานพิมพ์ลายมือ'),
  D('art_mirror', 'art', 'กระจกบานโค้ง', 'HomePro', 1590, 'window', '#a9cfe8', 'ห้องดูกว้าง'),
  D('art_photos', 'art', 'ชุดกรอบรูป 6 ใบ', 'Muji', 790, 'frame', '#f2a516', 'จัดเป็นแกลเลอรี'),
  D('art_shelf', 'art', 'ชั้นลอยโชว์ของสะสม', 'SB Design Square', 990, 'shelf', '#8a5a2b', 'ติดผนัง'),
  D('art_guitar', 'art', 'กีตาร์โปร่งพร้อมขาแขวนผนัง', 'Yamaha', 3990, 'guitar', '#c46b8a', 'เล่นได้จริง'),
  D('scent_candle', 'scent', 'เทียนหอมในโถแก้ว', 'Karmakamet', 690, 'candle', '#f08a24', 'กลิ่นไม้หอม'),
  D('scent_diffuser', 'scent', 'เครื่องพ่นอโรมา', 'Muji', 1590, 'diffuser', '#9cb39a', 'ตั้งเวลาได้'),
  D('scent_reed', 'scent', 'ก้านไม้หอม', 'Karmakamet', 890, 'vase', '#d8b98f', 'หอมเบา ๆ'),
  D('scent_incense', 'scent', 'กำยานพร้อมแท่นวาง', 'Index Living Mall', 290, 'candle', '#8a5a2b', 'กลิ่นดั้งเดิม'),
  D('clock_wall', 'clock', 'นาฬิกาแขวนผนังไม้', 'Muji', 990, 'clock', '#8a5a2b', 'เดินเงียบ'),
  D('clock_digital', 'clock', 'นาฬิกาปลุกดิจิทัล', 'Xiaomi', 590, 'clock', '#3f7cac', 'ไฟหรี่ได้'),
  D('clock_retro', 'clock', 'นาฬิกาปลุกเรโทรกระดิ่งคู่', 'Index Living Mall', 450, 'clock', '#d9443c', 'เสียงกระดิ่ง'),
  D('clock_minimal', 'clock', 'นาฬิกาแขวนมินิมอล', 'IKEA', 350, 'clock', '#7d8794', 'หน้าปัดใหญ่'),
  D('rug_round', 'rug', 'พรมกลมขนนุ่ม', 'IKEA', 1490, 'rug', '#e8a0b4', 'กว้าง 1.5 ม.'),
  D('rug_jute', 'rug', 'พรมปอกระเจา', 'SB Design Square', 1890, 'rug', '#c9a57c', 'ธรรมชาติ'),
  D('rug_pattern', 'rug', 'พรมลายกราฟิก', 'Index Living Mall', 1290, 'rug', '#2c3e70', 'ซักได้'),
  D('rug_shaggy', 'rug', 'พรมขนยาวสีเทา', 'HomePro', 2290, 'rug', '#7d8794', 'นุ่มมาก'),
  D('lights_string', 'lights', 'ไฟกระพริบเส้น 10 เมตร', 'Philips', 490, 'bulb', '#ffc845', 'กันน้ำ'),
  D('lights_lantern', 'lights', 'ตะเกียงโซลาร์เซลล์', 'HomePro', 690, 'lantern', '#f08a24', 'ชาร์จด้วยแดด'),
  D('lights_bulb', 'lights', 'ไฟหลอดวินเทจห้อยราว', 'Index Living Mall', 890, 'bulb', '#d8b98f', 'แสงอุ่น'),
  D('lights_rgb', 'lights', 'ไฟ RGB สั่งผ่านมือถือ', 'Philips Hue', 2490, 'bulb', '#e0337a', 'เปลี่ยนสีตามเพลง'),
  D('chair_hammock', 'chair', 'เปลญวนพร้อมขาตั้ง', 'HomePro', 2290, 'chair', '#4f8a7a', 'รับน้ำหนัก 120 กก.'),
  D('chair_folding', 'chair', 'เก้าอี้พับแคมป์ปิ้ง', 'Decathlon', 690, 'chair', '#3f7a52', 'พกง่าย'),
  D('chair_beanbag', 'chair', 'บีนแบ็กกันน้ำ', 'Index Living Mall', 1590, 'chair', '#f2a516', 'กันน้ำ'),
  D('chair_rattan', 'chair', 'เก้าอี้หวายสาน', 'SB Design Square', 2990, 'chair', '#8a5a2b', 'งานทำมือ'),
]
export const DECOR_BY_ID = Object.fromEntries(DECOR.map(d => [d.id, d])) as Record<string, Product>

/** What one person's shop shows at each spot, tab by tab (drawn once per person, never from an answer). */
export type Shops = Record<string, Partial<Record<Category, Product[]>>>

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

const fits = (spot: Spot, s: Speaker) => (spot.scenes ?? []).some(sc => (SPEAKER_SCENES[s.id] ?? []).includes(sc))
// most constrained spots first (fewest speakers that fit)
const DRAW_ORDER = [...SPEAKER_SPOTS].sort((a, b) => SPEAKERS.filter(s => fits(a, s)).length - SPEAKERS.filter(s => fits(b, s)).length)

/**
 * Speakers for each speaker spot: SPEAKERS_PER_SPOT models that suit the spot, no model at two spots, and as many
 * different types as the spot allows, so a purchase says which type the person goes for. Random per person.
 */
function drawSpeakers(): Record<string, Speaker[]> | null {
  const used = new Set<string>()
  const out: Record<string, Speaker[]> = {}
  for (const spot of DRAW_ORDER) {
    const pool = shuffle(SPEAKERS.filter(s => fits(spot, s) && !used.has(s.id)))
    const pick: Speaker[] = []
    for (const s of pool) if (pick.length < SPEAKERS_PER_SPOT && !pick.some(p => p.type === s.type)) pick.push(s)
    for (const s of pool) if (pick.length < SPEAKERS_PER_SPOT && !pick.includes(s)) pick.push(s)
    if (pick.length < SPEAKERS_PER_SPOT || new Set(pick.map(s => s.type)).size < 2) return null
    pick.forEach(s => used.add(s.id))
    out[spot.id] = pick
  }
  return out
}

export function buildShops(): Shops {
  let sp = drawSpeakers()
  for (let t = 0; !sp && t < 500; t++) sp = drawSpeakers()
  if (!sp) throw new Error('could not draw speakers')
  const shops: Shops = {}
  for (const spot of SPOTS) {
    const tabs: Partial<Record<Category, Product[]>> = {}
    for (const cat of spot.cats) {
      tabs[cat] = cat === 'speaker'
        ? sp[spot.id].map(s => speakerProduct(s, drawBrand(s)))
        : shuffle(DECOR.filter(d => d.cat === cat))
    }
    shops[spot.id] = tabs
  }
  return shops
}

/** Every product in one person's shops, by id. */
export const productIndex = (shops: Shops): Record<string, Product> =>
  Object.fromEntries(Object.values(shops).flatMap(t => Object.values(t).flat()).map(p => [p!.id, p!]))
