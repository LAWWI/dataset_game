// The room-decorating game (app 3.x): three areas of a home, spots to decorate in each, and an in-game shop.
// Clicking a spot opens the shop (Verdict Mall) for that spot. Since 3.1.0 every product is a real product with its
// real brand and name (src/game/products.ts for speakers): speakers come in 3 kinds, portable, desktop and home theater.
// Every speaker a person sees can become a Like (bought) / Not Like (looked at, not bought) example.
import { DECOR_COLORS, MORE_DECOR_ROWS } from './catalog-more'
import { photoOf } from './photos'
import { SPEAKER_DETAILS, suitsKind } from './speaker-details'
import { KIND_TH, REAL_SPEAKERS, SOUND_TH, STYLE_TH, type RealSpeaker, type SpeakerKind } from './products'

export const GAME_CATALOG = 'real-v15'
export const AGE_RANGES = ['18–22', '23–29', '30–39', '40 ขึ้นไป']
export type RoomId = 'living' | 'bedroom' | 'outdoor'
export type Category = 'speaker' | 'lamp' | 'plant' | 'vase' | 'art' | 'scent' | 'clock' | 'rug' | 'lights' | 'chair'

export interface Room { id: RoomId; name: string; blurb: string; wall: string; floor: string }
export const ROOMS: Room[] = [
  { id: 'living', name: 'ห้องนั่งเล่น', blurb: 'มุมดูหนัง ฟังเพลง และรับแขก', wall: '#f3e6d3', floor: '#c9a57c' },
  { id: 'bedroom', name: 'ห้องนอน', blurb: 'มุมพักผ่อนและโต๊ะทำงานส่วนตัว', wall: '#dfe7ef', floor: '#b8916a' },
  { id: 'outdoor', name: 'หน้าบ้าน', blurb: 'ระเบียงและสวนหน้าบ้าน ไว้นั่งเล่นและปาร์ตี้', wall: '#bfe3f2', floor: '#8cc084' },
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
  // House layout: 21 slots across 4 playable zones (living 7, bedroom 8, outdoor 2, patio 4).
  // Non-buyable rooms (kitchen, hall, bath, closet) stay closed.
  // --- living (ห้องนั่งเล่น · 7) ---
  { id: 'l_tv', room: 'living', name: 'ลำโพง', cats: ['speaker'] },
  { id: 'l_sofa', room: 'living', name: 'โคมไฟ', cats: ['lamp'] },
  { id: 'l_wall', room: 'living', name: 'ต้นไม้', cats: ['plant'] },
  { id: 'l_floor', room: 'living', name: 'แจกัน', cats: ['vase'] },
  { id: 'l_scent', room: 'living', name: 'กลิ่นหอม', cats: ['scent'] },
  { id: 'l_clock', room: 'living', name: 'นาฬิกา', cats: ['clock'] },
  { id: 'l_shelf', room: 'living', name: 'ไฟประดับ', cats: ['lights'] },
  // --- bedroom (ห้องนอน · 8) ---
  { id: 'b_bedside', room: 'bedroom', name: 'ลำโพง', cats: ['speaker'] },
  { id: 'custom_18', room: 'bedroom', name: 'โคมไฟ', cats: ['lamp'] },
  { id: 'b_window', room: 'bedroom', name: 'ต้นไม้', cats: ['plant'] },
  { id: 'b_desk', room: 'bedroom', name: 'กลิ่นหอม', cats: ['scent'] },
  { id: 'b_wall', room: 'bedroom', name: 'นาฬิกา', cats: ['clock'] },
  { id: 'custom_16', room: 'bedroom', name: 'ไฟประดับ', cats: ['lights'] },
  { id: 'b_rug', room: 'bedroom', name: 'พรม', cats: ['rug'] },
  { id: 'b_art', room: 'bedroom', name: 'ภาพ/ของแต่งผนัง', cats: ['art'] },
  // --- outdoor (หน้าบ้าน · 2) ---
  { id: 'o_garden', room: 'outdoor', name: 'ต้นไม้', cats: ['plant'] },
  { id: 'o_rug', room: 'outdoor', name: 'พรม', cats: ['rug'] },
  // --- patio (สนามหลังบ้าน · 4, House-only zone; room stays 'outdoor' for records) ---
  { id: 'o_party', room: 'outdoor', name: 'ลำโพง', cats: ['speaker'] },
  { id: 'custom_20', room: 'outdoor', name: 'ต้นไม้', cats: ['plant'] },
  { id: 'custom_14', room: 'outdoor', name: 'ไฟประดับ', cats: ['lights'] },
  { id: 'custom_15', room: 'outdoor', name: 'เก้าอี้สนาม', cats: ['chair'] },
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

/** Brand shown for a real product whose photo shows no maker (app 3.7.0): no made-up brand. */
export const NO_BRAND = 'ไม่ระบุแบรนด์'
/** A product with a real Commons photo (app 3.7.0); with NO_BRAND its name is the description alone. */
const R = (id: string, cat: Category, brand: string, model: string, thb: number, icon: string, tone: string, blurb: string, ...specs: string[]): Product => {
  const p = D(id, cat, brand, model, thb, icon, tone, blurb, ...specs)
  return brand === NO_BRAND ? { ...p, name: model, table: p.table.map(([k, v]): [string, string] => [k, k === 'แบรนด์' ? 'ไม่ระบุ (ในรูปไม่มีชื่อผู้ผลิต)' : v]) } : p
}

/**
 * Home decor with a real photo (catalog real-v4, app 3.7.0). Each was picked because an open-licence photo of it exists on
 * Wikimedia Commons (src/assets/products/commons-decor.ts); names say only what the photo shows. Prices are approximate.
 */
const PHOTO_DECOR: Product[] = [
  R('lamp_anglepoise90', 'lamp', 'Anglepoise', 'Model 90 โคมไฟตั้งโต๊ะ สีขาว', 6900, 'lamp', '#e8eef5', 'โคมไฟแขนสปริงทรงคลาสสิกจากอังกฤษ', 'ปรับแขนและหัวโคมได้', 'ฐานตั้งโต๊ะ'),
  R('lamp_artemide_nessino', 'lamp', 'Artemide', 'Nessino โคมไฟตั้งโต๊ะ สีส้ม', 9900, 'lamp', '#f08a24', 'โคมไฟทรงเห็ดดีไซน์อิตาลีจากยุค 60', 'โคมพลาสติกโปร่งแสง', 'แสงนวลทั่วห้อง'),
  R('lamp_flos_mayday', 'lamp', 'Flos', 'Mayday โคมไฟอเนกประสงค์', 5900, 'lamp', '#e8eef5', 'โคมไฟมีหูแขวน ยกไปแขวนหรือวางได้ทุกที่', 'แขวนหรือตั้งก็ได้', 'สายไฟยาว'),
  R('lamp_yeelight_atmosphere', 'lamp', 'Xiaomi Yeelight', 'Atmosphere Lamp โคมไฟบรรยากาศ', 1290, 'bulb', '#ffc845', 'โคมไฟแก้วทรงกระบอก แสงอุ่นแบบเปลวเทียน', 'แสงวอร์ม', 'วางหัวเตียงได้'),
  R('lamp_bedside_shade', 'lamp', NO_BRAND, 'โคมไฟหัวเตียง โป๊ะผ้า ฐานลูกบอลโครเมียม', 990, 'lamp', '#3a3a44', 'โคมไฟหัวเตียงโป๊ะผ้าสีเข้ม แสงอุ่น', 'โป๊ะผ้า', 'ฐานโลหะ'),
  R('plant_lucky_bamboo', 'plant', NO_BRAND, 'ไผ่กวนอิมเกลียว ในแจกันแก้ว', 390, 'plant', '#6fa35a', 'ไผ่กวนอิมลำเกลียว ปลูกในน้ำ', 'เลี้ยงในน้ำ', 'ทนร่ม'),
  R('plant_schefflera', 'plant', NO_BRAND, "หนวดปลาหมึก 'Gold Capella' กระถางเซรามิก", 450, 'plant', '#4f7a3a', 'ไม้ใบในกระถางเซรามิกลายใบไม้', 'ดูแลง่าย', 'ชอบแสงรำไร'),
  R('plant_silver_monstera', 'plant', NO_BRAND, 'มอนสเตอร่าซิลเวอร์ (Monstera siltepecana) ต้นเล็ก', 350, 'plant', '#9cb39a', 'มอนสเตอร่าใบเงินต้นเล็กในกระถางดินเผา', 'ต้นเล็ก', 'ชอบความชื้น'),
  R('plant_haworthia', 'plant', NO_BRAND, 'ฮาโวร์เทีย ในแก้วทรงมาร์ตินี', 250, 'plant', '#2fbf9b', 'ไม้อวบน้ำตัวเล็กในแก้วขาสูง', 'แทบไม่ต้องรดน้ำ'),
  R('plant_peperomia_flamingo', 'plant', NO_BRAND, 'เปเปอโรเมีย ในกระถางดินเผารูปนกฟลามิงโก', 350, 'plant', '#c4683f', 'ไม้ใบตัวเล็กสีเขียวแดง ในกระถางรูปนก', 'ปลูกในร่ม', 'ชอบแสงรำไร'),
  R('plant_aloe_vera', 'plant', NO_BRAND, 'ว่านหางจระเข้ ในกระถาง', 150, 'plant', '#2fbf9b', 'ไม้อวบน้ำใบหนา ดูแลง่าย', 'แทบไม่ต้องรดน้ำ', 'ชอบแดด'),
  R('plant_sansevieria', 'plant', NO_BRAND, 'ลิ้นมังกร ในกระถางสีแดง', 290, 'plant', '#6fa35a', 'ไม้ใบตั้งตรงขอบเหลือง ทนทานมาก', 'ทนแสงน้อย', 'รดน้ำน้อย'),
  R('plant_pothos_variegated', 'plant', NO_BRAND, 'พลูด่าง ในกระถางโลหะ', 250, 'plant', '#2fbf9b', 'ไม้เลื้อยใบเขียวลายขาว วางบนโต๊ะได้', 'ปลูกในร่ม', 'โตเร็ว'),
  R('plant_spider_plant', 'plant', NO_BRAND, 'เศรษฐีเรือนใน ในกระถาง', 190, 'plant', '#6fa35a', 'ไม้ใบเรียวลายเขียวขาว ห้อยระย้าสวย', 'ทนแสงน้อย', 'ดูแลง่าย'),
  R('plant_fiddle_leaf', 'plant', NO_BRAND, 'ไทรใบสัก ต้นสูง', 1290, 'plant', '#2c7a4b', 'ไม้ใบใหญ่ทรงไวโอลิน วางมุมห้อง', 'ชอบแสงสว่าง ไม่โดนแดดจัด', 'ต้นสูง'),
  R('plant_peace_lily', 'plant', NO_BRAND, 'เดหลี ในกระถาง', 390, 'plant', '#2c7a4b', 'ไม้ใบเขียวเข้ม มีดอกสีขาว', 'ทนแสงน้อย', 'มีดอกสีขาว'),
  R('vase_carnival', 'vase', NO_BRAND, 'แจกันแก้วคาร์นิวัล ปากหยัก', 1200, 'vase', '#c4683f', 'แจกันแก้วสีรุ้งเหลือบ ปากระบายแบบวินเทจ', 'แก้วเหลือบสี', 'ของวินเทจ'),
  R('vase_green_vintage', 'vase', NO_BRAND, 'แจกันแก้วสีเขียวลายหินอ่อน (ไม่รวมผลไม้แก้ว)', 890, 'vase', '#6fa35a', 'แจกันแก้วเป่าสีเขียวทรงคอดสองชั้น', 'แก้วเป่า', 'ของวินเทจ'),
  R('vase_hay_juice', 'vase', 'HAY', 'Juice แจกันแก้วลายทาง', 2900, 'vase', '#2c9ad6', 'แจกันแก้วลายทางสีสด ออกแบบโดย Kristine Five Melvær', 'มีสีเหลืองและฟ้า', 'งานดีไซน์'),
  R('vase_malachite', 'vase', NO_BRAND, 'แจกันแก้วสีมาลาไคต์ ลายลูกสน', 1500, 'vase', '#2f6b3a', 'แจกันแก้วสีเขียวเข้มทรงเหลี่ยม ลายนูนลูกสน', 'แก้วหล่อลายนูน'),
  R('scent_yankee_seasun', 'scent', 'Yankee Candle', "เทียนหอม Large Jar กลิ่น 'Tis the Sea-Sun in Sydney", 1290, 'candle', '#f08a24', 'เทียนหอมโถแก้วใหญ่ กลิ่นทะเลฤดูร้อน', 'โถแก้วมีฝา', 'จุดได้นาน'),
  R('scent_whitebarn_teakwood', 'scent', 'White Barn', 'เทียนหอม Mahogany Teakwood', 890, 'candle', '#8a5a2b', 'เทียนหอมกลิ่นไม้ในแก้วสีชา', 'กลิ่นไม้'),
  R('scent_reed_glass', 'scent', NO_BRAND, 'ก้านไม้หอม ขวดแก้วเหลี่ยม', 390, 'vase', '#e8dcc4', 'ก้านไม้หอมปรับอากาศในขวดแก้วใส', 'ไม่ใช้ไฟ'),
  R('scent_ultrasonic', 'scent', NO_BRAND, 'เครื่องพ่นไอน้ำอโรมา ไฟ LED เปลี่ยนสี', 590, 'diffuser', '#e8eef5', 'เครื่องพ่นไอน้ำหอม มีไฟเปลี่ยนสีที่ตัวเครื่อง', 'ไฟเปลี่ยนสี', 'ใช้กับน้ำมันหอมระเหย'),
  R('clock_seiko_travel', 'clock', 'Seiko', 'นาฬิกาปลุกพับได้ มีไฟส่องหน้าปัด', 1290, 'clock', '#b9bfc6', 'นาฬิกาปลุกเข็มตัวเรือนโลหะ พับเก็บได้', 'ปุ่ม Snooze/Light', 'พกเดินทางได้'),
  R('clock_casio_dqd851j', 'clock', 'Casio', 'DQD-851J นาฬิกาดิจิทัล บอกอุณหภูมิ/ความชื้น', 1990, 'clock', '#2c5aa0', 'นาฬิกาดิจิทัลจอใหญ่ ตั้งโต๊ะหรือแขวนผนังได้', 'วัดอุณหภูมิและความชื้น', 'มีไฟ LED และนาฬิกาปลุก'),
  R('clock_vitra_ceramic', 'clock', 'Vitra', 'Ceramic Clock Model 1 นาฬิกาตั้งโต๊ะ', 9900, 'clock', '#e8eef5', 'นาฬิกาเซรามิกทรงกลมบนฐาน ดีไซน์ยุคกลางศตวรรษ', 'ตัวเรือนเซรามิก', 'งานดีไซน์'),
  R('clock_junghans_maxbill', 'clock', 'Junghans', 'max bill นาฬิกาแขวนห้องครัว มีตัวจับเวลา', 7900, 'clock', '#e8eef5', 'นาฬิกาแขวนผนังดีไซน์ Max Bill มีปุ่มจับเวลาด้านล่าง', 'แขวนผนัง', 'งานดีไซน์เยอรมัน'),
  R('clock_valmet_pendulum', 'clock', 'Valmet', 'นาฬิกาแขวนผนังแบบลูกตุ้ม ตัวเรือนไม้', 3900, 'clock', '#8a5a2b', 'นาฬิกาแขวนตัวเรือนไม้ มีลูกตุ้มแกว่ง', 'แขวนผนัง', 'ของวินเทจ'),
  R('clock_cutlery', 'clock', NO_BRAND, 'นาฬิกาแขวนผนังรูปช้อนส้อม', 590, 'clock', '#3a3a44', 'นาฬิกาแขวนห้องครัว มีช้อนส้อมโลหะรอบหน้าปัด', 'แขวนผนัง'),
  R('lights_led_rope', 'lights', NO_BRAND, 'ไฟเส้น LED แบบสายยาง สีฟ้า', 290, 'bulb', '#2c5aa0', 'ไฟเส้นในท่อใส ดัดไปตามขอบระเบียงได้', 'ดัดโค้งได้'),
  R('lights_hue_filament', 'lights', 'Philips Hue', 'หลอดไส้ฟิลาเมนต์ทรงกลม (Globe)', 1290, 'bulb', '#ffc845', 'หลอดไฟอัจฉริยะไส้เกลียวแบบวินเทจ', 'สั่งผ่านแอป', 'แสงวอร์ม'),
  R('lights_fairy_warm', 'lights', NO_BRAND, 'ไฟประดับ LED วอร์มไวท์ พันต้นไม้', 350, 'bulb', '#ffc845', 'ไฟดวงเล็กแสงอุ่น พันกิ่งไม้หรือรั้วได้', 'ใช้นอกบ้านได้'),
  R('lights_enbrighten_lantern', 'lights', 'Enbrighten', 'ตะเกียง LED แคมปิ้ง', 990, 'lantern', '#3a3a44', 'ตะเกียงไฟ LED มีหูหิ้ว แขวนหรือวางได้', 'มีหูหิ้ว', 'ใช้นอกบ้านได้'),
  R('chair_adirondack_grey', 'chair', NO_BRAND, 'เก้าอี้ Adirondack ไม้ สีเทาธรรมชาติ', 3500, 'chair', '#7d8794', 'เก้าอี้สนามทรงคลาสสิกพนักพิงสูง วางบนหญ้าได้', 'ไม้'),
  R('chair_adirondack_cedar', 'chair', NO_BRAND, 'เก้าอี้ Adirondack ไม้ซีดาร์', 5900, 'chair', '#c4683f', 'เก้าอี้ระเบียงไม้สีน้ำตาลแดง ที่วางแขนกว้าง', 'ไม้ซีดาร์'),
  R('chair_hanging_stripe', 'chair', NO_BRAND, 'เก้าอี้เปลแขวน ผ้าลายทางชมพู-ขาว', 790, 'chair', '#e0337a', 'เก้าอี้ผ้าแขวนกับคาน นั่งแกว่งเล่นได้', 'ต้องมีที่แขวน'),
  R('chair_cast_iron', 'chair', NO_BRAND, 'เก้าอี้สวนเหล็กหล่อ พร้อมเบาะ', 2500, 'chair', '#4f8a7a', 'เก้าอี้สวนเหล็กหล่อลายฉลุ พร้อมเบาะลายใบไม้', 'เหล็กหล่อ', 'มีเบาะ'),
  // real-v10 (app 3.14.0): more decor with an open-licence photo of the exact product, each checked by eye on 2026-12-28
  R('lamp_kartell_bourgie', 'lamp', 'Kartell', 'Bourgie โคมไฟตั้งโต๊ะ สีใส', 12900, 'lamp', '#e8eef5', 'โคมไฟพลาสติกใสทรงบาโรก ออกแบบโดย Ferruccio Laviani', 'ฐานลายบาโรก', 'โคมใสจีบลาย'),
  R('lamp_kartell_take', 'lamp', 'Kartell', 'Take โคมไฟตั้งโต๊ะ สีแดง', 5900, 'lamp', '#d63c3c', 'โคมไฟพลาสติกใสสีแดง ทรงโคมในกรอบเหลี่ยม', 'ตัวโคมโปร่งแสง', 'งานดีไซน์อิตาลี'),
  R('lights_hue_fugato', 'lights', 'Philips Hue', 'Fugato ไฟสปอตติดเพดาน 3 หัว', 6990, 'bulb', '#3a3a44', 'ไฟสปอต 3 หัวหมุนปรับทิศได้ ติดเพดาน', 'สั่งผ่านแอป', 'ปรับแสงขาวได้'),
  R('clock_braun_abw30', 'clock', 'Braun', 'ABW30 นาฬิกาแขวนผนัง สีดำ', 1990, 'clock', '#2b2b2b', 'นาฬิกาแขวนหน้าปัดดำ ตัวเลขขาวอ่านง่าย', 'แขวนผนัง', 'ดีไซน์เยอรมัน'),
  R('clock_casio_iq44', 'clock', 'Casio', 'IQ-44 นาฬิกาแขวนผนัง', 690, 'clock', '#e8dcc4', 'นาฬิกาแขวนทรงกลมขอบครีม ตัวเลขใหญ่', 'แขวนผนัง', 'เดินแบบควอตซ์'),
  R('art_audio_technica_lp120', 'art', 'Audio-Technica', 'AT-LP120 เครื่องเล่นแผ่นเสียง', 12900, 'shelf', '#3a3a44', 'เครื่องเล่นแผ่นเสียงแบบขับตรง วางโชว์บนชั้นได้', 'มีปรีแอมป์ในตัว', 'เล่นแผ่น 33/45/78'),
  R('art_yamaha_c30m', 'art', 'Yamaha', 'C30M กีตาร์คลาสสิก', 4290, 'guitar', '#e0c088', 'กีตาร์คลาสสิกสีไม้อ่อน แขวนโชว์หรือเล่นได้จริง', 'สายไนลอน', 'ผิวด้าน'),
  // real-v11 (app 3.15.0): more decor with an open-licence photo of the exact product, each checked by eye on 2026-12-29
  R('lamp_artemide_tolomeo', 'lamp', 'Artemide', 'Tolomeo โคมไฟตั้งโต๊ะ อะลูมิเนียม', 9900, 'lamp', '#b9bfc6', 'โคมไฟแขนพับปรับได้ทุกทิศ สีอะลูมิเนียม', 'แขนปรับได้', 'งานดีไซน์อิตาลี'),
  R('lamp_oluce_dogale', 'lamp', 'Oluce', 'Dogale โคมไฟตั้งโต๊ะ', 8900, 'lamp', '#e8dcc4', 'โคมไฟแขนโค้งยาว โป๊ะทรงจานสีครีม', 'แขนโค้ง', 'งานวินเทจอิตาลี'),
  R('lamp_kaiser_idell_6740', 'lamp', 'Kaiser Idell', '6740 โคมไฟหนีบโต๊ะ สีดำ', 7900, 'lamp', '#2b2b2b', 'โคมไฟแขนยาวแบบหนีบขอบโต๊ะ โป๊ะโลหะสีดำ', 'หนีบขอบโต๊ะ', 'ดีไซน์เยอรมัน'),
  R('lamp_metalarte_zen', 'lamp', 'Metalarte', 'Zen โคมไฟตั้งโต๊ะ', 4900, 'lamp', '#3a3a44', 'โคมไฟทรงไข่ซี่โลหะ แสงลอดเป็นเส้น', 'แสงนวลตา', 'งานดีไซน์สเปน'),
  R('lamp_sonneman_glass_disc', 'lamp', 'Robert Sonneman', 'โคมไฟตั้งโต๊ะ จานกระจก สีดำ', 6900, 'lamp', '#2b2b2b', 'โคมไฟตั้งโต๊ะฐานดำ มีจานกระจกใสด้านบน', 'งานวินเทจยุค 80'),
  R('chair_eames_dss', 'chair', 'Herman Miller', 'Eames DSS เก้าอี้ไฟเบอร์กลาส', 12900, 'chair', '#5a4632', 'เก้าอี้ไฟเบอร์กลาสทรงเปลือกหอย ขาโลหะ', 'ดีไซน์ Charles & Ray Eames', 'ซ้อนเก็บได้'),
  R('chair_artemide_selene', 'chair', 'Artemide', 'Selene เก้าอี้พลาสติก สีขาว', 3900, 'chair', '#e8eef5', 'เก้าอี้พลาสติกชิ้นเดียวทั้งตัว ออกแบบโดย Vico Magistretti', 'ซ้อนเก็บได้', 'ใช้นอกบ้านได้'),
  R('chair_vitra_visavis', 'chair', 'Vitra', 'Visavis เก้าอี้ขาโค้ง', 9900, 'chair', '#3a3a44', 'เก้าอี้ขาโลหะโค้งแบบคานยื่น พนักตาข่าย', 'นั่งสบาย', 'ดีไซน์ Antonio Citterio'),
  R('chair_origlia_aria', 'chair', 'Origlia', 'Aria เก้าอี้โครเมียม สีขาว', 4900, 'chair', '#e8eef5', 'เก้าอี้ขาโครเมียม พนักโค้งสีขาว', 'งานดีไซน์อิตาลี'),
  R('chair_takeshi_nii_rocking', 'chair', 'Takeshi Nii', 'เก้าอี้โยกพับได้ สีดำ', 8900, 'chair', '#2b2b2b', 'เก้าอี้โยกเบาะหนังดำ พับเก็บได้', 'โยกได้', 'พับเก็บได้'),
  R('chair_lubke_elios', 'chair', 'Lübke', 'Elios เก้าอี้พับ', 3900, 'chair', '#c4683f', 'เก้าอี้พับโครงใส พนักหนังสีน้ำตาลส้ม', 'พับเก็บได้', 'งานวินเทจ'),
  R('chair_driade_king_costes', 'chair', 'Driade', 'King Costes อาร์มแชร์', 14900, 'chair', '#8a5a2b', 'อาร์มแชร์พนักไม้ดัดโค้ง ขาเรียว ออกแบบโดย Philippe Starck', 'เบาะหนัง', 'งานดีไซน์'),
  R('plant_phalaenopsis_hanging', 'plant', NO_BRAND, 'กล้วยไม้ฟาแลนนอปซิสดอกขาว ในกระถางดินเผาแขวน', 590, 'plant', '#c96a3a', 'กล้วยไม้ดอกขาวในกระถางดินเผาเจาะรู แขวนได้', 'ชอบแสงรำไร', 'แขวนได้'),
  R('plant_echeveria_pulidonis', 'plant', NO_BRAND, 'กุหลาบหิน (Echeveria pulidonis) ในกระถางเขียวมะนาว', 190, 'plant', '#a8c23a', 'ไม้อวบน้ำทรงกุหลาบในกระถางเซรามิกสีเขียว', 'รดน้ำน้อย', 'ชอบแดด'),
  R('plant_echeveria_jewel_pot', 'plant', NO_BRAND, 'กุหลาบหินหลายต้น ในกระถางลายแต้มสี', 690, 'plant', '#b07a4a', 'กุหลาบหินหลายต้นรวมกันในกระถางมีขา ลายแต้มสี', 'รดน้ำน้อย', 'วางนอกบ้านได้'),
  R('plant_phalaenopsis_equestris', 'plant', NO_BRAND, 'กล้วยไม้ฟาแลนนอปซิสดอกเล็กสีชมพู ในกระถางดำ', 390, 'plant', '#c77dba', 'กล้วยไม้ดอกเล็กสีชมพูม่วง ช่อยาว', 'ชอบแสงรำไร', 'ดอกบานนาน'),
  R('plant_pilea_nummulariifolia', 'plant', NO_BRAND, 'พิเลีย (Pilea nummulariifolia) ในกระถาง', 250, 'plant', '#3f7a3a', 'ไม้ใบเลื้อยใบกลมเล็ก พุ่มแน่น', 'ดูแลง่าย', 'ชอบความชื้น'),
  // real-v12 (app 3.16.0): more decor with an open-licence photo of the exact product, each checked by eye on 2026-12-30
  R('lamp_louis_poulsen_ph5', 'lamp', 'Louis Poulsen', 'PH5 โคมไฟห้อย', 29900, 'lamp', '#e8eef5', 'โคมไฟห้อยโป๊ะซ้อนหลายชั้น แสงไม่แยงตา ออกแบบโดย Poul Henningsen', 'โคมห้อยเพดาน', 'ดีไซน์เดนมาร์ก'),
  R('lamp_louis_poulsen_ph_kontrast', 'lamp', 'Louis Poulsen', 'PH Kontrast โคมไฟห้อย', 39900, 'lamp', '#e8dcc4', 'โคมไฟห้อยโป๊ะซ้อนหลายชั้น มีแสงสีส้มอุ่นด้านใน', 'โคมห้อยเพดาน', 'ดีไซน์เดนมาร์ก'),
  R('lamp_tradition_flowerpot', 'lamp', '&Tradition', 'Flowerpot โคมไฟห้อย', 6900, 'lamp', '#e05a2b', 'โคมไฟห้อยทรงครึ่งวงกลมซ้อนกัน สีสด ออกแบบโดย Verner Panton', 'โคมห้อยเพดาน', 'มีหลายสี'),
  R('vase_rosenthal_dont_litter', 'vase', 'Rosenthal', "Don't Litter แจกันพอร์ซเลนทรงถุงกระดาษ", 3900, 'vase', '#f2f2f2', 'แจกันพอร์ซเลนสีขาวทรงถุงกระดาษยับ ออกแบบโดย Tapio Wirkkala', 'พอร์ซเลน', 'งานดีไซน์'),
  R('clock_sony_dream_machine_cd831l', 'clock', 'Sony', 'Dream Machine ICF-CD831L นาฬิกาปลุก วิทยุ ซีดี', 2490, 'clock', '#2c3e70', 'นาฬิกาปลุกทรงกลม มีวิทยุและเครื่องเล่นซีดีในตัว', 'วางหัวเตียง', 'ตั้งปลุกได้ 2 เวลา'),
  R('clock_westclox_baby_ben', 'clock', 'Westclox', 'Baby Ben นาฬิกาปลุก', 890, 'clock', '#3a3a44', 'นาฬิกาปลุกตั้งโต๊ะหน้าปัดดำ ตัวเลขเรืองแสง', 'วางหัวเตียง', 'ของคลาสสิก'),
  // real-v13 (app 3.17.0): more decor with an open-licence photo of the exact product, each checked by eye on 2026-12-31
  R('lamp_flos_arco', 'lamp', 'Flos', 'Arco โคมไฟตั้งพื้นแขนโค้ง', 59900, 'lamp', '#c9ccd0', 'โคมไฟตั้งพื้นแขนสเตนเลสโค้งยาว ฐานหินอ่อน ออกแบบโดยพี่น้อง Castiglioni', 'โคมตั้งพื้น', 'ฐานหินอ่อน'),
  R('lamp_martinelli_pipistrello', 'lamp', 'Martinelli Luce', 'Pipistrello โคมไฟตั้งโต๊ะ', 19900, 'lamp', '#f2f2ee', 'โคมไฟโป๊ะขาวทรงปีกค้างคาว ปรับความสูงได้ ออกแบบโดย Gae Aulenti', 'ปรับความสูงได้', 'งานดีไซน์อิตาลี'),
  R('lamp_louis_poulsen_ph_artichoke', 'lamp', 'Louis Poulsen', 'PH Artichoke โคมไฟห้อย', 89000, 'lamp', '#c8743a', 'โคมไฟห้อยใบโลหะซ้อนรอบตัวเหมือนอาร์ติโชก แสงนุ่มไม่แยงตา ออกแบบโดย Poul Henningsen', 'โคมห้อยเพดาน', 'ดีไซน์เดนมาร์ก'),
  R('chair_fritz_hansen_swan', 'chair', 'Fritz Hansen', 'Swan เก้าอี้นั่งเล่น', 69000, 'chair', '#b08060', 'เก้าอี้ทรงโค้งเหมือนหงส์ หุ้มหนัง ขาหมุนได้ ออกแบบโดย Arne Jacobsen', 'หมุนได้', 'ดีไซน์เดนมาร์ก'),
  R('chair_fritz_hansen_egg', 'chair', 'Fritz Hansen', 'Egg เก้าอี้นั่งเล่น', 89000, 'chair', '#1f1f22', 'เก้าอี้ทรงไข่พนักสูงโอบตัว หุ้มหนังสีดำ ขาหมุนได้ ออกแบบโดย Arne Jacobsen', 'หมุนได้', 'ดีไซน์เดนมาร์ก'),
  // real-v14 (app 3.18.0): fills the thinnest categories (scent, lights, vase), each photo checked by eye on 2026-12-31
  R('lights_feuerhand_276', 'lights', 'Feuerhand', '276 ตะเกียงพายุ', 990, 'bulb', '#c9ccd0', 'ตะเกียงน้ำมันก๊าดทรงคลาสสิกจากเยอรมนี โลหะชุบสังกะสี', 'ใช้นอกบ้านได้', 'กันลม'),
  R('lights_paper_lantern', 'lights', NO_BRAND, 'โคมกระดาษจีนสีส้ม', 190, 'bulb', '#e8641e', 'โคมกระดาษทรงกลมสีส้ม แขวนเป็นพวงได้', 'แขวนได้', 'แสงนุ่ม'),
  R('scent_mainstays_mulled_cider', 'scent', 'Mainstays', 'เทียนหอมโหลแก้ว กลิ่น Mulled Cider', 290, 'candle', '#d98c2b', 'เทียนหอมในโหลแก้วฝาปิด กลิ่นไซเดอร์อุ่นเครื่องเทศ', 'จุดได้นาน', 'กลิ่นอบอุ่น'),
  R('scent_frankincense_sticks', 'scent', NO_BRAND, 'ธูปหอมกำยาน (Frankincense)', 150, 'candle', '#4a4a44', 'ธูปหอมกลิ่นกำยาน จุดแล้วหอมแบบสมุนไพร', 'จุดทีละก้าน', 'กลิ่นสมุนไพร'),
  R('vase_lalique_bacchantes', 'vase', 'Lalique', 'Bacchantes แจกันคริสตัล', 189000, 'vase', '#e6e6e0', 'แจกันคริสตัลขุ่นนูนลายหญิงสาวรอบใบ งานคลาสสิกจากฝรั่งเศส', 'คริสตัล', 'งานดีไซน์'),
  R('chair_fermob_bistro', 'chair', 'Fermob', 'Bistro เก้าอี้พับเหล็ก สีเทา', 4900, 'chair', '#b9c3c8', 'เก้าอี้พับเหล็กพนักไม้ระแนงจากฝรั่งเศส ทนแดดฝน', 'พับเก็บได้', 'ใช้นอกบ้านได้'),
  R('chair_deck_red', 'chair', NO_BRAND, 'เก้าอี้ผ้าใบชายหาด สีชมพูแดง', 790, 'chair', '#e0336e', 'เก้าอี้ผ้าใบโครงไม้ พับเก็บได้ นั่งเอนรับลม', 'พับได้', 'ใช้นอกบ้านได้'),
  R('chair_bench_blue', 'chair', NO_BRAND, 'ม้านั่งสวนไม้ระแนง สีฟ้า', 3900, 'chair', '#4a86c8', 'ม้านั่งไม้ยาวนั่งได้ 3 คน ทาสีฟ้าสดใส', 'นั่งได้ 3 คน', 'ใช้นอกบ้านได้'),
  R('chair_bench_cast_iron', 'chair', NO_BRAND, 'ม้านั่งสวนขาเหล็กหล่อ ลายใบไม้', 5900, 'chair', '#4a4a44', 'ม้านั่งที่นั่งไม้ พนักและขาเหล็กหล่อลายใบไม้แบบอังกฤษ', 'เหล็กหล่อ', 'ใช้นอกบ้านได้'),
  R('chair_rattan_stack', 'chair', NO_BRAND, 'เก้าอี้หวายพนักสูง ซ้อนเก็บได้', 1900, 'chair', '#c47a32', 'เก้าอี้หวายสานพนักสูง เบาและวางซ้อนกันได้', 'หวายแท้', 'ซ้อนเก็บได้'),
  R('chair_monobloc_white', 'chair', NO_BRAND, 'เก้าอี้พลาสติกสนาม สีขาว (โมโนบล็อก)', 290, 'chair', '#f0f0ec', 'เก้าอี้พลาสติกขึ้นรูปชิ้นเดียว เบา ซ้อนได้ ทนแดดฝน', 'ซ้อนเก็บได้', 'ใช้นอกบ้านได้'),
]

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
  ...PHOTO_DECOR,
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
 * Home decor the shop sells (app 3.18.0): every real product in the catalog, so each decor category is about as big
 * as a speaker kind (31-58 each). Products with an openly licensed real photo show it; real branded products with no
 * free photo yet keep their drawing. Unbranded items are sold only with a photo, since a drawing alone can't show them.
 */
export const SHOP_DECOR: Product[] = DECOR.filter(d => d.img || d.brand !== NO_BRAND)

/**
 * What each spot's shop lists, tab by tab. Every speaker spot lists every speaker with a photo (all 3 kinds); the person can
 * filter by kind, brand and price like in a real store. The order is shuffled per person and per spot, never from an answer.
 */
export function buildShops(): Shops {
  const shops: Shops = {}
  for (const spot of SPOTS) {
    const tabs: Partial<Record<Category, Product[]>> = {}
    for (const cat of spot.cats) {
      tabs[cat] = cat === 'speaker' ? shuffle(SHOP_SPEAKERS.map(speakerProduct)) : shuffle(SHOP_DECOR.filter(d => d.cat === cat))
    }
    shops[spot.id] = tabs
  }
  return shops
}

/** Every product in one person's shops, by id. */
export const productIndex = (shops: Shops): Record<string, Product> =>
  Object.fromEntries(Object.values(shops).flatMap(t => Object.values(t).flat()).map(p => [p!.id, p!]))
