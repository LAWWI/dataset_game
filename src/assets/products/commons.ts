// Real product photos from Wikimedia Commons, shown straight from Wikimedia (not copied into this repo).
// Only exact-model photos with an open licence; each keeps its author, licence and file page for the credit line.
// Checked 2026-12-20; 57 models (real-v2; the shop lists only these from real-v3). Models not listed here have no exact-model photo on Commons and keep their drawing.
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
  // Added 2026-12-20 (catalog real-v2): models chosen because an exact-model open-licence photo exists.
  'P-JBL-FLIP4': p('a/a2', 'JBL_Flip_4.jpg', 'Freekhou5', 'CC BY-SA 4.0'),
  'P-JBL-FLIP3': p('6/67', 'JBL_Flip_3_bluetooth_speaker_%28DSCF2653%29.jpg', 'Trougnouf', 'CC BY 4.0'),
  'P-JBL-BOOMBOX2': p('1/16', 'JBL_Boombox_2_1v2.jpg', 'Singlespeedfahrer', 'CC0'),
  'P-JBL-PULSE5': p('a/a4', 'JBL_Pulse_5_Portable_Bluetooth_Speaker.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-JBL-XTREME': p('c/c0', 'JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_viewed_from_an_oblique_front_angle.jpg', 'Pittigrilli', 'CC BY-SA 4.0'),
  'P-JBL-GO2': p('9/9c', 'JBL_GO2_Bluetooth_speaker.jpeg', 'Pittigrilli', 'CC BY-SA 4.0'),
  'P-JBL-CLIP2': p('b/b3', 'JBL_Clip_2_%28001%29.jpg', 'Nord794ub', 'CC BY-SA 4.0'),
  'P-JBL-PARTYBOX710': p('d/db', 'JBL_PartyBox_710.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-JBL-PARTYBOXONTHEGO': p('8/83', 'JBL_PartyBox_On-The-Go.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-JBL-GRIP': p('5/50', 'JBL_Grip_Speaker.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'P-ULTIMATEEARS-BOOM2': p('9/9d', 'UE_Boom_2.jpg', 'fish161174', 'CC BY 2.0'),
  'P-BOSE-SOUNDLINKMINIII': p('0/04', 'Bose_SoundLink_Mini_Bluetooth_speaker_II_12_%2820536923211%29.jpg', 'TAKA@P.P.R.S', 'CC BY-SA 2.0'),
  'P-BOSE-SOUNDLINKCOLORII': p('8/8c', 'Bose_SoundLink_Color_Bluetooth_speaker_II-10_%2834629132295%29.jpg', 'TAKA@P.P.R.S', 'CC BY-SA 2.0'),
  'P-ANKERSOUNDCORE-SOUNDCORESPORT': p('c/cd', 'Anker_SoundCore_Sport_A3182011.jpg', 'MIKI Yoshihito', 'CC BY 2.0'),
  'P-BOSE-S1PROPLUS': p('a/a8', 'Bose_S1_Pro%2B_Wireless_PA_System.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-AMAZON-ECHODOT3RDGEN': p('6/67', 'Echo_Dot_%283rd_Gen%29_01.jpg', 'Samuel Wiki', 'CC0'),
  'D-AMAZON-ECHODOT5THGENWITHCLOCK': p('c/c7', 'Amazon_Echo_Dot_5th_Generation_With_Clock.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-AMAZON-ECHOSTUDIO': p('8/85', 'Amazon_Echo_Studio.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-AMAZON-ECHO2NDGEN': p('1/11', 'Amazon_Echo_2nd_gen.jpg', 'The Unwinder', 'CC BY-SA 2.0'),
  'D-AMAZON-ECHOPLUS': p('6/65', 'Amazon_Echo_Plus.jpg', 'Asivechowdhury', 'CC BY-SA 4.0'),
  'D-GOOGLE-HOME': p('7/7d', 'Google_Home_Original.jpg', 'MetricSupporter89', 'CC BY-SA 4.0'),
  'D-GOOGLE-HOMEMINI': p('a/ab', 'Google_Home_Mini_-_grey.jpg', 'Andrea Marchitelli', 'CC BY-SA 4.0'),
  'D-APPLE-HOMEPOD1STGEN': p('4/44', 'HomePod_1_2018-03-21.jpg', 'Fastily', 'CC BY-SA 4.0'),
  'D-SONOS-ONE': p('5/55', 'Sonos_One_speaker_white_-_vertical_%2840299333622%29.jpg', 'The Unwinder', 'CC BY-SA 2.0'),
  'D-SONOS-ONESL': p('d/d1', 'Sonos_One_SL_Speaker.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-SONOS-PLAY1': p('7/7a', 'Sonos_PLAY_1_wireless_speaker.jpg', 'Robert Wetzlmayr', 'CC BY-SA 4.0'),
  'D-SONOS-PLAY5': p('1/10', 'Sonos_PLAY5_Wireless_speaker.jpeg', 'Pittigrilli', 'CC BY-SA 4.0'),
  'D-BOSE-HOMESPEAKER300': p('f/f8', 'Bose_Home_Speaker_300.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-BOSE-HOMESPEAKER500': p('7/72', 'Bose_Home_Speaker_500.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'D-BOSE-SOUNDTOUCH30': p('5/5c', 'Sistema_Bose_Soundtouch_30.jpg', 'Evelyntog', 'CC BY-SA 4.0'),
  'D-LOGITECH-Z130': p('d/d3', 'Logitech_Z130-8051.jpg', 'Raimond Spekking', 'CC BY-SA 4.0'),
  'D-LOGITECH-Z4': p('6/66', 'Logitech_Z4_satellite_1.jpg', 'Asmoth', 'CC BY-SA 4.0'),
  'D-KEF-LSX': p('e/e5', 'KEF_LSX_loudspeakers_%2831759550707%29.jpg', 'david falkner', 'CC BY 2.0'),
  'D-KEF-LS50WIRELESS': p('c/c4', 'KEF_LS50W_loudspeakers_%2834267964322%29.jpg', 'david falkner', 'CC BY 2.0'),
  'D-JBL-LSR305': p('d/d1', 'JBL_LSR_305_1_2016-07-24.jpg', 'Fastily', 'CC BY-SA 4.0'),
  'D-KEF-Q350': p('7/77', 'KEF_Q350_loudspeakers_%2837869196646%29.jpg', 'david falkner', 'CC BY 2.0'),
  'D-KEF-R3': p('f/f8', 'KEF_R3_loudspeakers_%2831759550797%29.jpg', 'david falkner', 'CC BY 2.0'),
  'T-LOGITECH-Z5500DIGITAL': p('9/97', 'Logitech_Z-5500_surround_speakers.jpg', 'William Hook', 'CC BY-SA 2.0'),
  'T-LOGITECH-X530': p('b/ba', 'Logitech_X530_Speakers.jpg', 'William Hook', 'CC BY-SA 2.0'),
  'T-SAMSUNG-HWJ250': p('b/b9', 'SAMSUNG_SOUNDBAR_HW-J250.jpg', 'Dinkun Chen', 'CC BY-SA 4.0'),
  'T-LG-LAS260B': p('b/bc', 'LG_LAS260B_Soundbar.jpg', 'Santeri Viinamäki', 'CC BY-SA 4.0'),
  'T-PHILIPS-HTS9140': p('c/c8', 'Philips_Soundbar_with_Ambisound_HTS9140_front.jpg', 'Philips Communications', 'CC BY 2.0'),
  'T-KEF-R5': p('3/37', 'KEF_R5_loudspeakers_%2848013931176%29.jpg', 'david falkner', 'CC BY 2.0'),
  'T-KEF-Q550': p('d/de', 'KEF_Q550_and_Q50a_Atmos_module_%2838879013750%29.jpg', 'david falkner', 'CC BY 2.0'),
  'T-KLIPSCH-HERESYIII': p('d/db', 'Heresy_III_%2822017727095%29.jpg', 'Jan Hammershaug', 'CC BY 2.0'),
}
