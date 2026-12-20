// More real home products for Verdict Mall (app 3.1+), as compact rows so the catalogue can grow without typos.
// Row: category | brand | product | approx. THB | drawing | colour | one-line blurb | one short fact.
// Brands and product lines are real; prices are approximate play prices and not checked against shops; some
// products may since have been discontinued or renamed by their maker.
export const DECOR_COLORS: Record<string, string> = {
  black: '#3a3a44', white: '#e8eef5', grey: '#7d8794', blue: '#2c5aa0', navy: '#2c3e70', green: '#3f7a52', leaf: '#4f8a5a',
  mint: '#9cb39a', pink: '#e8a0b4', hot: '#e0337a', wood: '#8a5a2b', oak: '#c9a57c', orange: '#f08a24', yellow: '#ffc845',
  red: '#d9443c', cream: '#e8dcc4', sky: '#a9cfe8', purple: '#6a4c93', brass: '#c9a227', terracotta: '#c4683f',
}

export const MORE_DECOR_ROWS = `
lamp|IKEA|LAMPAN โคมไฟตั้งโต๊ะ|149|lamp|white|โคมไฟตั้งโต๊ะราคาเบา ทรงคลาสสิก|โป๊ะพลาสติก
lamp|IKEA|FADO โคมไฟตั้งโต๊ะทรงกลม|599|bulb|white|โคมแก้วทรงกลมแสงนวลทั้งห้อง|โป๊ะแก้ว
lamp|IKEA|NYMÅNE โคมไฟตั้งพื้น|1490|lamp|black|โคมตั้งพื้นแขนยาว ส่องอ่านหนังสือ|ปรับหัวได้
lamp|IKEA|SKURUP โคมไฟตั้งโต๊ะ|999|lamp|black|โคมโลหะดีไซน์เรียบ|หัวโคมหมุนได้
lamp|IKEA|FORSÅ โคมไฟทำงาน|799|lamp|black|โคมไฟทำงานแขนปรับได้|โลหะ
lamp|IKEA|TÄRNABY โคมไฟตั้งโต๊ะ|599|lamp|cream|โคมไฟฐานเซรามิกสไตล์คลาสสิก|โป๊ะผ้า
lamp|IKEA|JANSJÖ โคมไฟ LED คอยืด|399|lamp|white|โคมไฟ LED คอยืด เล็กกะทัดรัด|ประหยัดไฟ
lamp|IKEA|NÄVLINGE โคมไฟหนีบ LED|299|lamp|white|โคมไฟหนีบหัวเตียงหรือโต๊ะ|หนีบได้
lamp|IKEA|BLÅSVERK โคมไฟตั้งโต๊ะ|899|bulb|white|โคมไฟทรงกลมสีขาวนวล|ดีไซน์มินิมอล
lamp|IKEA|ÅRSTID โคมไฟตั้งพื้น|1290|lamp|white|โคมตั้งพื้นโป๊ะผ้าทรงสูง|ฐานนิกเกิล
lamp|IKEA|HOLMÖ โคมไฟตั้งพื้นกระดาษ|399|lamp|white|โคมกระดาษทรงสูง แสงกระจายนุ่ม|โป๊ะกระดาษข้าว
lamp|IKEA|REGOLIT โป๊ะโคมกระดาษ|149|bulb|white|โป๊ะกระดาษทรงกลมสไตล์ญี่ปุ่น|แขวนเพดาน
lamp|IKEA|PILSKOTT โคมไฟตั้งพื้น LED|1990|lamp|black|โคมตั้งพื้นอัจฉริยะ ปรับแสงได้|ต่อแอปได้
lamp|IKEA|VARMBLIXT โคมไฟตั้งโต๊ะ LED|1290|bulb|orange|โคมแก้วทรงโดนัทสีส้มอุ่น|งานดีไซน์
lamp|IKEA|LAUTERS โคมไฟตั้งพื้น|2490|lamp|oak|โคมตั้งพื้นขาไม้แอช โป๊ะผ้าขาว|ไม้จริง
lamp|IKEA|KLABB โคมไฟตั้งโต๊ะ|599|lamp|white|โคมไฟขาไม้ทรงคลาสสิก|ไม้แอช
lamp|IKEA|SINNERLIG โคมไฟแขวนไม้ไผ่|1990|lamp|oak|โคมไม้ไผ่สาน ให้แสงลายสวย|ไม้ไผ่
lamp|Philips Hue|Iris|3790|bulb|white|โคมทรงจานส่องผนังเปลี่ยนสีได้|สั่งผ่านแอป
lamp|Philips Hue|Bloom|2490|bulb|white|โคมเล็กส่องผนังสร้างบรรยากาศ|เปลี่ยนสีได้
lamp|Philips Hue|Signe โคมตั้งพื้น|8990|lamp|black|โคมเสาส่องผนังเป็นเฉดสี|ไฟไล่เฉด
lamp|Philips Hue|Play Light Bar|3290|bulb|black|แท่งไฟวางหลังทีวีหรือจอคอม|ซิงก์กับจอได้
lamp|Xiaomi|Mi LED Desk Lamp 1S|1190|lamp|white|โคมไฟโต๊ะอัจฉริยะ ปรับสีแสงได้|สั่งผ่านแอป
lamp|Yeelight|LED Desk Lamp Pro|2990|lamp|black|โคมไฟโต๊ะทำงานอัจฉริยะ|ปรับแสงได้
lamp|BenQ|ScreenBar|3290|lamp|black|ไฟแขวนบนจอคอม ไม่แยงตา|แสงเฉพาะโต๊ะ
lamp|BenQ|ScreenBar Halo|5490|lamp|black|ไฟแขวนจอรุ่นท็อป มีรีโมตไร้สาย|ไฟส่องหลังจอด้วย
lamp|BenQ|e-Reading LED Desk Lamp|8990|lamp|silver|โคมไฟอ่านหนังสือแขนยาวพิเศษ|แสงถนอมสายตา
lamp|Govee|Floor Lamp Basic|1990|bulb|black|โคมเสาไฟ RGB มุมห้อง|เปลี่ยนสีตามเพลง
lamp|Govee|Lyra RGBIC Floor Lamp|4990|bulb|black|โคมเสาทรงสามเหลี่ยม ไฟหลายสี|สั่งผ่านแอป
lamp|Louis Poulsen|Panthella Mini|17900|lamp|white|โคมตั้งโต๊ะดีไซน์คลาสสิกจากเดนมาร์ก|งานดีไซเนอร์
lamp|Artemide|Tizio|19900|lamp|black|โคมไฟทำงานดีไซน์ในตำนานจากอิตาลี|แขนสมดุล
plant|IKEA|SANSEVIERIA TRIFASCIATA ลิ้นมังกร|299|plant|green|ไม้ฟอกอากาศ ทนแล้งมาก|กระถาง 12 ซม.
plant|IKEA|ZAMIOCULCAS กวักมรกต|399|plant|green|ใบเงาเขียวเข้ม ทนแสงน้อย|กระถาง 12 ซม.
plant|IKEA|MONSTERA DELICIOSA|599|plant|green|ใบแฉกใหญ่ เขตร้อนจริงจัง|กระถาง 15 ซม.
plant|IKEA|FICUS LYRATA ไทรใบสัก|999|plant|green|ไม้ใบใหญ่ต้นสูง ห้องดูหรู|กระถาง 21 ซม.
plant|IKEA|CHAMAEDOREA ELEGANS ปาล์มเลขา|349|plant|leaf|ปาล์มต้นเล็ก ใบโปร่งเบา|กระถาง 12 ซม.
plant|IKEA|EPIPREMNUM พลูด่าง|199|plant|leaf|ไม้เลื้อยดูแลง่าย|กระถาง 12 ซม.
plant|IKEA|CALATHEA คล้าแววมยุรา|299|plant|green|ลายใบสวย หุบใบตอนกลางคืน|กระถาง 12 ซม.
plant|IKEA|SPATHIPHYLLUM เดหลี|249|plant|green|ดอกขาวสวย ฟอกอากาศ|กระถาง 12 ซม.
plant|IKEA|ALOCASIA บอนหูช้าง|399|plant|green|ใบใหญ่รูปหัวใจ|กระถาง 15 ซม.
plant|IKEA|HOWEA FORSTERIANA ปาล์มเคนเทีย|1290|plant|leaf|ปาล์มในร่มต้นสูง|กระถาง 21 ซม.
plant|IKEA|PILEA PEPEROMIOIDES ใบเงิน|199|plant|leaf|ใบกลมน่ารักเหมือนเหรียญ|กระถาง 12 ซม.
plant|IKEA|STRELITZIA ปักษาสวรรค์|999|plant|green|ใบยาวทรงสวย ดูเขตร้อน|กระถาง 21 ซม.
plant|IKEA|DRACAENA MARGINATA มังกรหลากสี|599|plant|leaf|ลำต้นเรียวใบแหลม|กระถาง 17 ซม.
plant|IKEA|PHALAENOPSIS กล้วยไม้|499|plant|pink|กล้วยไม้ดอกยาว บานนาน|กระถาง 12 ซม.
plant|IKEA|BEAUCARNEA RECURVATA ม้ากระทืบโรง|499|plant|leaf|ลำต้นอ้วน ใบยาวพลิ้ว|ทนแล้ง
plant|IKEA|FEJKA ต้นมะกอกประดิษฐ์|1290|plant|mint|ต้นมะกอกปลอมเหมือนจริง|ไม่ต้องดูแล
plant|IKEA|FEJKA ไม้แขวนประดิษฐ์|299|plant|leaf|ไม้เลื้อยปลอมแขวนผนัง|ไม่ต้องรดน้ำ
plant|IKEA|SKURAR กระถางแขวน|249|plant|white|กระถางแขวนโลหะใส่ต้นไม้เลื้อย|แขวนได้
plant|IKEA|NYPON กระถางต้นไม้|99|plant|white|กระถางเรียบใส่ต้นไม้ได้ทุกแบบ|ทนทาน
plant|HomePro|ต้นยางอินเดีย กระถาง 8 นิ้ว|590|plant|green|ใบมันวาว ต้นแข็งแรง|ชอบแสงรำไร
plant|HomePro|ต้นวาสนาอธิษฐาน|490|plant|leaf|ไม้มงคล ปลูกง่าย|ทนร่ม
plant|HomePro|ต้นเฟิร์นบอสตัน กระถางแขวน|390|plant|leaf|เฟิร์นใบฟู แขวนระเบียง|ชอบความชื้น
plant|HomePro|ต้นมะนาวในกระถาง|690|plant|leaf|ปลูกกินผลได้จริง|ชอบแดด
plant|HomePro|ต้นโกสน|290|plant|orange|ใบหลากสีสดใส|ชอบแดด
plant|Index Living Mall|ต้นไม้ประดิษฐ์ในกระถางหวาย|990|plant|mint|ต้นไม้ปลอมในกระถางหวายสาน|ไม่ต้องดูแล
plant|Index Living Mall|ชุดไม้อวบน้ำ 3 กระถาง|390|plant|mint|ไม้อวบน้ำกระถางเซรามิก 3 ใบ|วางขอบหน้าต่าง
plant|Index Living Mall|ต้นยูคาลิปตัสประดิษฐ์|790|plant|mint|กิ่งยูคาลิปตัสปลอมโทนเขียวเทา|ไม่ต้องดูแล
plant|Muji|ไม้ใบในกระถางเซรามิก|590|plant|leaf|ต้นไม้เล็กในกระถางเรียบ|สไตล์ญี่ปุ่น
plant|Lechuza|CUBE Color 16 กระถางรดน้ำอัตโนมัติ|990|plant|white|กระถางเก็บน้ำในตัว รดน้ำน้อยลง|มีถังน้ำในตัว
vase|IKEA|TIDVATTEN แจกันแก้ว|299|vase|sky|แจกันแก้วทรงสูงสีฟ้าอ่อน|แก้ว
vase|IKEA|KLIMP แจกัน|249|vase|white|แจกันเซรามิกทรงโค้งมน|เซรามิก
vase|IKEA|LIVSVERK แจกัน|299|vase|sky|แจกันแก้วใสทรงกระบอก|แก้วใส
vase|IKEA|CYLINDER ชุดแจกัน 3 ใบ|399|vase|sky|แจกันแก้วทรงกระบอก 3 ขนาด|แก้วใส
vase|Iittala|Aalto Vase 120 มม.|3290|vase|sky|แจกันแก้วทรงคลื่นขนาดเล็ก|แก้วเป่ามือ
vase|Iittala|Aalto Vase 251 มม.|9900|vase|sky|แจกันทรงคลื่นขนาดใหญ่|แก้วเป่ามือ
vase|Iittala|Kartio Vase|2590|vase|green|แจกันแก้วสีทรงเรียบเท่|แก้วสี
vase|Kähler|Omaggio Vase|2990|vase|brass|แจกันเซรามิกลายเส้นขอบทอง|เซรามิกเพนต์มือ
vase|Kähler|Hammershøi Vase เล็ก|1590|vase|white|แจกันลายร่องคลื่นขนาดเล็ก|เซรามิก
vase|HAY|Barro Vase|2990|vase|terracotta|แจกันดินเผาทรงสูงโมเดิร์น|ดินเผา
vase|Ferm Living|Vulca Vase|3490|vase|grey|แจกันเซรามิกผิวขรุขระแบบหินภูเขาไฟ|เคลือบพิเศษ
vase|Louise Roe|Balloon Vase|3990|vase|sky|แจกันแก้วทรงลูกโป่ง|แก้วเป่ามือ
vase|Muuto|Ridge Vase|3290|vase|white|แจกันพอร์ซเลนลายร่อง|พอร์ซเลน
vase|Bloomingville|แจกันหินขัด|1290|vase|cream|แจกันหินขัดทรงขวด|หินขัด
vase|Mengrai Kilns|แจกันศิลาดล|1490|vase|mint|แจกันเซรามิกเคลือบศิลาดลงานเชียงใหม่|งานไทย
vase|Index Living Mall|แจกันแก้วสีเทาควันบุหรี่|390|vase|grey|แจกันแก้วโทนเทาสไตล์โมเดิร์น|แก้ว
vase|Index Living Mall|แจกันเซรามิกทรงหน้าคน|590|vase|cream|แจกันทรงใบหน้า งานศิลปะ|เซรามิก
vase|Index Living Mall|แจกันไม้ทรงสูง|690|vase|wood|แจกันไม้ใส่ดอกไม้แห้ง|ไม้
vase|HomePro|แจกันแก้วทรงกลมพร้อมดอกไม้ปลอม|590|vase|pink|มาพร้อมดอกไม้ปลอม จัดเสร็จ|ไม่ต้องดูแล
vase|HomePro|แจกันเซรามิกทรงขวดคู่|490|vase|white|แจกันขวด 2 ใบ ขนาดต่างกัน|เซรามิก
vase|Muji|แจกันแก้วใส|390|vase|sky|แจกันแก้วใสเรียบง่าย|แก้วรีไซเคิล
vase|Muji|แจกันไม้ไผ่|490|vase|oak|แจกันไม้ไผ่ใส่ดอกไม้แห้ง|ไม้ไผ่
vase|Kartell|Jellies Family แจกัน|2990|vase|pink|แจกันพลาสติกใสสีสดจากอิตาลี|ไม่แตก
art|IKEA|BJÖRKSTA ภาพพร้อมกรอบ|990|frame|green|ภาพพิมพ์ใหญ่พร้อมกรอบ|ขนาด 118×78 ซม.
art|IKEA|KNOPPÄNG กรอบรูป|199|frame|white|กรอบรูปเรียบ ใส่รูปเองได้|หลายขนาด
art|IKEA|RÖDALM กรอบรูป|299|frame|oak|กรอบรูปไม้สีอ่อน|กรอบไม้
art|IKEA|LOMVIKEN กรอบรูป|249|frame|brass|กรอบรูปโลหะสีทอง|ดีไซน์บาง
art|IKEA|SANNAHED กรอบรูป|399|frame|white|กรอบรูปพร้อมกระดาษรองขอบ|ขาวเรียบ
art|IKEA|SKÅDIS แผงแขวนของ|399|shelf|white|แผงรูแขวนของบนผนัง|จัดของบนผนัง
art|IKEA|LACK ชั้นลอยติดผนัง|299|shelf|white|ชั้นลอยเรียบ ไม่เห็นขายึด|ติดผนัง
art|IKEA|STOCKHOLM กระจก|2990|window|brass|กระจกกลมกรอบทองเหลือง|เส้นผ่าน 60 ซม.
art|IKEA|NISSEDAL กระจก|899|window|black|กระจกสี่เหลี่ยมกรอบดำ|แขวนได้
art|Nanoleaf|Shapes Hexagons|7990|bulb|purple|แผงไฟหกเหลี่ยมติดผนัง เปลี่ยนสีตามเพลง|สั่งผ่านแอป
art|Nanoleaf|Lines|8990|bulb|hot|แท่งไฟติดผนังจัดเป็นรูปทรง|ไฟ RGB
art|Govee|Glide Hexa Light Panels|4990|bulb|blue|แผงไฟหกเหลี่ยมเปลี่ยนสีได้|สั่งผ่านแอป
art|Yamaha|C40 กีตาร์คลาสสิก พร้อมขาแขวน|3290|guitar|oak|กีตาร์คลาสสิกแขวนผนัง เล่นได้จริง|สายไนลอน
art|Fender|CD-60S กีตาร์โปร่ง พร้อมขาแขวน|7490|guitar|wood|กีตาร์โปร่งแขวนโชว์|เล่นได้จริง
art|Kala|อูคูเลเล่ Soprano พร้อมขาแขวน|1990|guitar|oak|อูคูเลเล่ตัวเล็กแขวนผนัง|เล่นได้จริง
art|Audio-Technica|AT-LP60X เครื่องเล่นแผ่นเสียง|5990|shelf|black|เครื่องเล่นแผ่นเสียงตั้งชั้น|อัตโนมัติ
art|Polaroid|ชุดรูป Instant แขวนผนัง|890|frame|white|ราวแขวนรูปโพลารอยด์พร้อมหนีบ|ตกแต่งเอง
art|Desenio|โปสเตอร์ศิลปะพร้อมกรอบ|1590|frame|pink|โปสเตอร์ลายศิลปะพร้อมกรอบ|ขนาด 50×70 ซม.
art|Index Living Mall|ภาพแคนวาสลายใบไม้|990|frame|green|ภาพพิมพ์ลายใบไม้เขตร้อน|พร้อมแขวน
art|Index Living Mall|นาฬิกาแดดตกแต่งผนัง|1290|window|brass|กระจกทรงดวงอาทิตย์ตกแต่งผนัง|โลหะสีทอง
art|HomePro|ชั้นวางลอยไม้สัก|590|shelf|wood|ชั้นไม้สักติดผนัง|ไม้จริง
art|HomePro|ภาพติดผนังโลหะลายใบไม้|1490|frame|brass|ภาพโลหะฉลุลายใบไม้|โลหะ
art|Muji|ชั้นติดผนังไม้|990|shelf|oak|ชั้นไม้ติดผนังแบบเรียบ|ไม้โอ๊ก
art|LEGO|Ideas The Starry Night|5990|frame|navy|ภาพต่อเลโก้แขวนผนัง|ต่อเองได้
art|LEGO|Art Hokusai The Great Wave|3990|frame|blue|ภาพคลื่นญี่ปุ่นจากตัวต่อ|ต่อเองได้
scent|IKEA|SINNLIG เทียนหอม|99|candle|pink|เทียนหอมในแก้วราคาเบา|หลายกลิ่น
scent|IKEA|DOFTSTUND ก้านไม้หอม|299|vase|white|ก้านไม้หอมปรับอากาศ|ไม่ใช้ไฟ
scent|IKEA|ADLAD เทียนหอม|149|candle|grey|เทียนหอมในโถเซรามิก|จุดได้นาน
scent|Karmakamet|Diffuser กลิ่น Bergamot|1290|vase|cream|ก้านไม้หอมกลิ่นเบอร์กาม็อต|ไม่ใช้ไฟ
scent|Karmakamet|ถุงหอม Scented Sachet|290|vase|cream|ถุงหอมแขวนตู้หรือวางมุมห้อง|หอมนาน
scent|Karmakamet|Room Spray|690|diffuser|cream|สเปรย์หอมปรับอากาศในห้อง|ฉีดได้ทันที
scent|HARNN|Room Spray|790|diffuser|wood|สเปรย์หอมกลิ่นสมุนไพรไทย|ธรรมชาติ
scent|Thann|Aromatic Wood Diffuser|1690|vase|wood|ก้านไม้หอมกลิ่นไม้หอมไทย|ไม่ใช้ไฟ
scent|Panpuri|Room Diffuser|1990|vase|cream|ก้านไม้หอมกลิ่นสปาไทย|ขวดแก้วสวย
scent|Diptyque|Baies Candle|3500|candle|red|เทียนหอมกลิ่นเบอร์รี่และกุหลาบ|เทียนดังจากปารีส
scent|Diptyque|Figuier Candle|3500|candle|green|เทียนหอมกลิ่นใบมะเดื่อ|จากปารีส
scent|Le Labo|Santal 26 Candle|3900|candle|cream|เทียนหอมกลิ่นไม้จันทน์|ขวดแก้วเรียบ
scent|Jo Malone London|Lime Basil & Mandarin Candle|3400|candle|cream|เทียนหอมกลิ่นมะนาวโหระพา|จุดได้ราว 45 ชม.
scent|Jo Malone London|Diffuser|3800|vase|cream|ก้านไม้หอมกลิ่นหรู|ไม่ใช้ไฟ
scent|Yankee Candle|Small Jar|590|candle|pink|เทียนหอมโถเล็ก หลายกลิ่น|จุดได้นาน
scent|Yankee Candle|Wax Melt|190|candle|purple|ก้อนเทียนหอมใช้กับเตาอุ่น|ไม่ต้องจุดไส้
scent|Bath & Body Works|Wallflowers ปลั๊กหอม|590|diffuser|white|เสียบปลั๊กแล้วหอมทั้งห้อง|เปลี่ยนรีฟิลได้
scent|Bath & Body Works|Room Spray|490|diffuser|pink|สเปรย์หอมปรับอากาศ|หลายกลิ่น
scent|Muji|เครื่องพ่นอโรมาขนาดเล็ก|1290|diffuser|white|เครื่องพ่นไอน้ำหอมตัวเล็ก|ใช้ USB
scent|Muji|ก้านไม้หอม|690|vase|white|ก้านไม้หอมขวดเรียบ|ไม่ใช้ไฟ
scent|Xiaomi|Mijia Aromatherapy Diffuser|790|diffuser|white|เครื่องพ่นอโรมาเรียบง่าย|ตั้งเวลาได้
scent|Glade|Automatic Spray|390|diffuser|grey|เครื่องพ่นหอมอัตโนมัติ|ตั้งเวลาได้
scent|Bloomingville|เตาอุ่นน้ำมันหอมเซรามิก|590|candle|cream|เตาเซรามิกจุดเทียนอุ่นน้ำมันหอม|งานเซรามิก
scent|Index Living Mall|เทียนหอมทรงก้อนเมฆ|290|candle|white|เทียนหอมรูปทรงน่ารัก|ตกแต่งได้
clock|IKEA|PLUTTIS นาฬิกาปลุก|149|clock|white|นาฬิกาปลุกตัวเล็กเรียบง่าย|ใส่ถ่าน
clock|IKEA|KLOCKIS นาฬิกาจับเวลาปลุก|199|clock|yellow|นาฬิกา 4 โหมด พลิกเปลี่ยนฟังก์ชัน|ปลุก จับเวลา วัดอุณหภูมิ
clock|Karlsson|Little Big Time|1890|clock|black|นาฬิกาแขวนดีไซน์ดัตช์|เข็มเดินเงียบ
clock|Karlsson|Mini Flip นาฬิกาพลิก|1490|clock|white|นาฬิกาตัวเลขพลิกแบบย้อนยุค|เรโทร
clock|Lemnos|Riki Clock|2690|clock|white|นาฬิกาแขวนดีไซน์ญี่ปุ่น|เรียบง่าย
clock|Muji|นาฬิกาปลุกตั้งโต๊ะ|890|clock|white|นาฬิกาปลุกทรงเรียบ|เสียงปลุกนุ่ม
clock|Muji|นาฬิกาแขวนผนังอะลูมิเนียม|1590|clock|silver|นาฬิกาแขวนหน้าปัดเรียบ|อะลูมิเนียม
clock|Casio|DQ-541 นาฬิกาปลุกดิจิทัล|490|clock|black|นาฬิกาปลุกจอดิจิทัลมีไฟ|เล็กพกง่าย
clock|Seiko|นาฬิกาแขวนลูกตุ้ม|3990|clock|wood|นาฬิกาแขวนมีลูกตุ้มแกว่ง|คลาสสิก
clock|Philips|Wake-up Light HF3520|4990|bulb|white|ไฟปลุกเลียนแบบแสงอาทิตย์รุ่นใหญ่|มีเสียงธรรมชาติ
clock|Xiaomi|Mi Smart Clock|1490|clock|white|นาฬิกาจออัจฉริยะ สั่งงานด้วยเสียง|มีหน้าจอ
clock|Amazon|Echo Dot with Clock|2490|clock|navy|ลำโพงอัจฉริยะมีหน้าปัดนาฬิกา|สั่งงานด้วยเสียง
clock|Lexon|Mina นาฬิกาปลุก|1290|clock|hot|นาฬิกาปลุกทรงกลมพกง่าย|ไฟกลางคืน
clock|Lexon|Ray นาฬิกาปลุก|1590|clock|green|นาฬิกาปลุกทรงเรียบหน้าจอ LCD|ดีไซน์ฝรั่งเศส
clock|Braun|BC02 นาฬิกาปลุก|1290|clock|black|นาฬิกาปลุกดีไซน์เยอรมันคลาสสิก|เข็มเดินเงียบ
clock|Braun|BC17 นาฬิกาแขวนผนัง|2490|clock|white|นาฬิกาแขวนดีไซน์ Braun|หน้าปัดอ่านง่าย
clock|Index Living Mall|นาฬิกาแขวนผนังสไตล์โมเดิร์น|590|clock|black|นาฬิกาแขวนตัวเลขใหญ่|ทรงกลม
clock|HomePro|นาฬิกาแขวนกรอบโลหะทอง|790|clock|brass|นาฬิกาแขวนกรอบโลหะสีทอง|หรูหรา
rug|IKEA|VINDUM พรมขนยาว ขนาดใหญ่|4990|rug|white|พรมขนยาวผืนใหญ่ นั่งพื้นสบาย|ขนาด 200×270 ซม.
rug|IKEA|STOENSE พรมขนสั้น|2490|rug|cream|พรมขนสั้นลายนูน|ขนาด 170×240 ซม.
rug|IKEA|ÅDUM พรมขนยาว|2990|rug|grey|พรมขนยาวนุ่ม|ขนาด 133×195 ซม.
rug|IKEA|TIPHEDE พรมลายทาง|399|rug|terracotta|พรมทอเรียบลายทาง ซักได้|ขนาด 120×180 ซม.
rug|IKEA|LOHALS พรมปอกระเจา ผืนใหญ่|3490|rug|oak|พรมเส้นใยธรรมชาติผืนใหญ่|ขนาด 200×300 ซม.
rug|IKEA|HAMPEN พรมขนยาวสีสด|1490|rug|hot|พรมขนยาวสีจัดจ้าน|ขนาด 133×195 ซม.
rug|IKEA|BLÅVINGAD พรมเด็กลายปลาวาฬ|899|rug|sky|พรมเด็กลายสัตว์ทะเล|ขนาด 133 ซม.
rug|Ruggable|Washable Rug|7990|rug|terracotta|พรมซักเครื่องได้ ถอดชั้นบนออกซัก|ซักได้
rug|Muji|พรมฝ้ายอินเดีย|2990|rug|cream|พรมฝ้ายทอมือโทนธรรมชาติ|ฝ้ายแท้
rug|Muji|พรมปอ|1990|rug|oak|พรมปอเส้นใยธรรมชาติ|ระบายอากาศดี
rug|Index Living Mall|พรมขนนุ่มลายหินอ่อน|1890|rug|grey|พรมลายหินอ่อนโทนเทา|ขนาด 160×230 ซม.
rug|Index Living Mall|พรมเช็ดเท้ายางกันลื่น|190|rug|black|พรมเช็ดเท้าหน้าประตู|กันลื่น
rug|Index Living Mall|พรมวินเทจเปอร์เซีย|2990|rug|red|พรมลายเปอร์เซียวินเทจ|ขนาด 160×230 ซม.
rug|HomePro|พรมขนสั้นลายเรขาคณิต|1290|rug|yellow|พรมลายเรขาคณิตสีสด|ขนาด 140×200 ซม.
rug|HomePro|พรมหญ้าเทียมผืนเล็ก|590|rug|leaf|พรมหญ้าเทียมวางระเบียง|กันน้ำ
rug|HomePro|พรมไมโครไฟเบอร์กันลื่น|490|rug|mint|พรมนุ่มหน้าเตียงซับน้ำดี|กันลื่น
rug|Koncept|พรมทอมือขนสัตว์|8990|rug|cream|พรมขนแกะทอมือ|งานพรีเมียม
rug|SB Design Square|พรมลายมินิมอล|3990|rug|grey|พรมโทนเรียบเข้ากับทุกห้อง|ขนาด 160×230 ซม.
rug|Decathlon|Quechua เสื่อปิกนิก|590|rug|green|เสื่อปิกนิกพับเก็บง่าย|กันน้ำด้านล่าง
rug|Decathlon|Quechua เสื่อแคมป์ปิ้ง|990|rug|blue|เสื่อผืนใหญ่ใช้นอกบ้าน|ซักได้
rug|Ferm Living|Mara Knotted Rug|14900|rug|cream|พรมผูกปมทอมือดีไซน์เดนมาร์ก|ใยธรรมชาติ
lights|IKEA|STRÅLA ไฟประดับ|399|bulb|yellow|ไฟประดับเส้นแสงอุ่น|ใช้ถ่าน
lights|IKEA|SOLVINDEN โคมโซลาร์ทรงกลม|499|lantern|white|โคมไฟโซลาร์วางพื้นหรือแขวน|ชาร์จด้วยแดด
lights|IKEA|SOLVINDEN ไฟประดับโซลาร์ 12 ดวง|399|lantern|yellow|ไฟประดับลูกกลมแสงอุ่น|ไม่ต้องเดินสาย
lights|Philips Hue|Lightstrip Plus|2990|bulb|purple|ไฟเส้นอัจฉริยะเปลี่ยนสีได้ 2 ม.|สั่งผ่านแอป
lights|Philips Hue|Festavia String Lights|5990|bulb|yellow|ไฟสายอัจฉริยะเอฟเฟกต์ระยิบระยับ|สั่งผ่านแอป
lights|Philips Hue|Calla Pathway Light|4590|lantern|black|ไฟส่องทางเดินในสวน|กันน้ำ IP65
lights|Philips Hue|Impress Wall Light|7990|lantern|black|โคมผนังนอกบ้านเปลี่ยนสีได้|กันน้ำ
lights|Govee|Permanent Outdoor Lights|8990|bulb|hot|ไฟติดชายคาเปลี่ยนสีได้|ติดตั้งถาวร
lights|Govee|Neon Rope Light 2|2990|bulb|blue|ไฟเส้นนีออนดัดเป็นรูปทรง|สั่งผ่านแอป
lights|Govee|Outdoor Pathway Lights|2490|lantern|black|ไฟปักทางเดินเปลี่ยนสีได้|กันน้ำ
lights|Govee|Curtain Lights|2290|bulb|yellow|ไฟม่านแสดงภาพเคลื่อนไหวได้|สั่งผ่านแอป
lights|Xiaomi|Mi LED Smart Bulb|390|bulb|white|หลอดไฟอัจฉริยะเปลี่ยนสีได้|สั่งผ่านแอป
lights|Yeelight|Lightstrip Pro|1990|bulb|purple|ไฟเส้นอัจฉริยะ หลายสีในเส้นเดียว|ซิงก์กับเพลง
lights|Nanoleaf|Essentials Lightstrip|1990|bulb|hot|ไฟเส้นอัจฉริยะเปลี่ยนสีได้|สั่งผ่านแอป
lights|Twinkly|Strings 100 LED|2990|bulb|green|ไฟสายตั้งลายผ่านแอปได้|กันน้ำ
lights|Twinkly|Festoon 20 หลอด|3990|bulb|yellow|ไฟหลอดกลมแบบงานเทศกาล|กันน้ำ
lights|BioLite|AlpenGlow 500 ตะเกียง|2690|lantern|green|ตะเกียงแคมป์เปลี่ยนสีได้|ชาร์จได้
lights|Coleman|ตะเกียง LED|1290|lantern|green|ตะเกียงแคมป์ปิ้งแสงสว่าง|ใช้ถ่าน
lights|Decathlon|Forclaz ตะเกียงแขวน|490|lantern|grey|ตะเกียงแคมป์ขนาดเล็กแขวนได้|ชาร์จ USB
lights|Goal Zero|Lighthouse Micro Flash|1290|lantern|black|ตะเกียงพกพาตัวจิ๋ว|ชาร์จ USB
lights|HomePro|ไฟปิงปองโซลาร์ 20 ดวง|390|bulb|yellow|ไฟลูกปิงปองแขวนสวน|ชาร์จด้วยแดด
lights|HomePro|สปอตไลต์โซลาร์|690|lantern|black|ไฟส่องต้นไม้พลังแดด|มีเซ็นเซอร์
lights|Index Living Mall|ไฟประดับทรงดาว|390|bulb|yellow|ไฟประดับรูปดาวแสงอุ่น|ใช้ถ่าน
chair|IKEA|ÄPPLARÖ เก้าอี้พับ|1490|chair|wood|เก้าอี้ไม้พับเก็บได้|ใช้นอกบ้าน
chair|IKEA|TORPARÖ เก้าอี้สนาม|799|chair|white|เก้าอี้วางซ้อนได้ ใช้นอกบ้าน|อะลูมิเนียม
chair|IKEA|NÄMMARÖ เก้าอี้สนาม|1990|chair|oak|เก้าอี้ไม้สนสีอ่อน|ไม้จริง
chair|IKEA|TÄRNÖ เก้าอี้พับ|399|chair|black|เก้าอี้พับเล็กราคาเบา|พับเก็บง่าย
chair|IKEA|POÄNG เก้าอี้นวม|3990|chair|oak|เก้าอี้โยกเบาๆ ในตำนานของ IKEA|เบาะนุ่ม
chair|Helinox|Sunset Chair|5490|chair|black|เก้าอี้พับพนักพิงสูง|น้ำหนักเบา
chair|Helinox|Chair Zero|4990|chair|blue|เก้าอี้พับเบาพิเศษ|เบามาก
chair|Snow Peak|Low Chair|4990|chair|oak|เก้าอี้แคมป์ไม้ทรงเตี้ย|งานญี่ปุ่น
chair|Decathlon|Quechua MH500 เก้าอี้พับ|990|chair|green|เก้าอี้แคมป์ขนาดกะทัดรัด|พับเล็ก
chair|Decathlon|Quechua เก้าอี้พับมีที่วางแก้ว|590|chair|blue|เก้าอี้พับราคาประหยัด|มีที่วางแก้ว
chair|Fatboy|Original Bean Bag|9990|chair|grey|บีนแบ็กใบใหญ่ดีไซน์ดัตช์|นั่งสบาย
chair|Fatboy|Lamzac Air Lounger|3290|chair|orange|โซฟาลมเป่าด้วยการโบกอากาศ|ไม่ต้องใช้ปั๊ม
chair|Index Living Mall|เก้าอี้หวายเทียมนอกบ้าน|2490|chair|oak|เก้าอี้หวายสังเคราะห์ทนแดด|ทนฝน
chair|Index Living Mall|ชุดโต๊ะเก้าอี้ระเบียง 3 ชิ้น|4990|chair|black|โต๊ะกลมกับเก้าอี้ 2 ตัว|เหล็กพ่นสี
chair|Index Living Mall|เก้าอี้ผ้าใบพับได้|990|chair|navy|เก้าอี้ผ้าใบสไตล์ชายหาด|พับเก็บได้
chair|HomePro|เปลญวนผ้าใบ|590|chair|orange|เปลผ้าใบผูกต้นไม้|รับได้ 100 กก.
chair|HomePro|เก้าอี้พลาสติกสนาม|290|chair|white|เก้าอี้พลาสติกวางซ้อนได้|ทนทาน
chair|HomePro|ชิงช้าสวน 2 ที่นั่ง|7990|chair|green|ชิงช้าสวนมีหลังคากันแดด|นั่งได้ 2 คน
chair|SB Design Square|เก้าอี้เอาท์ดอร์อะลูมิเนียม|3490|chair|grey|เก้าอี้อะลูมิเนียมดีไซน์เรียบ|ไม่เป็นสนิม
chair|Kartell|Masters Chair|9900|chair|white|เก้าอี้พลาสติกดีไซน์ไอคอนิก|ใช้นอกบ้านได้
chair|Vitra|Panton Chair|14900|chair|red|เก้าอี้ทรงตัว S ดีไซน์คลาสสิก|พลาสติกชิ้นเดียว
`
