// Real photos for home decor (catalog real-v4, app 3.7.0), shown straight from Wikimedia Commons (not copied into this repo).
// Each photo was opened and checked by eye on 2026-12-20: it shows the product named in catalog.ts, with an open licence.
// Where a photo shows no maker, the product is listed with no brand (brand NO_BRAND) instead of a made-up one.
import type { RemotePhoto } from './commons'

const T = 'https://thumb.wikimedia.org/wikipedia/commons/thumb'
const C = 'https://commons.wikimedia.org/wiki/File:'
// 330 px is a standard Wikimedia thumbnail size and enough for a product card; some originals are narrower than 960 px.
const p = (path: string, file: string, author: string, license: string): RemotePhoto =>
  ({ src: `${T}/${path}/${file}/330px-${file}`, author, license, source: `${C}${file}` })

export const COMMONS_DECOR_PHOTOS: Record<string, RemotePhoto> = {
  'd_lamp_anglepoise90': p('0/06', 'Anglepoise_Model_90_desk_lamp%2C_white_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_artemide_nessino': p('7/73', 'Orange_Nessino_table_lamp_by_Artemide_04.jpg', 'Sandra Fauconnier', 'CC BY 4.0'),
  'd_lamp_flos_mayday': p('e/e6', 'Flos_Mayday_lamp_by_Konstantin_Grcic_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_yeelight_atmosphere': p('5/51', 'Xiaomi_Mi_Yeelight_Atmosphere_Lamp_%2852277306111%29.jpg', 'Jan Helebrant', 'CC0'),
  'd_lamp_bedside_shade': p('b/be', 'Bedside_Table_Lamp.jpg', 'PatongHarbor', 'CC BY-SA 4.0'),
  'd_plant_lucky_bamboo': p('3/30', 'Lucky_bamboo_spiral_houseplant.jpg', 'Toby Lee Spiegel', 'CC BY 2.0'),
  'd_plant_schefflera': p('f/f8', 'Schefflera_%27Gold_Capella%27_houseplant.jpg', 'Kolano123', 'CC0'),
  'd_plant_silver_monstera': p('2/26', 'Monstera_siltepecana_%28Silver_Monstera%29_Tropical_Houseplant.jpg', 'Dan Jones', 'CC BY 2.0'),
  'd_plant_haworthia': p('9/96', 'Haworthia_Houseplant_in_Martini_Glass_%2851655919994%29.jpg', 'Cindy Shebley', 'CC BY 2.0'),
  'd_vase_carnival': p('8/8b', 'Carnival_glass_vase.jpg', 'Dave Pape', 'Public domain'),
  'd_vase_green_vintage': p('8/85', '2024.08.10_Vintage_Green_Glass_Vase_and_glass_fruits.jpg', 'Tess Mattew', 'CC BY-SA 4.0'),
  'd_vase_hay_juice': p('f/f5', 'Juice_vases%2C_by_Kristine_Five_Melv%C3%A6r_for_HAY%2C_glass%2C_at_sale_at_The_Edit_shop_%28Strada_Icoanei_no._20%29%2C_Bucharest%2C_Romania.jpg', 'Neoclassicism Enthusiast', 'CC BY-SA 4.0'),
  'd_vase_malachite': p('b/ba', 'Green_Russian_Malachite_Glass_Vase_with_Cones_03.jpg', 'Illarion Kalashnikov', 'CC BY-SA 4.0'),
  'd_scent_yankee_seasun': p('8/83', '%E2%80%9C%E2%80%98Tis_the_Sea-Sun_in_Sydney%E2%80%9D_Yankee_Candle_scent.jpg', 'DannonCool', 'CC0'),
  'd_scent_whitebarn_teakwood': p('b/b0', 'Mahogany_teakwood_scented_candle_%28cropped%29.jpg', 'Priscilla Du Preez', 'CC0'),
  'd_scent_reed_glass': p('9/93', 'Reed_diffuser.jpg', 'Alex Tang', 'CC0'),
  'd_scent_ultrasonic': p('b/b5', 'Aroma_Diffuser.jpg', 'The Mo1111', 'CC BY-SA 4.0'),
  'd_clock_dekad': p('f/fa', 'IKEA_DEKAD_Clock_%28247205213%29.jpg', 'lin zhizhao', 'CC BY 2.0'),
  'd_clock_seiko_travel': p('c/c9', 'Seiko_alarm_clock.jpg', 'Jon Sullivan', 'Public domain'),
  'd_clock_casio_dqd851j': p('d/d2', 'Casio_clock_model_DQD-851J.jpg', 'ブルーノ・プラス', 'CC BY 4.0'),
  'd_clock_vitra_ceramic': p('8/84', 'Ceramic_Clock_Model_1_Vitra.jpg', 'Aidowl', 'CC BY-SA 4.0'),
  'd_lights_led_rope': p('4/47', 'LED_string_lights-shadow_play.jpg', 'Battuaruna', 'CC BY-SA 4.0'),
  'd_lights_hue_filament': p('3/32', 'Philips_hue_filament_light_globe.jpg', 'Pascal2187', 'CC BY-SA 4.0'),
  'd_lights_fairy_warm': p('8/8d', 'Fairy_lights_Kingsford_002.jpg', 'Sardaka', 'CC BY-SA 4.0'),
  'd_lights_enbrighten_lantern': p('0/0e', 'Enbrighten_LED_Camping_Lantern.jpg', 'TaurusEmerald', 'CC BY-SA 4.0'),
  'd_chair_adirondack_grey': p('7/71', 'Typical_Adirondack_chair_in_eastern_Ohio.jpg', 'Greg Hume', 'CC BY-SA 3.0'),
  'd_chair_adirondack_cedar': p('9/95', 'Modern_Adirondack_Chair.jpg', 'GoldPace', 'CC BY-SA 4.0'),
  'd_chair_hanging_stripe': p('c/ce', 'Hanging_chair.jpg', 'Carlos Galisteo', 'CC BY-SA 4.0'),
  'd_chair_cast_iron': p('b/b9', 'Cast_iron_garden_chair_at_Boreham%2C_Essex%2C_England.jpg', 'Acabashi', 'CC BY-SA 4.0'),
  // Added 2026-12-24 (catalog real-v6, app 3.9.0): 7 potted plants and 3 wall clocks, each photo checked by eye.
  'd_plant_peperomia_flamingo': p('b/b7', 'Peperomia_Caperata_Cultivar_Plant_Flamingo_Pot_Aug25_A7CR_07079.jpg', 'Timothy A. Gonsalves', 'CC BY-SA 4.0'),
  'd_plant_aloe_vera': p('0/07', 'Aloe_vera_plant_in_flower_pot.jpg', 'Praneethpjv', 'CC BY-SA 4.0'),
  'd_plant_sansevieria': p('b/bc', 'Sansevieria_in_pot.jpg', 'Mokkie', 'Public domain'),
  'd_plant_pothos_variegated': p('6/63', 'Variegated_Epipremnum_aureum_%28pothos%29_indoor_potted_plant.jpg', 'Gkm563', 'CC0'),
  'd_plant_spider_plant': p('9/99', 'Chlorophytum_comosum_in_a_pot.jpg', 'Nithyashree Balasupramaniyan', 'CC0'),
  'd_plant_fiddle_leaf': p('d/dc', 'Ficus_lyrata_indoor_house_second_floor_-_July_2026.jpg', 'Ranch9613', 'CC0'),
  'd_plant_peace_lily': p('1/16', 'Starr-080117-2216-Spathiphyllum_sp-flowering_habit-Home_Depot_Nursery_Kahului-Maui_%2824275815623%29.jpg', 'Forest and Kim Starr', 'CC BY 3.0'),
  'd_clock_junghans_maxbill': p('9/9c', 'Junghans-max-bill.jpg', 'Christos Vittoratos', 'CC BY-SA 3.0'),
  'd_clock_valmet_pendulum': p('e/e8', 'Valmet_wall_clock.jpg', 'Kompak', 'CC BY-SA 3.0'),
  'd_clock_cutlery': p('a/a2', 'Kitchen_clock.IMG_20200501_184244.jpg', 'Ave Maria Mõistlik', 'CC BY-SA 4.0'),
  // Added 2026-12-25 (catalog real-v7, app 3.10.0): 9 more decor items, each photo checked by eye.
  'd_lamp_artemide_tizio': p('3/32', 'Lampe_Tizio_von_Richard_Sapper.jpg', 'Richard Sapper', 'CC BY 3.0'),
  'd_chair_vitra_panton_chair': p('7/79', 'Panton_Chair_by_Verner_Panton.JPG', 'Tokumeigakarinoaoshima', 'CC0'),
  'd_chair_ikea_poa_ng': p('a/a2', 'PO%C3%84NG_in_%E2%80%9CKnisa_Beige%E2%80%9D_%2845144076894%29.jpg', 'Paulo O', 'CC BY 2.0'),
  'd_art_guitar': p('2/2d', 'Yamaha_F310.jpg', 'Glama1', 'CC BY-SA 4.0'),
  'd_art_nanoleaf_shapes_hexagons': p('f/fa', 'Nanoleaf_Shapes.jpg', 'Serenaswiki', 'CC BY-SA 4.0'),
  'd_art_nanoleaf_lines': p('5/55', 'Nanoleaf_Lines.jpg', 'Serenaswiki', 'CC BY-SA 4.0'),
  'd_clock_braun_bc02': p('8/8c', 'BC02_-_Braun_-_01.jpg', 'Quercus acuta', 'CC BY-SA 4.0'),
  'd_scent_yankee': p('8/83', '%E2%80%9C%E2%80%98Tis_the_Sea-Sun_in_Sydney%E2%80%9D_Yankee_Candle_scent.jpg', 'DannonCool', 'CC0'),
  'd_vase_iittala': p('3/32', 'Aalto-maljakko%2C_Iittala._Alvar_Aalto._1956_-_n.1970-luku.jpg', 'Unknown author', 'CC BY 4.0'),
  // added 2026-12-28 (catalog real-v10), each opened and checked by eye
  'd_lamp_kartell_bourgie': p('2/22', 'Bourgie_lamp%2C_by_Ferruccio_Laviani_for_Kartell%2C_2004%2C_polycarbonate%2C_sold_at_Kartell_Milano_on_Via_Carlo_Porta_in_Milan.jpg', 'Neoclassicism Enthusiast', 'CC0'),
  'd_lamp_kartell_take': p('f/f6', 'Kartell_Take_table_lamp_by_Ferruccio_Laviani%2C_red_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lights_hue_fugato': p('3/3b', 'Philips_hue_spot_fugato_plafond.jpg', 'smartlampen.nl', 'CC BY-SA 4.0'),
  'd_clock_braun_abw30': p('b/b7', 'Braun_ABW30_%28schwarz%29.jpg', 'Phrontis', 'CC BY-SA 3.0'),
  'd_clock_casio_iq44': p('b/bb', 'Casion_Clock.jpg', 'Slcreza', 'CC BY-SA 4.0'),
  'd_art_audio_technica_lp120': p('b/bb', 'Atlp120.jpg', 'Editidiot', 'CC BY-SA 4.0'),
  'd_art_yamaha_c30m': p('c/c0', 'Gitara_klasyczna_C30M_firmy_Yamaha.jpg', 'muzyczny.pl', 'CC BY-SA 4.0'),
  // added 2026-12-29 (catalog real-v11), each opened and checked by eye
  'd_lamp_artemide_tolomeo': p('2/25', 'Artemide_Tolomeo_table_lamp%2C_aluminium_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_oluce_dogale': p('d/d0', 'Oluce_Dogale_table_lamp_by_Bruno_Gecchelin_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_kaiser_idell_6740': p('8/8c', 'Kaiser_Idell_6740_clamp_lamp_by_Christian_Dell%2C_black_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_metalarte_zen': p('1/12', 'Metalarte_Zen_table_lamp_by_Sergi_and_Oscar_Devesa_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_lamp_sonneman_glass_disc': p('8/8c', 'Robert_Sonneman_table_lamp_with_glass_disc%2C_black_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_eames_dss': p('6/68', 'Eames_fiberglass_side_chairs_DSS_by_Herman_Miller_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_artemide_selene': p('1/1d', 'Selene_chair_by_Vico_Magistretti_for_Artemide%2C_white_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_vitra_visavis': p('5/54', 'Vitra_Visavis_chairs_by_Antonio_Citterio_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_origlia_aria': p('b/b2', 'Aria_chair_by_Origlia%2C_chrome_and_white_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_takeshi_nii_rocking': p('0/0c', 'Takeshi_Nii_folding_rocking_chair%2C_black_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_lubke_elios': p('2/28', 'Elios_folding_chairs_by_Fontoni_and_Geraci_for_L%C3%BCbke_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_chair_driade_king_costes': p('c/c4', 'King_Costes_armchair_by_Philippe_Starck_for_Aleph_Driade_%28Yaz_Vintage%29.jpg', 'Yaz Vintage (Yusuf Özcan)', 'CC BY 4.0'),
  'd_plant_phalaenopsis_hanging': p('3/39', 'Orchid%C3%A9e_Phalaenopsis_blanche_en_pot_suspendu_02.jpg', 'Tohinde', 'CC0'),
  'd_plant_echeveria_pulidonis': p('e/e0', 'Echeveria_pulidonis_on_a_pot.jpg', 'Kaartic', 'CC BY-SA 4.0'),
  'd_plant_echeveria_jewel_pot': p('6/6d', 'Flickr_-_brewbooks_-_Echeveria_pot_-_Heather_Lenkin_garden.jpg', 'brewbooks', 'CC BY-SA 2.0'),
  'd_plant_phalaenopsis_equestris': p('1/13', 'Phalaenopsis_equestris_in_pot.JPG', 'RobertoMM', 'Public domain'),
  'd_plant_pilea_nummulariifolia': p('f/f9', 'Pilea_nummulariifolia_in_flower_pot.jpg', 'Dmytro Fomenko', 'CC BY-SA 4.0'),
}
