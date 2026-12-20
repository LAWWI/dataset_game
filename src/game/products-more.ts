// More real speakers (app 3.1+), kept as compact rows so the catalogue can grow without typos in the code.
// Each row: brand | model | kind | approx. THB | style | sound | main feature | size | colour | colour (Thai) | drawing | one-line blurb.
// Brands and model names are real products. Prices are approximate play prices, not checked against shops, and the
// spec rows are generic (kind, main feature, size) rather than detailed maker specs.
const C = { black: '#3a3a44', white: '#e8eef5', grey: '#7d8794', blue: '#2c5aa0', navy: '#2c3e70', green: '#2fbf9b', pink: '#e0337a', wood: '#8a5a2b', orange: '#ff6b4a', gold: '#d8b98f', cream: '#e8dcc4', deep: '#1b1530', silver: '#b9bfc6' } as const

export const MORE_SPEAKER_ROWS = `
JBL|Flip 5|portable|3990|minimal|bass|waterproof|compact|blue|น้ำเงิน|tube|รุ่นก่อนหน้าของ Flip 6 ยังเสียงดีในราคาลดลง
JBL|Charge 4|portable|4990|rugged|bass|battery|medium|black|ดำ|tube|ลำโพงพกพาแบตอึด ชาร์จมือถือได้
JBL|Go 3|portable|1290|minimal|balanced|waterproof|compact|pink|ชมพู|mini|ลำโพงจิ๋วสีสด ราคาประหยัด
JBL|Clip 4|portable|1990|rugged|balanced|waterproof|compact|navy|กรมท่า|mini|ลำโพงเล็กมีตะขอเกี่ยว พกง่าย
JBL|Xtreme 3|portable|9990|rugged|bass|battery|large|black|ดำ|tube|ลำโพงสะพายตัวใหญ่ เบสแรง
JBL|Boombox 3|portable|19990|rugged|bass|battery|large|black|ดำ|box|ลำโพงพกพาตัวยักษ์ มีหูหิ้ว เสียงดังมาก
JBL|PartyBox 110|portable|11990|rgb|bass|battery|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้มีไฟ ต่อไมค์ร้องคาราโอเกะได้
JBL|PartyBox 310|portable|19990|rgb|bass|battery|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้ตัวใหญ่ มีล้อลาก ไฟวิบวับ
JBL|PartyBox Encore Essential|portable|9990|rgb|bass|battery|large|black|ดำ ไฟ RGB|party|ลำโพงปาร์ตี้ไซซ์กลาง เสียงดังเต็มลาน
JBL|Flip Essential 2|portable|2990|rugged|bass|waterproof|compact|black|ดำ|tube|ลำโพงทรงกระบอกรุ่นประหยัดของ JBL
Sony|SRS-XB13|portable|1590|rugged|bass|waterproof|compact|blue|ฟ้า|mini|ลำโพงจิ๋วมีสายคล้อง กันน้ำ
Sony|SRS-XE200|portable|3990|rugged|surround|waterproof|compact|grey|เทา|tube|ลำโพงพกพาเสียงกระจายกว้าง
Sony|SRS-XE300|portable|5990|rugged|surround|waterproof|medium|black|ดำ|tube|ลำโพงพกพาเสียงกว้าง แบตอึด
Sony|SRS-XG300|portable|9990|rgb|bass|battery|large|black|ดำ ไฟ|box|ลำโพงปาร์ตี้หูหิ้วพับได้ มีไฟ
Sony|ULT Field 7|portable|17990|rgb|bass|battery|large|black|ดำ ไฟ|box|ลำโพงปาร์ตี้เบสหนักรุ่นใหญ่ของ Sony
Sony|SRS-XV800|portable|19990|rgb|bass|battery|large|black|ดำ ไฟ|party|ลำโพงปาร์ตี้มีล้อ ต่อทีวีได้ด้วย
Bose|SoundLink Micro|portable|3990|rugged|balanced|waterproof|compact|blue|ฟ้า|mini|ลำโพงจิ๋วมีสายรัด ติดจักรยานได้
Bose|SoundLink Revolve II|portable|8990|minimal|surround|waterproof|compact|silver|เงิน|tube|ลำโพงทรงกระบอกเสียงรอบทิศ 360 องศา
Bose|SoundLink Revolve+ II|portable|12900|minimal|surround|battery|medium|black|ดำ|tube|ลำโพงเสียงรอบทิศรุ่นใหญ่ มีหูหิ้ว
Bose|SoundLink Flex (2nd Gen)|portable|5990|minimal|balanced|waterproof|compact|green|เขียว|box|ลำโพงพกพาทรงแบนรุ่นใหม่ ลอยน้ำได้
Bose|SoundLink Home|portable|5490|minimal|balanced|battery|compact|silver|เงิน|box|ลำโพงวางบ้านแบบพกได้ ดีไซน์เรียบหรู
Marshall|Middleton|portable|11990|retro|bass|waterproof|medium|black|ดำทอง|retro|ลำโพงพกพาสไตล์แอมป์ เสียงรอบทิศ
Marshall|Emberton III|portable|6990|retro|balanced|battery|compact|cream|ครีม|retro|ลำโพงพกพามาร์แชลรุ่นใหม่ แบตอึดมาก
Marshall|Kilburn II|portable|10990|retro|bass|battery|medium|black|ดำ|retro|ลำโพงหิ้วสไตล์กระเป๋ากีตาร์ คลาสสิก
Ultimate Ears|Boom 3|portable|4990|rugged|surround|waterproof|compact|pink|ชมพู|tube|ลำโพงกันน้ำเสียงรอบทิศ ลอยน้ำได้
Ultimate Ears|Megaboom 4|portable|7990|rugged|surround|waterproof|medium|navy|กรมท่า|tube|ลำโพงเสียงรอบทิศรุ่นใหญ่ ทนทาน
Ultimate Ears|Everboom|portable|8990|rugged|surround|waterproof|medium|green|เขียว|tube|ลำโพงสายลุย ลอยน้ำได้ มีห่วงแขวน
Ultimate Ears|Hyperboom|portable|19990|rugged|bass|battery|large|black|ดำ|party|ลำโพงปาร์ตี้ตัวใหญ่สุดของ UE
Anker Soundcore|Soundcore 2|portable|1290|minimal|bass|waterproof|compact|black|ดำ|box|ลำโพงยอดนิยมราคาประหยัด
Anker Soundcore|Motion+|portable|3490|minimal|balanced|battery|medium|black|ดำ|box|ลำโพงพกพาเสียงละเอียด Hi-Res
Anker Soundcore|Flare 2|portable|2290|rgb|surround|waterproof|compact|black|ดำ ไฟ RGB|pebble|ลำโพงไฟวงแหวน เสียงรอบทิศ
Anker Soundcore|Motion Boom|portable|4290|rugged|bass|waterproof|large|black|ดำ|box|ลำโพงมีหูหิ้ว เบสแรง ลอยน้ำได้
Anker Soundcore|Boom 2 Plus|portable|6990|rgb|bass|waterproof|large|black|ดำ ไฟ RGB|tube|ลำโพงปาร์ตี้ริมสระรุ่นใหญ่ ลอยน้ำได้
Tribit|StormBox 2|portable|2290|rugged|bass|waterproof|compact|black|ดำ|tube|ลำโพงทรงกระบอกราคาคุ้ม
Tribit|XSound Plus 2|portable|1790|minimal|balanced|waterproof|compact|black|ดำ|box|ลำโพงพกพาทรงแบน ราคาประหยัด
Harman Kardon|Onyx Studio 8|portable|8990|minimal|balanced|battery|medium|black|ดำ|pebble|ลำโพงทรงกลมดีไซน์หรู มีหูหิ้ว
Harman Kardon|Luna|portable|4990|minimal|balanced|waterproof|compact|black|ดำ|tube|ลำโพงพกพาดีไซน์เรียบ มีไฟวงแหวน
Bang & Olufsen|Beosound Explore|portable|8990|rugged|balanced|waterproof|compact|grey|เทา|tube|ลำโพงอะลูมิเนียมทนทาน ดีไซน์หรู
Sonos|Roam 2|portable|8990|minimal|balanced|assistant|compact|white|ขาว|tube|ลำโพงพกพาต่อ Wi-Fi ในบ้านได้
Sonos|Move 2|portable|19900|minimal|balanced|assistant|large|black|ดำ|tube|ลำโพงพกพาตัวใหญ่ ใช้ได้ทั้งในบ้านและสวน
Beats|Pill|portable|5990|minimal|bass|waterproof|compact|pink|ชมพู|tube|ลำโพงทรงแคปซูลของ Beats
Xiaomi|Sound Outdoor|portable|1590|rugged|bass|waterproof|compact|blue|ฟ้า|tube|ลำโพงพกพาราคาประหยัด กันน้ำ
Edifier|MP230|portable|2990|retro|balanced|battery|compact|wood|ลายไม้|retro|ลำโพงเล็กสไตล์วิทยุย้อนยุค
Edifier|R980T|desktop|1990|retro|vocal|wired|compact|wood|ลายไม้|woodpair|ลำโพงคู่ตู้ไม้รุ่นเล็กราคาประหยัด
Edifier|R1080BT|desktop|2990|retro|balanced|wired|compact|wood|ลายไม้|woodpair|ลำโพงคู่ตู้ไม้ต่อบลูทูธได้
Edifier|R1850DB|desktop|6990|retro|bass|wired|medium|black|ดำ|pair|ลำโพงวางชั้นคู่ ต่อซับเพิ่มได้
Edifier|R2000DB|desktop|7990|retro|balanced|wired|large|wood|ลายไม้|woodpair|ลำโพงวางชั้นคู่ตัวใหญ่ เสียงเต็มห้อง
Edifier|S1000MKII|desktop|17990|retro|balanced|wired|large|wood|ลายไม้|woodpair|ลำโพงวางชั้นระดับสูงของ Edifier
Edifier|G2000|desktop|3990|rgb|bass|wired|compact|black|ดำ ไฟ RGB|pair|ลำโพงเกมมิ่งคู่มีไฟ RGB
Edifier|M60|desktop|7490|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวเล็กเสียงละเอียด
Edifier|QD35|desktop|7990|rgb|balanced|wired|compact|black|ดำ ไฟ|retro|ลำโพงตั้งโต๊ะดีไซน์โปร่งมีไฟ
Creative|Pebble Plus|desktop|1290|minimal|bass|wired|compact|black|ดำ|pebble|ลำโพงคอมทรงกลมพร้อมซับตัวเล็ก
Creative|Pebble Pro|desktop|2390|rgb|balanced|wired|compact|black|ดำ ไฟ RGB|pebble|ลำโพงคอมทรงกลมรุ่นโปร มีไฟ
Creative|T60|desktop|2990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงคอมคู่เสียงชัด ต่อบลูทูธได้
Creative|Stage SE|desktop|2490|minimal|balanced|wired|compact|black|ดำ|bar|ซาวด์บาร์เล็กวางใต้จอคอม
Creative|Sound Blaster Katana V2|desktop|11990|rgb|bass|wired|medium|black|ดำ ไฟ RGB|barsub|ซาวด์บาร์เกมมิ่งพร้อมซับ
Logitech|Z313|desktop|1290|minimal|bass|wired|compact|black|ดำ|pair|ชุดลำโพงคอมพร้อมซับ ราคาประหยัด
Logitech|Z333|desktop|1990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงคอมพร้อมซับเบสหนัก
Logitech|Z407|desktop|2990|minimal|bass|wired|medium|grey|เทา|pair|ลำโพงคอมพร้อมซับ มีปุ่มหมุนไร้สาย
Logitech|Z623|desktop|4990|minimal|bass|wired|large|black|ดำ|pair|ชุดลำโพงคอมเบสแรง
Razer|Nommo V2|desktop|9990|rgb|bass|wired|medium|black|ดำ ไฟ RGB|pair|ลำโพงเกมมิ่งพร้อมซับ ไฟ RGB
Razer|Nommo V2 X|desktop|4990|rgb|balanced|wired|compact|black|ดำ|pair|ลำโพงเกมมิ่งคู่รุ่นเล็ก
Razer|Leviathan V2|desktop|8490|rgb|bass|wired|medium|black|ดำ ไฟ RGB|barsub|ซาวด์บาร์เกมมิ่งพร้อมซับ
SteelSeries|Arena 3|desktop|3490|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงเกมมิ่งคู่ เสียงชัด
SteelSeries|Arena 7|desktop|9990|rgb|bass|wired|medium|black|ดำ ไฟ RGB|pair|ลำโพงเกมมิ่งพร้อมซับ ไฟ RGB
Audioengine|A1|desktop|7990|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวเล็ก ต่อบลูทูธได้
Audioengine|HD3|desktop|13900|minimal|balanced|wired|compact|wood|ลายไม้|woodpair|ลำโพงตั้งโต๊ะตู้ไม้ เสียงละเอียด
Kanto|ORA|desktop|9990|minimal|balanced|wired|compact|white|ขาว|pair|ลำโพงตั้งโต๊ะตัวจิ๋วเสียงคุณภาพ
Kanto|YU4|desktop|12990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงวางชั้นต่อแผ่นเสียงได้
Kanto|TUK|desktop|16900|minimal|balanced|wired|medium|white|ขาว|pair|ลำโพงวางชั้นพร้อมช่องต่อแผ่นเสียง
PreSonus|Eris 3.5|desktop|3990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงมอนิเตอร์ตัวเล็กยอดนิยม
PreSonus|Eris E3.5 BT|desktop|4990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงมอนิเตอร์ต่อบลูทูธได้
KRK|Rokit 5 G4|desktop|7490|minimal|bass|wired|medium|black|ดำ เหลือง|pair|ลำโพงมอนิเตอร์สตูดิโอ ดอกเหลืองเอกลักษณ์
Yamaha|HS5|desktop|7990|minimal|balanced|wired|medium|white|ขาว|pair|ลำโพงมอนิเตอร์สตูดิโอ เสียงตรง
JBL|104-BT|desktop|5990|minimal|balanced|wired|compact|black|ดำ|pair|ลำโพงมอนิเตอร์ตั้งโต๊ะ ต่อบลูทูธได้
Adam Audio|T5V|desktop|8990|minimal|balanced|wired|medium|black|ดำ|pair|ลำโพงมอนิเตอร์สตูดิโอจากเยอรมนี
Fluance|Ai41|desktop|9990|retro|balanced|wired|medium|wood|ลายไม้|woodpair|ลำโพงวางชั้นตู้ไม้ ต่อทีวีได้
Klipsch|R-41PM|desktop|11990|retro|balanced|wired|medium|black|ดำ|pair|ลำโพงวางชั้นพร้อมแอมป์ในตัว
Klipsch|ProMedia 2.1|desktop|4990|minimal|bass|wired|medium|black|ดำ|pair|ชุดลำโพงคอมพร้อมซับในตำนาน
Bose|Companion 20|desktop|9990|minimal|balanced|wired|compact|silver|เงิน|pair|ลำโพงคอมคู่พร้อมปุ่มควบคุม
Marshall|Woburn III|desktop|24990|retro|bass|multiroom|large|black|ดำ|retro|ลำโพงบ้านตัวใหญ่สุดของมาร์แชล
Marshall|Acton II|desktop|9990|retro|bass|multiroom|medium|cream|ครีม|retro|ลำโพงบ้านรุ่นก่อนหน้า สไตล์แอมป์
Sonos|Era 100|desktop|11900|minimal|balanced|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะวางชั้น ต่อทั้งบ้านได้
Sonos|Era 300|desktop|19900|minimal|surround|assistant|medium|black|ดำ|pebble|ลำโพงอัจฉริยะเสียงรอบทิศ
Apple|HomePod mini|desktop|3590|minimal|balanced|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะทรงกลม สั่งด้วย Siri
Apple|HomePod (2nd generation)|desktop|10900|minimal|surround|assistant|medium|white|ขาว|pebble|ลำโพงอัจฉริยะเสียงเต็มห้อง
Amazon|Echo Dot (5th Gen)|desktop|1990|minimal|vocal|assistant|compact|navy|น้ำเงินเข้ม|pebble|ลำโพงอัจฉริยะลูกกลม สั่งด้วยเสียง
Amazon|Echo (4th Gen)|desktop|3990|minimal|balanced|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะทรงกลมรุ่นใหญ่
Google|Nest Mini|desktop|1290|minimal|vocal|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะจิ๋ว สั่งงานด้วยเสียง
Google|Nest Audio|desktop|3490|minimal|balanced|assistant|compact|grey|เทา|pebble|ลำโพงอัจฉริยะเสียงดีขึ้น
Xiaomi|Smart Speaker|desktop|1490|minimal|vocal|assistant|compact|white|ขาว|pebble|ลำโพงอัจฉริยะราคาประหยัด
Bang & Olufsen|Beosound Balance|desktop|79900|minimal|surround|assistant|medium|wood|ลายไม้|pebble|ลำโพงอัจฉริยะระดับหรู ฐานไม้โอ๊ก
Samsung|HW-B450|theater|4490|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับ รุ่นเริ่มต้น
Samsung|HW-Q800D|theater|19990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos พร้อมซับ
Samsung|HW-Q990D|theater|39990|minimal|surround|surround|large|black|ดำ|barsub|ชุดซาวด์บาร์ตัวท็อป มีลำโพงหลัง
Samsung|HW-S61B|theater|11990|minimal|balanced|assistant|medium|white|ขาว|bar|ซาวด์บาร์ตัวเดียวดีไซน์เรียบ
Sony|HT-S100F|theater|2990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กราคาประหยัด
Sony|HT-S2000|theater|17990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos ตัวเดียว
Sony|HT-A5000|theater|29990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ระดับสูง เสียงรอบทิศ
Sony|HT-A7000|theater|39990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์ตัวท็อปของ Sony
Sony|HT-S700RF|theater|14990|minimal|surround|surround|large|black|ดำ|tower|ชุดโฮมเธียเตอร์ 5.1 ลำโพงหลังทรงสูง
Sony|BRAVIA Theater Bar 8|theater|29990|minimal|surround|surround|large|black|ดำ|bar|ซาวด์บาร์รุ่นใหม่ เสียงรอบทิศ
Sony|SS-CS3 (คู่)|theater|8990|retro|balanced|wired|large|black|ดำ|tower|ลำโพงตั้งพื้นคู่ใช้กับแอมป์
LG|S40Q|theater|3990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับราคาประหยัด
LG|SC9S|theater|24990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos เข้าคู่กับทีวี OLED
LG|S95QR|theater|39990|minimal|surround|surround|large|black|ดำ|barsub|ชุดซาวด์บาร์ 9.1.5 พร้อมลำโพงหลัง
JBL|Bar 1000|theater|39990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ถอดลำโพงหลังเป็นไร้สายได้
JBL|Bar 800|theater|29990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ Dolby Atmos ลำโพงหลังถอดได้
JBL|Bar 2.0 All-in-One|theater|4990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเดียวราคาเริ่มต้น
JBL|Cinema SB190|theater|7990|minimal|bass|surround|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับไร้สาย
Bose|Smart Ultra Soundbar|theater|32900|minimal|vocal|assistant|large|black|ดำ|bar|ซาวด์บาร์ตัวท็อป แยกเสียงพูดให้ชัด
Bose|Smart Soundbar 600|theater|19900|minimal|surround|assistant|medium|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos ไซซ์กลาง
Bose|Solo Soundbar Series II|theater|5990|minimal|vocal|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กเสียงพูดชัด
Sonos|Ray|theater|10900|minimal|balanced|surround|medium|white|ขาว|bar|ซาวด์บาร์ตัวเล็กของ Sonos
Sonos|Arc|theater|29900|minimal|surround|assistant|large|black|ดำ|bar|ซาวด์บาร์ Dolby Atmos รุ่นยอดนิยม
Yamaha|SR-C20A|theater|5990|minimal|vocal|surround|compact|black|ดำ|bar|ซาวด์บาร์ตัวจิ๋ว วางหน้าทีวีเล็ก
Yamaha|YAS-209|theater|12990|minimal|bass|assistant|large|black|ดำ|barsub|ซาวด์บาร์พร้อมซับไร้สาย สั่งด้วยเสียง
Yamaha|SR-X50A|theater|19990|minimal|surround|surround|large|black|ดำ|barsub|ซาวด์บาร์ True X ต่อลำโพงหลังได้
Yamaha|NS-F160 (คู่)|theater|19990|retro|balanced|wired|large|wood|ลายไม้|tower|ลำโพงตั้งพื้นคู่ตู้ไม้
Polk Audio|MagniFi Mini AX|theater|17990|minimal|surround|surround|medium|black|ดำ|barsub|ซาวด์บาร์ตัวเล็กพร้อมซับ เสียงใหญ่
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
Xiaomi|Mi TV Speaker|theater|2490|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ทีวีราคาประหยัด
Philips|TAB5105|theater|2990|minimal|balanced|surround|medium|black|ดำ|bar|ซาวด์บาร์ตัวเล็กเพิ่มเสียงทีวี
`
export const MORE_SPEAKER_COLORS = C
