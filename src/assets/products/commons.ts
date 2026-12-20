// Real product photos from Wikimedia Commons, shown straight from Wikimedia (not copied into this repo).
// Only exact-model photos with an open licence; each keeps its author, licence and file page for the credit line.
// Checked 2026-12-20. Models not listed here have no exact-model photo on Commons and keep their drawing.
import type { PhotoCredit } from './credits'

export interface RemotePhoto extends PhotoCredit { src: string }

const T = 'https://thumb.wikimedia.org/wikipedia/commons/thumb'
const C = 'https://commons.wikimedia.org/wiki/File:'
const p = (path: string, file: string, author: string, license: string): RemotePhoto =>
  ({ src: `${T}/${path}/${file}/960px-${file}`, author, license, source: `${C}${file}` })

export const COMMONS_PHOTOS: Record<string, RemotePhoto> = {
  'P-JBL-CHARGE4': p('3/33', 'JBL_Charge_4_1v2.jpg', 'Singlespeedfahrer', 'CC0'),
  'P-JBL-CLIP5': p('1/16', 'JBL_Clip_5.jpg', 'Kyu3a', 'CC BY-SA 4.0'),
  'P-JBL-GO4': p('c/c8', 'JBL_GO4_Speaker.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-JBL-XTREME3': p('d/d4', 'Jbl_xtreme_3.jpg', 'Eurotram 1005', 'CC BY-SA 4.0'),
  'P-JBL-BOOMBOX3': p('d/d6', 'JBL_Boombox3.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-BOSE-SOUNDLINKMICRO': p('e/ec', 'Bose_SoundLink_Micro.jpg', 'Sanat Chaudhry', 'CC BY-SA 4.0'),
  'P-BOSE-FLEX': p('0/02', 'Bose_SoundLink_Flex_Speaker.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-APPLE-HOMEPODMINI': p('3/3f', 'HomePod_mini_2024.jpg', 'Seasider53', 'CC BY 4.0'),
  'D-APPLE-HOMEPOD': p('7/7e', 'HomePod_2024.jpg', 'Seasider53', 'CC BY 4.0'),
  'D-AMAZON-ECHODOT': p('8/86', 'The_black_Amazon_Echo_Dot_%28fifth_generation%29_on_wooden_table.jpg', 'Radom1967', 'CC BY-SA 4.0'),
  'D-GOOGLE-NESTAUDIO': p('3/3c', 'Google_Nest_Audio.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-GOOGLE-NESTMINI': p('8/87', 'Google_Nest_Mini_-_202001_-_01.jpg', 'Sikander Iqbal', 'CC BY-SA 4.0'),
}
