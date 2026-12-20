import { ITEMS } from '../data/questions'

export const SCALE = [1, 2, 3, 4, 5]
/** What each circle means, shown under it (the stored value stays 1–5: 1 = side A, 5 = side B). */
export const SCALE_LABEL = ['ใช่ฝั่ง A มาก', 'ค่อนไปทาง A', 'พอ ๆ กัน', 'ค่อนไปทาง B', 'ใช่ฝั่ง B มาก']
/** The 8 home-decorating items (2 per dichotomy), asked before the game as "what kind of resident are you". */
export const PROFILE_ITEMS = ITEMS.filter(i => i.activity === 'home')
