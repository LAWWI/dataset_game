// More real speakers (app 3.1+), kept as compact rows so the catalogue can grow without typos in the code.
// Each row: brand | model | kind | approx. THB | style | sound | main feature | size | colour | colour (Thai) | drawing | one-line blurb.
// Brands and model names are real products. Prices are approximate play prices, not checked against shops, and the
// spec rows are generic (kind, main feature, size) rather than detailed maker specs.
const C = { black: '#3a3a44', white: '#e8eef5', grey: '#7d8794', blue: '#2c5aa0', navy: '#2c3e70', green: '#2fbf9b', pink: '#e0337a', wood: '#8a5a2b', orange: '#ff6b4a', gold: '#d8b98f', cream: '#e8dcc4', deep: '#1b1530', silver: '#b9bfc6' } as const

export const MORE_SPEAKER_ROWS = `
JBL|Charge 4|portable|4990|rugged|bass|battery|medium|black|ดำ|tube|ลำโพงพกพาแบตอึด ชาร์จมือถือได้
JBL|Xtreme 3|portable|9990|rugged|bass|battery|large|black|ดำ|tube|ลำโพงสะพายตัวใหญ่ เบสแรง
JBL|Boombox 3|portable|19990|rugged|bass|battery|large|black|ดำ|box|ลำโพงพกพาตัวยักษ์ มีหูหิ้ว เสียงดังมาก
JBL|PartyBox 310|portable|19990|rgb|bass|battery|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้ตัวใหญ่ มีล้อลาก ไฟวิบวับ
Sony|SRS-XE300|portable|5990|rugged|surround|waterproof|medium|black|ดำ|tube|ลำโพงพกพาเสียงกว้าง แบตอึด
Sony|SRS-XG300|portable|9990|rgb|bass|battery|large|black|ดำ ไฟ|box|ลำโพงปาร์ตี้หูหิ้วพับได้ มีไฟ
Sony|ULT Field 7|portable|17990|rgb|bass|battery|large|black|ดำ ไฟ|box|ลำโพงปาร์ตี้เบสหนักรุ่นใหญ่ของ Sony
Sony|SRS-XV800|portable|19990|rgb|bass|battery|large|black|ดำ ไฟ|party|ลำโพงปาร์ตี้มีล้อ ต่อทีวีได้ด้วย
Bose|SoundLink Micro|portable|3990|rugged|balanced|waterproof|compact|blue|ฟ้า|mini|ลำโพงจิ๋วมีสายรัด ติดจักรยานได้
Bose|SoundLink Revolve II|portable|8990|minimal|surround|waterproof|compact|silver|เงิน|tube|ลำโพงทรงกระบอกเสียงรอบทิศ 360 องศา
Bose|SoundLink Flex (2nd Gen)|portable|5990|minimal|balanced|waterproof|compact|green|เขียว|box|ลำโพงพกพาทรงแบนรุ่นใหม่ ลอยน้ำได้
Bose|SoundLink Home|portable|5490|minimal|balanced|battery|compact|silver|เงิน|box|ลำโพงวางบ้านแบบพกได้ ดีไซน์เรียบหรู
Marshall|Middleton|portable|11990|retro|bass|waterproof|medium|black|ดำทอง|retro|ลำโพงพกพาสไตล์แอมป์ เสียงรอบทิศ
Marshall|Emberton III|portable|6990|retro|balanced|battery|compact|cream|ครีม|retro|ลำโพงพกพามาร์แชลรุ่นใหม่ แบตอึดมาก
Ultimate Ears|Boom 3|portable|4990|rugged|surround|waterproof|compact|pink|ชมพู|tube|ลำโพงกันน้ำเสียงรอบทิศ ลอยน้ำได้
Ultimate Ears|Everboom|portable|8990|rugged|surround|waterproof|medium|green|เขียว|tube|ลำโพงสายลุย ลอยน้ำได้ มีห่วงแขวน
Ultimate Ears|Hyperboom|portable|19990|rugged|bass|battery|large|black|ดำ|party|ลำโพงปาร์ตี้ตัวใหญ่สุดของ UE
Anker Soundcore|Motion+|portable|3490|minimal|balanced|battery|medium|black|ดำ|box|ลำโพงพกพาเสียงละเอียด Hi-Res
Anker Soundcore|Motion Boom|portable|4290|rugged|bass|waterproof|large|black|ดำ|box|ลำโพงมีหูหิ้ว เบสแรง ลอยน้ำได้
Anker Soundcore|Boom 2 Plus|portable|6990|rgb|bass|waterproof|large|black|ดำ ไฟ RGB|tube|ลำโพงปาร์ตี้ริมสระรุ่นใหญ่ ลอยน้ำได้
Tribit|StormBox 2|portable|2290|rugged|bass|waterproof|compact|black|ดำ|tube|ลำโพงทรงกระบอกราคาคุ้ม
Harman Kardon|Luna|portable|4990|minimal|balanced|waterproof|compact|black|ดำ|tube|ลำโพงพกพาดีไซน์เรียบ มีไฟวงแหวน
Harman Kardon|Onyx Studio 8|portable|8990|minimal|balanced|battery|medium|black|ดำ|pebble|ลำโพงทรงกลมดีไซน์หรู มีหูหิ้ว
Bang & Olufsen|Beosound Explore|portable|8990|rugged|balanced|waterproof|compact|grey|เทา|tube|ลำโพงอะลูมิเนียมทนทาน ดีไซน์หรู
Sonos|Roam 2|portable|8990|minimal|balanced|assistant|compact|white|ขาว|tube|ลำโพงพกพาต่อ Wi-Fi ในบ้านได้
Sonos|Move 2|portable|19900|minimal|balanced|assistant|large|black|ดำ|tube|ลำโพงพกพาตัวใหญ่ ใช้ได้ทั้งในบ้านและสวน
Beats|Pill|portable|5990|minimal|bass|waterproof|compact|pink|ชมพู|tube|ลำโพงทรงแคปซูลของ Beats
Edifier|MP230|portable|2990|retro|balanced|battery|compact|wood|ลายไม้|retro|ลำโพงเล็กสไตล์วิทยุย้อนยุค
Edifier|R1850DB|desktop|6990|retro|bass|wired|medium|black|ดำ|pair|ลำโพงวางชั้นคู่ ต่อซับเพิ่มได้
Edifier|R2000DB|desktop|7990|retro|balanced|wired|large|wood|ลายไม้|woodpair|ลำโพงวางชั้นคู่ตัวใหญ่ เสียงเต็มห้อง
Edifier|M60|desktop|7490|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวเล็กเสียงละเอียด
Creative|Pebble Pro|desktop|2390|rgb|balanced|wired|compact|black|ดำ ไฟ RGB|pebble|ลำโพงคอมทรงกลมรุ่นโปร มีไฟ
Logitech|Z623|desktop|4990|minimal|bass|wired|large|black|ดำ|pair|ชุดลำโพงคอมเบสแรง
Razer|Nommo V2|desktop|9990|rgb|bass|wired|medium|black|ดำ ไฟ RGB|pair|ลำโพงเกมมิ่งพร้อมซับ ไฟ RGB
Razer|Leviathan V2|desktop|8490|rgb|bass|wired|medium|black|ดำ ไฟ RGB|barsub|ซาวด์บาร์เกมมิ่งพร้อมซับ
SteelSeries|Arena 7|desktop|9990|rgb|bass|wired|medium|black|ดำ ไฟ RGB|pair|ลำโพงเกมมิ่งพร้อมซับ ไฟ RGB
Audioengine|A1|desktop|7990|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวเล็ก ต่อบลูทูธได้
Audioengine|HD3|desktop|13900|minimal|balanced|wired|compact|wood|ลายไม้|woodpair|ลำโพงตั้งโต๊ะตู้ไม้ เสียงละเอียด
Kanto|ORA|desktop|9990|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวจิ๋วเสียงคุณภาพ
Kanto|YU4|desktop|12990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงวางชั้นต่อแผ่นเสียงได้
PreSonus|Eris 3.5|desktop|3990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงมอนิเตอร์ตัวเล็กยอดนิยม
KRK|Rokit 5 G4|desktop|7490|minimal|bass|wired|medium|black|ดำ เหลือง|pair|ลำโพงมอนิเตอร์สตูดิโอ ดอกเหลืองเอกลักษณ์
Yamaha|HS5|desktop|7990|minimal|balanced|wired|medium|white|ขาว|pair|ลำโพงมอนิเตอร์สตูดิโอ เสียงตรง
Adam Audio|T5V|desktop|8990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงมอนิเตอร์สตูดิโอจากเยอรมนี
Klipsch|R-41PM|desktop|11990|retro|balanced|wired|medium|black|ดำ|pair|ลำโพงวางชั้นพร้อมแอมป์ในตัว
Klipsch|ProMedia 2.1|desktop|4990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงคอมพร้อมซับในตำนาน
Marshall|Acton II|desktop|9990|retro|bass|multiroom|medium|cream|ครีม|retro|ลำโพงบ้านรุ่นก่อนหน้า สไตล์แอมป์
Sonos|Era 100|desktop|11900|minimal|balanced|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะวางชั้น ต่อทั้งบ้านได้
Apple|HomePod mini|desktop|3590|minimal|balanced|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะทรงกลม สั่งด้วย Siri
Apple|HomePod (2nd generation)|desktop|10900|minimal|surround|assistant|medium|white|ขาว|pebble|ลำโพงอัจฉริยะเสียงเต็มห้อง
Amazon|Echo Dot (5th Gen)|desktop|1990|minimal|vocal|assistant|compact|navy|น้ำเงินเข้ม|pebble|ลำโพงอัจฉริยะลูกกลม สั่งด้วยเสียง
Amazon|Echo (4th Gen)|desktop|3990|minimal|balanced|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะทรงกลมรุ่นใหญ่
Google|Nest Mini|desktop|1290|minimal|vocal|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะจิ๋ว สั่งงานด้วยเสียง
Google|Nest Audio|desktop|3490|minimal|balanced|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะเสียงดีขึ้น
Bang & Olufsen|Beosound Balance|desktop|79900|minimal|surround|assistant|medium|wood|ลายไม้|pebble|ลำโพงอัจฉริยะระดับหรู ฐานไม้โอ๊ก
Samsung|HW-B450|theater|4490|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับ รุ่นเริ่มต้น
Samsung|HW-Q800D|theater|19990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos พร้อมซับ
Samsung|HW-Q990D|theater|39990|minimal|surround|surround|large|black|ดำ|barsub|ชุดซาวด์บาร์ตัวท็อป มีลำโพงหลัง
Sony|HT-S100F|theater|2990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กราคาประหยัด
Sony|HT-S2000|theater|17990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos ตัวเดียว
Sony|HT-A7000|theater|39990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ตัวท็อปของ Sony
Sony|HT-S700RF|theater|14990|minimal|surround|surround|large|black|ดำ|tower|ชุดโฮมเธียเตอร์ 5.1 ลำโพงหลังทรงสูง
Sony|SS-CS3 (คู่)|theater|8990|retro|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ใช้กับแอมป์
LG|S40Q|theater|3990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับราคาประหยัด
LG|SC9S|theater|24990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos เข้าคู่กับทีวี OLED
JBL|Bar 1000|theater|39990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ถอดลำโพงหลังเป็นไร้สายได้
JBL|Bar 2.0 All-in-One|theater|4990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเดียวราคาเริ่มต้น
JBL|Cinema SB190|theater|7990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับไร้สาย
Bose|Smart Ultra Soundbar|theater|32900|minimal|vocal|assistant|large|black|ดำ|bar|ซาวด์บาร์ตัวท็อป แยกเสียงพูดให้ชัด
Bose|Smart Soundbar 600|theater|19900|minimal|surround|assistant|medium|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos ไซซ์กลาง
Bose|Solo Soundbar Series II|theater|5990|minimal|vocal|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กเสียงพูดชัด
Sonos|Ray|theater|10900|minimal|balanced|surround|medium|white|ขาว|bar|ซาวด์บาร์ตัวเล็กของ Sonos
Sonos|Arc|theater|29900|minimal|surround|assistant|large|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos รุ่นยอดนิยม
Yamaha|SR-C20A|theater|5990|minimal|vocal|surround|compact|black|ดำ|bar|ซาวด์บาร์ตัวจิ๋ว วางหน้าทีวีเล็ก
Yamaha|YAS-209|theater|12990|minimal|bass|assistant|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับไร้สาย สั่งด้วยเสียง
Yamaha|NS-F160 (คู่)|theater|19990|retro|balanced|wired|large|wood|ลายไม้|tower|ลำโพงตั้งพื้นคู่ตู้ไม้
Polk Audio|Signa S2|theater|7990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับราคาคุ้ม
Polk Audio|Monitor XT60 (คู่)|theater|17990|minimal|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ Hi-Res
Polk Audio|T50 (คู่)|theater|11990|minimal|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ราคาเริ่มต้น
Klipsch|Cinema 600|theater|19990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับ 10 นิ้ว
Klipsch|RP-8000F II (คู่)|theater|69900|retro|bass|wired|large|wood|ลายไม้|tower|ลำโพงตั้งพื้นคู่ระดับสูง ดอกทองแดง
Klipsch|R-625FA (คู่)|theater|29900|retro|surround|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่มีลำโพงยิงเพดาน
Denon|DHT-S517|theater|14990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos พร้อมซับ
Denon|Home Sound Bar 550|theater|19990|minimal|surround|assistant|medium|black|ดำ|bar|ซาวด์บาร์ตัวเดียว ต่อเป็นระบบทั้งบ้าน
Onkyo|HT-S3910 (ชุด 5.1)|theater|24990|minimal|surround|surround|large|black|ดำ|tower|ชุดโฮมเธียเตอร์ 5.1 พร้อมรีซีฟเวอร์
Logitech|Z906 (ชุด 5.1)|theater|12990|minimal|surround|surround|large|black|ดำ|tower|ชุดลำโพง 5.1 ต่อคอมหรือทีวี
Philips|TAB5105|theater|2990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กเพิ่มเสียงทีวี
JBL|Flip 4|portable|3490|rugged|bass|waterproof|compact|cream|ครีม|tube|ลำโพงทรงกระบอกรุ่นยอดนิยมในอดีต กันน้ำ
JBL|Flip 3|portable|2990|rugged|bass|waterproof|compact|green|เขียวอมฟ้า|tube|ลำโพงทรงกระบอกรุ่นเก่า กันน้ำกระเซ็น
JBL|Boombox 2|portable|14990|rugged|bass|battery|large|green|ลายพราง|box|ลำโพงยักษ์มีหูหิ้ว เบสหนัก แบตอึด
JBL|Pulse 5|portable|9990|rgb|balanced|waterproof|medium|black|ดำ ไฟ RGB|tube|ลำโพงทรงกระบอกโปร่งมีไฟ 360 องศา
JBL|Xtreme|portable|7990|rugged|bass|battery|large|black|ดำ|tube|ลำโพงสะพายรุ่นแรกของซีรีส์ Xtreme
JBL|Go 2|portable|990|minimal|balanced|waterproof|compact|navy|กรมท่า|mini|ลำโพงจิ๋วสี่เหลี่ยม ราคาประหยัด
JBL|Clip 2|portable|1490|rugged|balanced|waterproof|compact|blue|น้ำเงิน|mini|ลำโพงกลมมีตะขอเกี่ยว พกง่าย
JBL|PartyBox 710|portable|24990|rgb|bass|wired|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้ตัวสูงมีไฟ เสียงดังมาก
JBL|PartyBox On-The-Go|portable|12990|rgb|bass|battery|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้หิ้วได้ แถมไมค์ไร้สาย
JBL|Grip|portable|3990|rugged|bass|waterproof|compact|black|ดำ|tube|ลำโพงทรงกระบอกจับถนัดมือ กันน้ำ
Ultimate Ears|Boom 2|portable|4490|rugged|surround|waterproof|compact|black|ดำ|tube|ลำโพงเสียงรอบทิศรุ่นที่สอง กันน้ำ
Bose|SoundLink Mini II|portable|6990|minimal|bass|battery|compact|silver|เงิน|box|ลำโพงอะลูมิเนียมตัวเล็ก เบสแน่น
Bose|SoundLink Color II|portable|4490|minimal|balanced|waterproof|compact|orange|แดงส้ม|box|ลำโพงสีสดกันน้ำ พกพาง่าย
Anker Soundcore|SoundCore Sport|portable|1290|rugged|balanced|waterproof|compact|black|ดำ|box|ลำโพงจิ๋วมีสายคล้อง กันน้ำ ราคาประหยัด
Bose|S1 Pro+|portable|24900|minimal|vocal|battery|large|black|ดำ|box|ลำโพง PA พกพา ต่อไมค์และเครื่องดนตรีได้
Amazon|Echo Dot 3rd Gen|desktop|1290|minimal|vocal|assistant|compact|black|ดำ|pebble|ลำโพงอัจฉริยะทรงกลมแบนรุ่นที่ 3
Amazon|Echo Dot 5th Gen with Clock|desktop|2490|minimal|vocal|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะมีนาฬิกาหน้าจอ LED
Amazon|Echo Studio|desktop|7990|minimal|surround|assistant|medium|black|ดำ|pebble|ลำโพงอัจฉริยะเสียงรอบทิศ เบสหนัก
Amazon|Echo 2nd Gen|desktop|2490|minimal|balanced|assistant|compact|grey|เทา|tube|ลำโพงอัจฉริยะทรงกระบอกรุ่นที่ 2
Amazon|Echo Plus|desktop|3990|minimal|balanced|assistant|compact|silver|เงิน|tube|ลำโพงอัจฉริยะทรงกระบอก คุมไฟบ้านได้
Google|Home|desktop|2990|minimal|vocal|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะรุ่นแรกของ Google
Google|Home Mini|desktop|1290|minimal|vocal|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะจิ๋วรุ่นก่อน Nest Mini
Apple|HomePod 1st Gen|desktop|9900|minimal|surround|assistant|medium|white|ขาว|pebble|ลำโพงอัจฉริยะรุ่นแรกของ Apple
Sonos|One|desktop|7990|minimal|balanced|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะตัวเล็ก ต่อหลายห้องได้
Sonos|One SL|desktop|6990|minimal|balanced|multiroom|compact|black|ดำ|pebble|ลำโพง Wi-Fi ไม่มีไมค์ ต่อหลายห้องได้
Sonos|Play:1|desktop|5990|minimal|balanced|multiroom|compact|black|ดำ|pebble|ลำโพง Wi-Fi รุ่นเล็กรุ่นแรกของ Sonos
Sonos|Play:5|desktop|17900|minimal|bass|multiroom|large|black|ดำ|box|ลำโพง Wi-Fi ตัวใหญ่ เสียงเต็มห้อง
Bose|Home Speaker 300|desktop|8990|minimal|surround|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะตัวเล็ก เสียงรอบทิศ
Bose|Home Speaker 500|desktop|13900|minimal|surround|assistant|medium|silver|เงิน|box|ลำโพงอัจฉริยะมีจอ เสียงสเตอริโอกว้าง
Bose|SoundTouch 30|desktop|19900|minimal|bass|multiroom|large|black|ดำ|box|ลำโพง Wi-Fi ตัวใหญ่ เบสหนัก
Logitech|Z130|desktop|690|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงคอมคู่เล็ก ราคาประหยัด
Logitech|Z4|desktop|2990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงคอมพร้อมซับรุ่นเก่า
KEF|LSX|desktop|34900|minimal|balanced|multiroom|compact|white|ขาว|pair|ลำโพงไร้สายตัวเล็ก เสียงไฮไฟ
KEF|LS50 Wireless|desktop|79900|minimal|balanced|multiroom|medium|black|ดำ|pair|ลำโพงไฮไฟไร้สายมีแอมป์ในตัว
JBL|LSR305|desktop|5990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงมอนิเตอร์สตูดิโอ เสียงตรง
KEF|Q350|desktop|19900|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงวางชั้นคู่ ต้องต่อแอมป์
KEF|R3|desktop|59900|minimal|balanced|wired|medium|white|ขาว|pair|ลำโพงวางชั้นคู่ระดับสูง ต้องต่อแอมป์
Logitech|Z-5500 Digital (ชุด 5.1)|theater|14990|minimal|surround|surround|large|silver|เงิน|tower|ชุดลำโพง 5.1 THX ต่อคอมหรือทีวี
Logitech|X-530 (ชุด 5.1)|theater|2990|minimal|surround|surround|medium|black|ดำ|tower|ชุดลำโพง 5.1 ราคาประหยัด
Samsung|HW-J250|theater|3990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับรุ่นเริ่มต้น
LG|LAS260B|theater|3490|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับ ต่อบลูทูธได้
Philips|HTS9140|theater|24990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ Ambisound เสียงรอบทิศรุ่นเก่า
KEF|R5 (คู่)|theater|89900|minimal|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ระดับสูง
KEF|Q550 (คู่)|theater|29900|minimal|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ ต้องต่อแอมป์
Klipsch|Heresy III (คู่)|theater|99900|retro|bass|wired|large|wood|ลายไม้|tower|ลำโพงตั้งพื้นตู้ไม้คลาสสิก ต้องต่อแอมป์
JBL|Charge (รุ่นแรก)|portable|3990|rugged|bass|battery|medium|black|ดำ|tube|ลำโพงพกพารุ่นแรกของตระกูล Charge ชาร์จมือถือได้
Ultimate Ears|Boom (รุ่นแรก)|portable|3990|rugged|surround|battery|compact|orange|ส้ม|tube|ลำโพงทรงกระบอกเสียงรอบทิศรุ่นแรกของ UE
JBL|Pulse 3|portable|5990|rgb|bass|waterproof|medium|black|ดำ ไฟ LED|tube|ลำโพงพกพามีไฟ LED รอบตัว กันน้ำ
JBL|Micro Wireless|portable|990|minimal|balanced|battery|compact|green|เขียว|mini|ลำโพงจิ๋วทรงกลม พกใส่กระเป๋าได้
JBL|Link 10|portable|4990|minimal|balanced|assistant|compact|black|ดำ|tube|ลำโพงอัจฉริยะแบบพกพา สั่งงานด้วยเสียงได้
Ultimate Ears|Megaboom 4|portable|7990|rugged|surround|waterproof|medium|navy|น้ำเงินเข้ม|tube|ลำโพงทรงกระบอกตัวใหญ่ของ UE เสียงรอบทิศ
Marshall|Stockwell III|portable|8990|retro|balanced|battery|compact|black|ดำ|retro|ลำโพงพกพาสไตล์แอมป์กีตาร์ มีสายสะพาย
Sony|SRS-X5|portable|7990|minimal|balanced|battery|medium|black|ดำ|box|ลำโพงพกพาทรงแท่งรุ่นเก่าของ Sony เสียงใส
Sony|SRS-X55|portable|6990|minimal|balanced|battery|medium|black|ดำ|box|ลำโพงพกพาทรงแท่ง วางโต๊ะหรือพกไปได้
Sony|SRS-XB2|portable|2990|rugged|bass|waterproof|compact|black|ดำ|box|ลำโพงพกพาเบสหนัก โหมด Extra Bass
Bose|SoundLink Air|desktop|9990|minimal|balanced|multiroom|medium|black|ดำ|box|ลำโพงไร้สาย AirPlay วางบ้าน พร้อมรีโมต
Bose|SoundLink Wireless Music System|desktop|14990|minimal|bass|wired|medium|black|ดำ|box|ลำโพงวางบ้านไร้สายตัวใหญ่ พร้อมรีโมต
Bose|Wave Radio/CD|desktop|19990|retro|balanced|wired|medium|white|ขาว|box|วิทยุพร้อมเครื่องเล่น CD เสียงแน่นในเครื่องเดียว
Amazon|Echo Spot|desktop|3990|minimal|vocal|assistant|compact|black|ดำ|pebble|ลำโพงอัจฉริยะทรงกลมมีจอเล็ก วางหัวเตียงได้
Amazon|Echo Show 5|desktop|2990|minimal|vocal|assistant|compact|white|ขาว|box|ลำโพงอัจฉริยะมีจอ 5.5 นิ้ว
Harman Kardon|Invoke|desktop|6990|minimal|surround|assistant|medium|grey|เทา|tube|ลำโพงอัจฉริยะทรงกระบอก เสียงรอบทิศ
Genelec|8010A|desktop|14900|minimal|balanced|wired|compact|grey|เทา|pair|ลำโพงมอนิเตอร์สตูดิโอตัวเล็ก เสียงตรง
Genelec|8020A|desktop|19900|minimal|balanced|wired|compact|grey|เทา|pair|ลำโพงมอนิเตอร์สตูดิโอตัวกะทัดรัด ตู้อะลูมิเนียม
Genelec|8040A|desktop|39900|minimal|balanced|wired|medium|grey|เทา|pair|ลำโพงมอนิเตอร์สตูดิโอขนาดกลาง เบสลึกขึ้น
KRK|Rokit 5|desktop|6990|minimal|bass|wired|medium|black|ดำ ดอกเหลือง|pair|ลำโพงมอนิเตอร์ดอกสีเหลือง ยอดนิยมของคนทำเพลง
Yamaha|NS-10|desktop|9990|retro|vocal|wired|medium|black|ดำ กรวยขาว|pair|ลำโพงมอนิเตอร์ในตำนานของห้องอัดเสียง
Tannoy|Little Gold Monitor|desktop|29900|retro|balanced|wired|medium|wood|ลายไม้|woodpair|ลำโพงมอนิเตอร์ตู้ไม้คลาสสิกของ Tannoy
Tannoy|Mercury MX1|desktop|4990|minimal|balanced|wired|compact|wood|ลายไม้|woodpair|ลำโพงวางหิ้งคู่เล็ก ราคาเข้าถึงง่าย
Tannoy|mX2.5|desktop|7990|minimal|balanced|wired|medium|wood|ลายไม้|woodpair|ลำโพงวางหิ้งตู้ลายไม้ ต้องต่อแอมป์
Bose|901 (คู่)|theater|29900|retro|surround|wired|large|wood|ลายไม้|tower|ลำโพงตำนานตู้ไม้ ดอก 9 ดอกต่อข้าง ตั้งบนขา
Bose|Acoustimass 5|theater|14990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงลูกเต๋าเล็กพร้อมเบสโมดูล ซ่อนได้ทั้งห้อง
Yamaha|NS-2000|theater|59900|retro|balanced|wired|large|black|ดำ|tower|ลำโพงไฮไฟ 3 ทางรุ่นคลาสสิก ตู้ใหญ่
Bose|Lifestyle 11|theater|39900|minimal|surround|surround|large|silver|เงิน|pair|ชุดโฮมเธียเตอร์ลำโพงคิวบ์พร้อมเบสโมดูลและเครื่องเล่น
Yamaha|YSP-2200|theater|29900|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ยิงเสียงสะท้อนผนังให้รอบทิศ พร้อมซับวูฟเฟอร์
Klipsch|AW-525|theater|8990|rugged|balanced|wired|medium|black|ดำ|box|ลำโพงติดผนังกลางแจ้ง ทนแดดทนฝน
JBL|Charge 3|portable|4990|rugged|bass|waterproof|medium|grey|เทา|tube|ลำโพงทรงกระบอกกันน้ำ แบตอึด ชาร์จมือถือได้
JBL|GO (รุ่นแรก)|portable|990|minimal|balanced|battery|compact|orange|แดง|mini|ลำโพงจิ๋วทรงสี่เหลี่ยม พกใส่กระเป๋าได้
Creative|MUVO 20|portable|1490|minimal|balanced|battery|compact|black|ดำ|box|ลำโพงพกพาทรงแท่ง ลายสามเหลี่ยม
Anker Soundcore|Icon Mini|portable|990|rugged|balanced|waterproof|compact|black|ดำ|mini|ลำโพงจิ๋วกันน้ำ มีสายคล้อง
Anker Soundcore|Select 4 Go|portable|790|rugged|balanced|waterproof|compact|blue|ฟ้า|mini|ลำโพงจิ๋วมีห่วงแขวน กันน้ำ
HP|Roar Wireless Speaker|portable|1990|minimal|balanced|battery|medium|white|ขาวฟ้า|tube|ลำโพงพกพาทรงสามเหลี่ยม สีขาวขอบฟ้า
ION Audio|Block Rocker|portable|8990|rugged|bass|battery|large|black|ดำ|party|ลำโพงล้อลากตัวใหญ่ มีช่องเสียบไมค์
ION Audio|Pathfinder Go|portable|3990|rgb|bass|battery|medium|black|ดำ ไฟ|party|ลำโพงปาร์ตี้หูหิ้ว มีไฟรอบดอกลำโพง
Jawbone|JAMBOX|portable|3990|minimal|balanced|battery|compact|blue|ฟ้า|box|ลำโพงพกพาลายคลื่น ลำโพงบลูทูธยุคแรกที่ดัง
Creative|Sound Blaster FRee|portable|2490|rugged|bass|waterproof|compact|black|ดำแดง|tube|ลำโพงทรงกระบอกกันน้ำ เล่นเพลงจากการ์ดได้
Genius|SP-906BT|portable|690|rugged|balanced|battery|compact|green|เขียว|mini|ลำโพงจิ๋วทรงกลม มีตะขอเกี่ยวกระเป๋า
TEAC|Freestyler Junior PBT500B|portable|3990|retro|bass|battery|large|black|ดำ|retro|วิทยุบูมบ็อกซ์ทรงเรโทร มีบลูทูธ
Klein Tools|Wireless Jobsite Speaker|portable|2990|rugged|balanced|waterproof|compact|orange|ส้ม|box|ลำโพงไซต์งาน ทนกระแทก กันน้ำ
ELECOM|LBT-SPPCPSL|portable|1290|minimal|balanced|battery|compact|navy|กรมท่าและเงิน|pair|ลำโพงจิ๋วทรงแคปซูล 2 ตัว
Philips|BT6000A|portable|1990|rugged|bass|waterproof|medium|blue|ฟ้า|tube|ลำโพงทรงกระบอกกันน้ำ
Vooni|Splash Speaker HR686|portable|990|rugged|balanced|waterproof|compact|grey|เทาขอบฟ้า|box|ลำโพงพกพากันน้ำ ขอบยางกันกระแทก
Calvin Klein|CK One Speaker|portable|1990|minimal|balanced|battery|compact|white|ขาว|box|ลำโพงพกพาทรงกล่องสีขาว ดีไซน์มินิมอล
QFX|R-40|portable|1490|rgb|bass|battery|medium|orange|แดง|retro|ลำโพงพกพาสีแดงทรงโค้ง หน้าตาสะดุดตา
Syitren|N100|portable|890|retro|balanced|battery|compact|white|ขาวแดง|retro|ลำโพงจิ๋วทรงวิทยุย้อนยุค
Urbanista|Sydney|portable|1990|minimal|balanced|battery|compact|white|ขาว|box|ลำโพงพกพาหุ้มผ้า ทรงสี่เหลี่ยมเรียบ
Apple|iPod Hi-Fi|desktop|11900|minimal|balanced|wired|medium|white|ขาว|box|ลำโพงแท่นวาง iPod ตัวยาว เสียงเต็มห้อง
Bose|Computer MusicMonitor|desktop|12900|minimal|balanced|wired|compact|silver|เงิน|pair|ลำโพงคอมพิวเตอร์คู่จิ๋ว ตัวโลหะ
ADAM Audio|A5|desktop|14900|minimal|balanced|wired|compact|black|ดำ|box|ลำโพงมอนิเตอร์สตูดิโอตัวเล็ก ทวีตเตอร์ริบบอน
Yamaha|MSP7 Studio|desktop|24900|minimal|balanced|wired|medium|black|ดำ|box|ลำโพงมอนิเตอร์สตูดิโอ เสียงตรง
Creative|GigaWorks T40 Series II|desktop|3990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงคอมคู่ทรงสูง เสียงใส
Creative|T4 Wireless|desktop|6990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงคอม 2.1 พร้อมซับวูฟเฟอร์ ต่อบลูทูธได้
Bose|MediaMate|desktop|5990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงคอมพิวเตอร์คู่ ปุ่มปรับเสียงหน้าเครื่อง
Scandyna|Minipod|desktop|9900|retro|balanced|wired|compact|orange|แดง|pebble|ลำโพงทรงไข่บนขาตั้งสามขา
Canton|Plus XL|desktop|5990|minimal|balanced|wired|compact|silver|เงิน|box|ลำโพงตัวเล็กตัวถังอะลูมิเนียม ติดผนังได้
Boston Acoustics|Micro 90x|desktop|7900|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงจิ๋วคู่ ติดผนังหรือวางชั้นได้
Paradigm|Monitor 3 v.3|desktop|9900|minimal|balanced|wired|medium|wood|ลายไม้อ่อน|woodpair|ลำโพงวางหิ้งคู่ หน้าไม้อ่อน
Technics|SB-C700|desktop|59900|minimal|balanced|wired|medium|white|ขาว|box|ลำโพงวางหิ้งไฮไฟ ดอกลำโพงโคแอกเชียล
Monitor Audio|Studio|desktop|49900|minimal|balanced|wired|compact|white|ขาว|box|ลำโพงวางขาตั้ง ดีไซน์ทันสมัย
VK|Kapsula|desktop|3990|minimal|balanced|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะทรงแคปซูล สั่งด้วยเสียง
Naver|Clova WAVE|desktop|4990|minimal|balanced|assistant|compact|navy|น้ำเงินเข้ม|tube|ลำโพงอัจฉริยะทรงกรวย สั่งด้วยเสียง
Yandex|Station Midi|desktop|5990|minimal|bass|assistant|compact|black|ดำ|box|ลำโพงอัจฉริยะมีนาฬิกาหน้าเครื่อง สั่งด้วยเสียง
Bose|Roommate|desktop|7900|retro|balanced|wired|compact|white|ขาว|pair|ลำโพงคู่ยุค 80 ทรงเหลี่ยมมุมมน
Boston Acoustics|CR57|theater|4900|minimal|vocal|wired|medium|wood|ลายไม้เข้ม|box|ลำโพงเซ็นเตอร์วางบนทีวี เสียงพูดชัด
Infinity|Reference 20|theater|7900|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงวางหิ้งคู่ ใช้เป็นลำโพงหน้าหรือหลังได้
Technics|SB-2310|theater|9900|retro|bass|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นยุค 80 สามทาง เบสหนัก
Paradigm|Monitor 9 v.3|theater|24900|minimal|balanced|wired|large|wood|ลายไม้อ่อน|tower|ลำโพงตั้งพื้นคู่ หน้าไม้อ่อน
Technics|SB-7|theater|14900|retro|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นยุค 70 ดอกลำโพงสามดอก
SVS|Prime Satellite 5.1|theater|39900|minimal|surround|surround|large|black|ดำ|pair|ชุดลำโพงแซทเทลไลต์พร้อมซับวูฟเฟอร์ สำหรับดูหนัง
Sony|SS-GZR5D|theater|8990|rgb|bass|wired|large|black|ดำเงิน|pair|ลำโพงคู่ตัวใหญ่ของชุดเครื่องเสียง เบสหนัก
Amazon|Tap|portable|3490|minimal|balanced|assistant|medium|black|ดำ|tube|ลำโพงอัจฉริยะพกพาได้ แตะปุ่มแล้วสั่งด้วยเสียง
Bose|SoundLink Mini|portable|6990|minimal|bass|battery|compact|silver|เทาเงิน|box|ลำโพงพกพาตัวอะลูมิเนียม เบสแน่นเกินตัว มีแท่นชาร์จ
Amazon|Echo Flex|desktop|990|minimal|vocal|assistant|compact|white|ขาว|mini|ลำโพงอัจฉริยะเสียบปลั๊กผนังได้เลย ตัวเล็กมาก
Amazon|Echo Dot Max|desktop|3990|minimal|bass|assistant|compact|navy|กรมท่า|pebble|ลำโพงอัจฉริยะทรงกลม เสียงใหญ่กว่ารุ่นจิ๋ว
Amazon|Echo Show (รุ่นแรก)|desktop|6990|minimal|balanced|assistant|medium|white|ขาว|box|จออัจฉริยะทรงเหลี่ยม ลำโพงอยู่ใต้จอ
Amazon|Echo Show 2nd Gen|desktop|7990|minimal|balanced|assistant|medium|black|ดำ|box|จออัจฉริยะ 10 นิ้ว ลำโพงหลังจอ เสียงเต็มห้อง
Google|Nest Hub|desktop|2990|minimal|vocal|assistant|compact|white|ขาวเทา|box|จออัจฉริยะ 7 นิ้ว มีลำโพงในตัว สั่งด้วยเสียง
Sony|LSPX-S2|desktop|29900|minimal|vocal|battery|medium|gold|ทองอ่อน|tube|ลำโพงแก้วใส มีไฟแบบเทียนในตัว เสียงกระจายรอบตัว
KEF|iQ1|desktop|9900|minimal|balanced|wired|compact|wood|ลายไม้อ่อน|box|ลำโพงวางหิ้งตัวเล็ก ดอกลำโพงโคแอกเชียล
Bowers & Wilkins|DM5|desktop|9900|retro|balanced|wired|medium|wood|ลายไม้เข้ม|box|ลำโพงวางขาตั้งยุค 70 ตัวไม้ ของวินเทจ
ADAM Audio|S3A|desktop|59900|minimal|balanced|wired|large|black|ดำ|box|ลำโพงมอนิเตอร์สตูดิโอวางแนวนอน ทวีตเตอร์ริบบอน
Bowers & Wilkins|805S|theater|79900|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงวางขาตั้งคู่ ทวีตเตอร์ทรงกลมบนหัว ใช้เป็นลำโพงหน้าได้
Bowers & Wilkins|604|theater|29900|minimal|bass|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ ดอกลำโพงสี่ดอก เบสแน่น
KEF|Q50a|theater|9900|minimal|surround|surround|compact|black|ดำ|box|ลำโพงยิงเสียงขึ้นเพดาน วางบนลำโพงหลัก ให้เสียงจากด้านบน
Scosche|HANDLEIT (BMLS)|portable|1490|rugged|balanced|battery|compact|black|ดำ|tube|ลำโพงติดแฮนด์จักรยาน เป็นไฟฉายและแบตสำรองได้ด้วย
Philips|OST 900|portable|5990|retro|bass|battery|large|black|ดำ|retro|ลำโพงบูมบ็อกซ์ย้อนยุค มีวิทยุ FM และบลูทูธ
Ancoon|S01|portable|1990|rugged|bass|battery|medium|black|ดำส้ม|party|ลำโพงพกพามีหูหิ้ว ตัวถังทนทาน เบสหนัก
Musiccube|Tiny Box D2|portable|9990|retro|vocal|battery|medium|wood|ลายไม้ส้ม|box|ลำโพงพกพาสำหรับเล่นดนตรีสด มีมิกเซอร์ในตัว
Mordaunt-Short|MS 3.10|desktop|4990|retro|balanced|wired|compact|wood|ลายไม้เข้ม|woodpair|ลำโพงวางหิ้งคู่ตัวเล็ก ตัวถังลายไม้
Eclipse|TD510Z MkII|desktop|79900|minimal|vocal|wired|medium|white|ขาว|pebble|ลำโพงทรงไข่บนขาตั้ง ดอกเดียว เสียงตรงชัด
Spendor|Classic SP1/2R2|desktop|89900|retro|balanced|wired|large|wood|ลายไม้เชอร์รี|box|ลำโพงวางขาตั้งสไตล์คลาสสิกอังกฤษ ตัวไม้
Braun|L710|desktop|7900|retro|balanced|wired|medium|wood|ลายไม้|box|ลำโพงวางหิ้งยุค 70 ดีไซน์เยอรมัน
Celestion|Ditton 240|desktop|6990|retro|balanced|wired|medium|wood|ลายไม้|box|ลำโพงวางขาตั้ง 3 ทาง ของวินเทจอังกฤษ
Quadral|Shogun Mk II|theater|29900|retro|balanced|wired|large|wood|ลายไม้เข้ม|woodpair|ลำโพงคู่ 3 ทาง ทวีตเตอร์ริบบอน ใช้เป็นลำโพงหน้าได้
Nubert|nuPro A-700|theater|59900|minimal|bass|wired|large|white|ขาว|tower|ลำโพงตั้งพื้นแอคทีฟ มีแอมป์ในตัว ต่อทีวีได้เลย
Nubert|AW-1000|theater|39900|minimal|bass|wired|large|wood|ลายไม้อ่อน|box|ซับวูฟเฟอร์ตัวใหญ่ เบสลึกสำหรับดูหนัง
Nubert|CS-330|theater|14900|minimal|vocal|wired|medium|wood|ลายไม้อ่อน|box|ลำโพงเซ็นเตอร์วางใต้ทีวี เสียงพูดชัด
Sharp|AN-SP230|theater|3990|minimal|balanced|wired|medium|black|ดำ|box|ลำโพงของชุดเครื่องเสียงทีวี หน้าตะแกรงโลหะ
Jamo|507|theater|49900|minimal|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นทรงเพรียว ตัวถังเหลี่ยมมุมตัด
Braun|Atelier LS150|theater|19900|retro|bass|wired|large|wood|ลายไม้|tower|ลำโพงตั้งพื้นคู่ยุค 80 ดอกลำโพงสี่ดอก
Onkyo|UWA-7ST|desktop|2490|retro|balanced|wired|compact|wood|ลายไม้|woodpair|ลำโพงวางหิ้งตัวเล็ก ตัวถังลายไม้ ฝาหน้าผ้าสีครีม
Teufel|Ultima 40 Aktiv|theater|24900|minimal|bass|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นแอคทีฟ มีแอมป์และบลูทูธในตัว ต่อทีวีได้เลย
Teufel|Ultima 20|desktop|7990|minimal|balanced|wired|medium|black|ดำ|box|ลำโพงวางหิ้ง 2 ทาง ดอกเบสสีทองแดง
Monitor Audio|Apex|desktop|39900|minimal|vocal|wired|medium|white|ขาว|pebble|ลำโพงตัวถังโค้งมนสีขาวเงา วางบนขาตั้ง
Technics|SB-K14|desktop|3990|retro|balanced|wired|medium|wood|ลายไม้เข้ม|woodpair|ลำโพงวินเทจยุค 80 ดอกลำโพง 3 ดอก ตัวไม้
Yamaha|HS50M|desktop|9900|minimal|balanced|wired|medium|black|ดำ|box|ลำโพงมอนิเตอร์สตูดิโอแอคทีฟ ดอกเบสสีขาว เสียงตรงไม่แต่ง
KEF|Blade (คู่)|theater|990000|minimal|balanced|wired|large|white|ขาว|tower|ลำโพงตั้งพื้นคู่เรือธง ทรงโค้งเพรียว ดอกลำโพงรวมศูนย์
KEF|LS60 Wireless (คู่)|theater|219000|minimal|balanced|multiroom|large|blue|น้ำเงิน|tower|ลำโพงตั้งพื้นไร้สายทรงผอม มีแอมป์ในตัว ต่อทีวีได้
Amphion|Krypton3 (คู่)|theater|590000|minimal|balanced|wired|large|white|ขาว|tower|ลำโพงตั้งพื้น 3 ทางจากฟินแลนด์ เสียงกลางชัด
`
export const MORE_SPEAKER_COLORS = C
