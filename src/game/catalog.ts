// The room-decorating game (app 3.x): three areas of a home, spots to decorate in each, and an in-game shop.
// Clicking a spot opens the shop (Verdict Mall) for that spot. Since 3.1.0 every product is a real product with its
// real brand and name (src/game/products.ts for speakers): speakers come in 3 kinds, portable, desktop and home theater.
// Every speaker a person sees can become a Like (bought) / Not Like (looked at, not bought) example.
import { DECOR_COLORS, MORE_DECOR_ROWS } from './catalog-more'
import { photoOf } from './photos'
import { SPEAKER_DETAILS, suitsKind } from './speaker-details'
import { KIND_TH, REAL_SPEAKERS, SOUND_TH, STYLE_TH, type RealSpeaker, type SpeakerKind } from './products'

export const GAME_CATALOG = 'real-v3'
export const AGE_RANGES = ['18–22', '23–29', '30–39', '40 ขึ้นไป']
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
  /** A real photo from src/assets/products/ (named by product id), when the team adds one; else the drawing. */
  img?: string
}

const KIND_ICON: Record<SpeakerKind, string> = { portable: 'spk_portable', desktop: 'spk_desktop', theater: 'spk_soundbar' }

export const speakerProduct = (s: RealSpeaker): Product => ({
  id: s.id, cat: 'speaker', brand: s.brand, name: `${s.brand} ${s.model}`, thb: s.thb, icon: KIND_ICON[s.kind], tone: s.color, isSpeaker: true,
  kind: s.kind, shape: s.shape, img: photoOf(s.id) ?? s.img, blurb: s.blurb,
  specs: [KIND_TH[s.kind], SOUND_TH[s.sound], s.specs[0][1]],
  table: speakerTable(s),
})

/** The spec table on the product page: main facts, then the details (3.6.0), then what it suits. */
function speakerTable(s: RealSpeaker): [string, string][] {
  const details = SPEAKER_DETAILS[s.id] ?? []
  const has = new Set(details.map(([k]) => k))
  // the short rows' "spec summary" note and any fact the details repeat are left out
  const own = s.specs.filter(([k, v]) => !v.startsWith('สเปกย่อ') && !has.has(k))
  return [['ประเภท', KIND_TH[s.kind]], ['แบรนด์', s.brand], ['รุ่น', s.model], ['สี', s.colorName], ['เสียง', SOUND_TH[s.sound]], ['สไตล์', STYLE_TH[s.style]],
    ...own, ...details, ...(has.has('เหมาะกับ') ? [] : [['เหมาะกับ', suitsKind(s.kind)] as [string, string]])]
}

const D = (id: string, cat: Category, brand: string, model: string, thb: number, icon: string, tone: string, blurb: string, ...specs: string[]): Product =>
  ({ id: `d_${id}`, cat, brand, name: `${brand} ${model}`, thb, icon, tone, specs, blurb, isSpeaker: false, img: photoOf(`d_${id}`),
    table: [['หมวด', CAT_TH[cat]], ['แบรนด์', brand], ['สินค้า', model], ...specs.map((x, i): [string, string] => [i === 0 ? 'จุดเด่น' : 'รายละเอียด', x])] })

const hash = (x: string) => { let h = 5381; for (const ch of x) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0; return h.toString(36) }
const decorSlug = (x: string) => x.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
/** The compact rows in catalog-more.ts as products (ids d_<cat>_<brand>_<product>, with a number if two collide). */
function moreDecor(): Product[] {
  const seen = new Set<string>()
  return MORE_DECOR_ROWS.trim().split('\n').map(line => {
    const [cat, brand, model, thb, icon, tone, blurb, fact] = line.split('|')
    // names in Thai only get a short stable hash of the name instead of letters
    const name = decorSlug(model).length >= 3 ? decorSlug(model) : `h${hash(model)}`
    let id = `${cat}_${decorSlug(brand)}_${name}`
    for (let n = 2; seen.has(id); n++) id = `${cat}_${decorSlug(brand)}_${name}_${n}`
    seen.add(id)
    return D(id, cat as Category, brand, model, Number(thb), icon, DECOR_COLORS[tone] ?? '#7d8794', blurb, fact)
  })
}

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
  D('lamp_ranarp', 'lamp', 'IKEA', 'RANARP โคมไฟตั้งโต๊ะ', 1290, 'lamp', '#2f6b3a', 'โคมไฟเหล็กสไตล์วินเทจ ปรับหัวได้', 'โลหะเคลือบสี', 'ปรับมุมได้'),
  D('lamp_vindkast', 'lamp', 'IKEA', 'VINDKAST โคมไฟแขวน', 1290, 'lamp', '#e8eef5', 'โคมแขวนทรงดอกไม้ พลาสติกพับซ้อน', 'แสงกระจายนุ่ม'),
  D('lamp_baseus', 'lamp', 'Baseus', 'โคมไฟแขวนจอคอม', 1590, 'lamp', '#3a3a44', 'ไฟแขวนบนขอบจอ ไม่สะท้อนจอ', 'ไม่กินที่โต๊ะ', 'ปรับสีแสงได้'),
  D('lamp_govee', 'lamp', 'Govee', 'โคมไฟตั้งพื้น RGBIC', 2990, 'bulb', '#e0337a', 'โคมไฟเสาสูงเปลี่ยนสีตามเพลง', 'สั่งผ่านแอป', 'ไฟ RGB'),
  D('plant_pothos', 'plant', 'HomePro', 'พลูด่างกระถางแขวน', 290, 'plant', '#6fa35a', 'ไม้เลื้อยดูแลง่าย แขวนหรือวางก็ได้', 'ทนร่ม'),
  D('plant_snake', 'plant', 'Index Living Mall', 'ลิ้นมังกรกระถางเซรามิก', 590, 'plant', '#3f7a52', 'ไม้ฟอกอากาศ ทนแล้ง', 'รดน้ำสัปดาห์ละครั้ง'),
  D('plant_zz', 'plant', 'HomePro', 'กวักมรกต', 490, 'plant', '#2f6b3a', 'ใบเงาเขียวเข้ม ทนแสงน้อย', 'ดูแลง่าย'),
  D('plant_cactus', 'plant', 'IKEA', 'CACTACEAE ชุดกระบองเพชร', 249, 'plant', '#9cb39a', 'กระบองเพชรกระถางเล็ก 3 ต้น', 'แทบไม่ต้องรดน้ำ'),
  D('plant_bonsai', 'plant', 'Index Living Mall', 'บอนไซต้นไทร', 1490, 'plant', '#4f7a3a', 'บอนไซจัดทรงแล้ว ดูมีสไตล์', 'ต้นจริง'),
  D('vase_eftertanke', 'vase', 'IKEA', 'EFTERTÄNKA แจกันแก้วสี', 199, 'vase', '#e8a0b4', 'แจกันแก้วสีพาสเทลตัวเล็ก', 'แก้วสี'),
  D('vase_hay', 'vase', 'HAY', 'Bottle Vase', 1890, 'vase', '#f2a516', 'แจกันแก้วทรงขวดสีสด ดีไซน์เดนมาร์ก', 'งานดีไซน์'),
  D('vase_iittala', 'vase', 'Iittala', 'Aalto Vase 160 มม.', 4990, 'vase', '#a9cfe8', 'แจกันแก้วทรงคลื่นในตำนานจากฟินแลนด์', 'แก้วเป่ามือ'),
  D('vase_rattan', 'vase', 'Index Living Mall', 'แจกันหวายสาน', 490, 'vase', '#c9a57c', 'แจกันหวายสานมือ สไตล์ธรรมชาติ', 'งานหัตถกรรม'),
  D('vase_pampas', 'vase', 'HomePro', 'แจกันเซรามิกพร้อมหญ้าแพมพัส', 890, 'vase', '#e8dcc4', 'หญ้าแพมพัสฟูนุ่ม จัดมาพร้อมแจกัน', 'ไม่ต้องดูแล'),
  D('art_pjatteryd', 'art', 'IKEA', 'PJÄTTERYD ภาพแคนวาสใหญ่', 1490, 'frame', '#2c3e70', 'ภาพพิมพ์บนผ้าใบขนาดใหญ่', 'ขนาด 90×140 ซม.'),
  D('art_neon', 'art', 'Index Living Mall', 'ป้ายไฟนีออน LED', 1290, 'bulb', '#e0337a', 'ป้ายไฟนีออนรูปคลื่นเสียง', 'ไฟ LED เสียบ USB'),
  D('art_macrame', 'art', 'HomePro', 'มาคราเม่แขวนผนัง', 690, 'frame', '#e8dcc4', 'งานถักเชือกแขวนผนัง สไตล์โบฮีเมียน', 'งานทำมือ'),
  D('art_vinyl', 'art', 'IKEA', 'KNOPPÄNG กรอบใส่แผ่นเสียง', 299, 'frame', '#3a3a44', 'กรอบโชว์ปกแผ่นเสียงบนผนัง', 'ใส่แผ่น 12 นิ้ว'),
  D('scent_muji_oil', 'scent', 'Muji', 'น้ำมันหอมระเหย 10 มล.', 390, 'diffuser', '#9cb39a', 'น้ำมันหอมระเหยใช้กับเครื่องพ่น', 'หลายกลิ่น'),
  D('scent_jomalone', 'scent', 'Jo Malone London', 'Home Candle', 3400, 'candle', '#e8dcc4', 'เทียนหอมกลิ่นหรูจากลอนดอน', 'จุดได้ราว 45 ชม.'),
  D('scent_harnn', 'scent', 'HARNN', 'ก้านไม้หอม', 1490, 'vase', '#8a5a2b', 'ก้านไม้หอมกลิ่นสมุนไพรไทย', 'ไม่ใช้ไฟ'),
  D('scent_xiaomi', 'scent', 'Xiaomi', 'เครื่องพ่นอโรมาอัจฉริยะ', 990, 'diffuser', '#e8eef5', 'เครื่องพ่นไอน้ำ สั่งผ่านแอป', 'ตั้งเวลาได้'),
  D('scent_lofter', 'scent', 'IKEA', 'LUGNARE เทียนหอมในแก้ว', 199, 'candle', '#e8a0b4', 'เทียนหอมราคาเบา กลิ่นมะลิ', 'จุดได้ราว 25 ชม.'),
  D('clock_tromma', 'clock', 'IKEA', 'TROMMA นาฬิกาแขวนผนัง', 199, 'clock', '#e8eef5', 'นาฬิกาแขวนเรียบ ๆ ราคาเบา', 'หน้าปัดอ่านง่าย'),
  D('clock_lexon', 'clock', 'Lexon', 'Flip+ นาฬิกาปลุก', 1890, 'clock', '#ff6b4a', 'นาฬิกาปลุกพลิกเพื่อปิดเสียง', 'ดีไซน์ฝรั่งเศส'),
  D('clock_xiaomi', 'clock', 'Xiaomi', 'Mi Temperature and Humidity Monitor Clock', 590, 'clock', '#e8eef5', 'นาฬิกาจอ e-ink บอกอุณหภูมิและความชื้น', 'แบตอยู่นาน'),
  D('clock_seiko', 'clock', 'Seiko', 'นาฬิกาแขวนผนังเดินเรียบ', 1290, 'clock', '#8a5a2b', 'นาฬิกาแขวนกรอบไม้ เข็มเดินเงียบ', 'ไม่มีเสียงติ๊ก'),
  D('clock_nixie', 'clock', 'Index Living Mall', 'นาฬิกาตั้งโต๊ะไม้ LED', 590, 'clock', '#c9a57c', 'นาฬิกาไม้ตัวเลขไฟ LED', 'ปลุกได้'),
  D('clock_sunrise', 'clock', 'Philips', 'Wake-up Light นาฬิกาปลุกแสงอาทิตย์', 3990, 'bulb', '#ffc845', 'ปลุกด้วยแสงค่อย ๆ สว่างเหมือนพระอาทิตย์ขึ้น', 'มีวิทยุ FM'),
  D('rug_lindknud', 'rug', 'IKEA', 'LINDKNUD พรมขนสั้น', 1990, 'rug', '#e8eef5', 'พรมขนสั้นลายนูนสีขาวครีม', 'ขนาด 170×230 ซม.'),
  D('rug_jute', 'rug', 'Index Living Mall', 'พรมปอกระเจาทรงกลม', 1290, 'rug', '#c9a57c', 'พรมเส้นใยธรรมชาติทรงกลม', 'กว้าง 1.2 ม.'),
  D('rug_gaming', 'rug', 'HomePro', 'พรมเกมมิ่งลายจอยเกม', 890, 'rug', '#1b1530', 'พรมใต้เก้าอี้เกมมิ่ง', 'กันลื่น'),
  D('rug_outdoor', 'rug', 'IKEA', 'MORUM พรมใช้นอกบ้าน', 1990, 'rug', '#3f7a52', 'พรมทอเรียบใช้ได้ทั้งในและนอกบ้าน', 'ทนแดดทนฝน'),
  D('rug_moroccan', 'rug', 'HomePro', 'พรมลายโมร็อกโก', 2490, 'rug', '#c4683f', 'พรมลายกราฟิกโทนอุ่น', 'ขนาด 160×230 ซม.'),
  D('lights_ledberg', 'lights', 'IKEA', 'LEDFYR ไฟประดับ 24 ดวง', 499, 'bulb', '#ffc845', 'ไฟประดับหลอดกลมแสงอุ่น', 'ใช้ได้ทั้งในและนอกบ้าน'),
  D('lights_govee_outdoor', 'lights', 'Govee', 'Outdoor String Lights H7020', 2490, 'bulb', '#e0337a', 'ไฟหลอดกลมเปลี่ยนสีได้ สั่งผ่านแอป', 'กันน้ำ IP65'),
  D('lights_xiaomi_solar', 'lights', 'Xiaomi', 'Solar Garden Light', 790, 'lantern', '#e8eef5', 'ไฟปักสนามโซลาร์ เปิดเองตอนมืด', 'มีเซ็นเซอร์'),
  D('lights_torch', 'lights', 'HomePro', 'ไฟคบเพลิงโซลาร์', 590, 'lantern', '#f08a24', 'ไฟปักสนามแสงเปลวไฟจำลอง', 'ชาร์จด้วยแดด'),
  D('lights_hue_lily', 'lights', 'Philips Hue', 'Lily ไฟส่องต้นไม้', 6490, 'bulb', '#2fbf9b', 'ไฟสปอตไลต์ส่องต้นไม้เปลี่ยนสีได้', 'กันน้ำ IP65'),
  D('lights_neon_rope', 'lights', 'Index Living Mall', 'ไฟเส้นนีออนดัดได้ 5 ม.', 990, 'bulb', '#2c5aa0', 'ไฟเส้นดัดเป็นรูปทรงได้', 'กันน้ำ'),
  D('chair_falholmen', 'chair', 'IKEA', 'FALHOLMEN เก้าอี้นอนเล่น', 2990, 'chair', '#8a5a2b', 'เก้าอี้พนักพิงต่ำไม้อะเคเซีย', 'ใช้นอกบ้านได้'),
  D('chair_helinox', 'chair', 'Helinox', 'Chair One', 3990, 'chair', '#3a3a44', 'เก้าอี้พับน้ำหนักเบามาก', 'หนักไม่ถึง 1 กก.'),
  D('chair_egg', 'chair', 'Index Living Mall', 'เก้าอี้ไข่หวายแขวน', 6990, 'chair', '#c9a57c', 'เก้าอี้แขวนทรงไข่พร้อมเบาะ', 'มีขาตั้ง'),
  D('chair_adirondack', 'chair', 'HomePro', 'เก้าอี้ Adirondack ไม้', 3490, 'chair', '#e8eef5', 'เก้าอี้สนามทรงคลาสสิกพนักพิงสูง', 'ไม้ทาสีขาว'),
  D('chair_lounger', 'chair', 'Decathlon', 'Quechua เก้าอี้ปรับนอน', 1790, 'chair', '#2c5aa0', 'เก้าอี้พับปรับนอนได้หลายระดับ', 'ปรับได้ 3 ระดับ'),
  D('chair_poang', 'chair', 'IKEA', 'SJÄLLAND เก้าอี้สนามพร้อมเบาะ', 2490, 'chair', '#7d8794', 'เก้าอี้อะลูมิเนียมกับเบาะกันน้ำ', 'น้ำหนักเบา'),
  ...moreDecor(),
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
 * Speakers the shop sells (catalog real-v3, app 3.5.0): only models with a real photo. Models still without one stay in
 * REAL_SPEAKERS so older rows keep their names and specs, but they are not listed in the shop.
 */
export const SHOP_SPEAKERS: RealSpeaker[] = REAL_SPEAKERS.filter(s => photoOf(s.id))

/**
 * What each spot's shop lists, tab by tab. Every speaker spot lists every speaker with a photo (all 3 kinds); the person can
 * filter by kind, brand and price like in a real store. The order is shuffled per person and per spot, never from an answer.
 */
export function buildShops(): Shops {
  const shops: Shops = {}
  for (const spot of SPOTS) {
    const tabs: Partial<Record<Category, Product[]>> = {}
    for (const cat of spot.cats) {
      tabs[cat] = cat === 'speaker' ? shuffle(SHOP_SPEAKERS.map(speakerProduct)) : shuffle(DECOR.filter(d => d.cat === cat))
    }
    shops[spot.id] = tabs
  }
  return shops
}

/** Every product in one person's shops, by id. */
export const productIndex = (shops: Shops): Record<string, Product> =>
  Object.fromEntries(Object.values(shops).flatMap(t => Object.values(t).flat()).map(p => [p!.id, p!]))
