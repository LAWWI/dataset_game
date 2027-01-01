# Verdict · Room-decorating game dataset (dataset_game)

A room-decorating sim that collects which speakers people look at and buy. The player gets a new home with no spending
limit, decorates three areas (living room, bedroom, outside), and taps spots in each room to open an in-game shop.
Every product page opened and every purchase is logged; a speaker bought for the home = **Like**, a speaker opened but not bought = **History**, a speaker only seen in the list = **No**.
Built for the Verdict senior project (CE69-30). React 19 + TypeScript + Tailwind CSS v4 + Vite, data in Supabase.
This repository took over from `LAWWI/Data_set_web` (the MBTI quiz, app 1.x–2.7.0), which stays as it is with its own database.

## เกมแต่งบ้าน (app 3.13.0)
1. **ยินยอม** หน้าแรกมีคำชี้แจงวัตถุประสงค์ และขอบเขตข้อมูลและความเป็นส่วนตัว (ข้อความจากทีม 20 ธ.ค. 2026) แล้วตอบ **แบบสอบถามบุคลิกภาพ 12 ข้อ** (กลับมาใน 3.6.0, `src/game/mbti.ts`, `src/components/Profile.tsx`) ข้อละ 5 ระดับระหว่าง 2 ฝั่ง แกนละ 3 ข้อ (E–I, S–N, T–F, J–P) ไม่ใช่แบบทดสอบ MBTI® ทางการ
   แล้วตอบ **3 ข้อก่อนแต่งบ้าน** (`src/components/SpeakerUses.tsx`, `src/game/uses.ts`): ลำโพงแบบ A พกพา · B ตั้งโต๊ะ · C โฮมเธียเตอร์
   แต่ละแบบมีรูปจริงตัวอย่าง 2 รุ่น ถามว่า "จะเอาไปใช้ทำอะไร" (เลือกได้หลายข้อ หรือ "ไม่ใช้ลำโพงแบบนี้") และ "มีลำโพงแบบนี้ไหม" (มีอยู่แล้ว / ยังไม่มีแต่สนใจ / ไม่มีและไม่สนใจ)
2. **เข้าเกม** เลือกตัวละคร แล้วเดินในบ้านแบบไอโซเมตริก (`src/components/IsoRoom.tsx`, `src/game/layout.ts`) ทีละห้อง เดินผ่านประตูข้าง ๆ ไปห้องถัดไป
   แตะจุดที่เรืองแสงบนเฟอร์นิเจอร์ ตัวละครเดินไปที่จุดนั้นแล้วร้านเปิดขึ้นมา ของที่ซื้อเด้งขึ้นไปวางบนเฟอร์นิเจอร์
   มีดาว "ความน่าอยู่" ระดับบ้าน ภารกิจ เสียงประกอบ (ปิดได้) และงานฉลองขึ้นบ้านใหม่ตอนจบ (`src/game/score.ts`, `src/game/sfx.ts`)
   ดาวและภารกิจเป็นแค่ฟีดแบ็ก ไม่เปลี่ยนร้านหรือข้อมูลที่เก็บ และไม่มีภารกิจไหนพูดถึงสินค้าประเภทใด จึงไม่ชี้นำให้ซื้อลำโพง
3. **แต่งบ้าน 3 มุม** (`src/game/catalog.ts`): ห้องนั่งเล่น 5 จุด ห้องนอน 4 จุด นอกบ้าน 3 จุด
   - แตะจุดแล้วเข้า **Verdict Mall** ร้านค้าออนไลน์จำลองเต็มจอในเกม (`src/components/Shop.tsx`) ชื่อและหน้าตาเป็นของโปรเจกต์เอง ไม่ใช่ของร้านค้าจริงรายใด
     มีช่องค้นหา แท็บหมวดที่เข้ากับจุดนั้น ตัวกรองแบรนด์ เรียงราคา หน้าสินค้าพร้อมตารางสเปก และหน้าชำระเงิน (ที่อยู่จัดส่ง = จุดในบ้าน, ไม่ใช่เงินจริง)
   - **ร้านขายเฉพาะลำโพงที่มีรูปจริง** (catalog `real-v6`, 3.9.0): **131 รุ่น · พกพา 52 · ตั้งโต๊ะ 58 · โฮมเธียเตอร์ 21** (3.5.0 มี 57 รุ่น 3.8.0 เพิ่มอีก 30 รุ่น 3.9.0 เพิ่มอีก 44 รุ่น) (`SHOP_SPEAKERS` ใน `src/game/catalog.ts`)
     รุ่นที่ยังไม่มีรูปอยู่ในรายการด้านล่างเพื่อให้แถวเก่าอ่านได้ แต่ไม่ขึ้นในร้าน พอเติมรูปรุ่นไหน (Commons หรือไฟล์ใน `src/assets/products/`) รุ่นนั้นขึ้นร้านเอง
   - **รายการสินค้าจริงทุกหมวด รวม 568 ชิ้น**: แบรนด์และชื่อรุ่นจริง ลำโพง 254 รุ่น แบ่ง 3 แบบ **พกพา 89 · ตั้งโต๊ะ 96 · โฮมเธียเตอร์ 69**
     (48 รุ่นแรกมีสเปกละเอียดใน `src/game/products.ts` ที่เหลือเป็นแถวย่อใน `src/game/products-more.ts` สเปกทั่วไป: แบบ จุดเด่น ขนาด)
     โฮมเธียเตอร์มีทั้งซาวด์บาร์ ชุด 5.1 และลำโพงตั้งพื้น ส่วน "ตั้งโต๊ะ" รวมลำโพงคอม ลำโพงวางชั้น และลำโพงอัจฉริยะ มีชิปเลือกแบบ (เริ่มที่ทั้งหมด)
     ของแต่งบ้าน 9 หมวด รวม 304 ชิ้น หมวดละ 28–40 ชิ้น (`DECOR` และ `src/game/catalog-more.ts`)
     ใส่เฉพาะรุ่นที่มั่นใจว่ามีจริง บางรุ่นอาจเลิกขายหรือเปลี่ยนชื่อไปแล้ว
   - ทุกจุดที่วางลำโพงได้ (6 จุด) มีลำโพงที่มีรูปครบทุกรุ่น ลำดับสุ่มต่อคนต่อจุด ไม่ขึ้นกับคำตอบ รายการแสดงหน้าละ 12 ชิ้น กด **แสดงเพิ่ม** ดูต่อ
   - **รายละเอียดสินค้า (3.6.0)**: ลำโพงทุกรุ่นในร้านมีตารางสเปกละเอียดขึ้น (`src/game/speaker-details.ts`): การเชื่อมต่อ แบตเตอรี่ กันน้ำ สั่งงานด้วยเสียง จุดพิเศษ ปีที่ออกวางขาย และเหมาะกับการใช้งานแบบไหน
     สรุปจากสเปกที่ผู้ผลิตประกาศ ช่องที่ไม่แน่ใจเว้นไว้ ไม่ได้เช็กกับเว็บผู้ผลิตทีละรุ่น (JBL PartyBox 710 แก้จุดเด่นเป็นใช้ไฟบ้าน เพราะไม่มีแบตเตอรี่)
   - หน้าสินค้ามี **สินค้าที่คล้ายกัน** 4 ชิ้น (ลำโพงแบบเดียวกัน หรือหมวดเดียวกัน) กดเปิดดูต่อได้
   - ราคาเป็นราคาประมาณสำหรับในเกม ยังไม่ได้เช็กกับร้านจริง
   - **รูปสินค้า**: ลำโพง 87 จาก 210 รุ่นใช้รูปจริงจาก Wikimedia Commons (สัญญาอนุญาตเปิด CC0 / CC BY / CC BY-SA พร้อมเครดิต ดึงจาก Wikimedia ตอนเปิดหน้า ไม่ได้เก็บไฟล์ใน repo
     ดู `src/assets/products/commons.ts`) ตั้งแต่ 3.4.0 (catalog `real-v2`) เปลี่ยนรุ่นที่ไม่มีรูป 45 รุ่นเป็นรุ่นจริงที่มีรูปตรงรุ่นบน Commons แบบละเท่าเดิม
     (พกพา 59 · ตั้งโต๊ะ 65 · โฮมเธียเตอร์ 56) ชื่อ แบรนด์ และสเปกตรงกับรุ่นในรูป ราคาเป็นราคาเล่นโดยประมาณ บางรุ่นเลิกขายแล้ว รุ่นที่เหลือยังเป็นภาพวาดตามทรงและสีจริง (`src/components/ProductArt.tsx`)
   - **หารูปเพิ่มด้วย Openverse** (รันในเครื่องตัวเอง): `npx tsx scripts/openverse-photos.ts find` เขียน `photo-candidates.csv` (รูปที่ชื่อมีชื่อรุ่นตรง ๆ สูงสุด 3 รูปต่อรุ่น)
     เปิดดูทีละรูป ใส่ `y` ในช่อง approve เฉพาะรูปที่เป็นรุ่นนั้นจริง แล้วรัน `npx tsx scripts/openverse-photos.ts fetch` เพื่อดาวน์โหลดลง `src/assets/products/<ID>` และเติมเครดิตใน `credits.ts`
     ถ้าจะไม่ติดโควตา สมัครคีย์ฟรีของ Openverse แล้วตั้ง `OPENVERSE_CLIENT_ID` กับ `OPENVERSE_CLIENT_SECRET` เป็น environment variable ในเครื่อง (ห้าม commit)
     รูปจากเว็บผู้ผลิตหรือร้านค้ามีลิขสิทธิ์ ต้องขออนุญาตก่อนใช้
   - **ลำโพงเพิ่ม 30 รุ่น (3.8.0, catalog `real-v5`)**: เพิ่มรุ่นจริงใหม่ 30 รุ่นที่มีรูปตรงรุ่นบน Wikimedia Commons (สัญญาอนุญาตเปิดทุกรูป เปิดดูทีละรูปแล้ว) ของเดิมอยู่ครบไม่ได้แก้
   - **รูปจริงให้ของที่เป็นภาพวาด รอบ 1 ม.ค. (3.19.0, catalog `real-v15`)**: โคมไฟ Philips Hue Iris ได้รูปจริงจาก
     Wikimedia Commons (Mateus2019, CC BY-SA 4.0) ของที่ยังเป็นภาพวาดเหลือ 293 ชิ้น ส่วนใหญ่เป็น IKEA, Index Living Mall,
     HomePro และ Muji ที่ยังไม่มีรูปฟรีของรุ่นนั้นตรงๆ
   - **ปรับสินค้าให้สมดุล (3.18.0, catalog `real-v14`)**: ร้านขายของแต่งบ้านทุกชิ้นที่เป็นสินค้าจริงในแคตตาล็อก
     ไม่ใช่เฉพาะชิ้นที่มีรูปแล้ว ทุกหมวดจึงมี 31-58 ชิ้น ใกล้เคียงลำโพงแต่ละแบบ (35-77): โคมไฟ 58, ต้นไม้ 55, เก้าอี้สนาม 50,
     กลิ่นหอม 40, ไฟประดับ 40, แจกัน 39, นาฬิกา 38, ภาพติดผนัง 37, พรม 31 (รวม 388 ชิ้น จากเดิม 146) สินค้าที่มีรูปจริง
     ใช้ได้ฟรีจะโชว์รูป ส่วนสินค้าจริงที่มีแบรนด์แต่ยังหารูปฟรีไม่ได้ใช้ภาพวาดแทน ของไม่มีแบรนด์ขายเฉพาะชิ้นที่มีรูป
     - เพิ่มลำโพงตั้งพื้น 3 รุ่น (KEF Blade, KEF LS60 Wireless, Amphion Krypton3) โฮมเธียเตอร์ 32 → 35 และของแต่งบ้าน
       รูปจริง 11 ชิ้น (เทียน Mainstays, ธูปกำยาน, ตะเกียง Feuerhand 276, โคมกระดาษ, แจกัน Lalique Bacchantes,
       เก้าอี้ Fermob Bistro, เก้าอี้ผ้าใบ, ม้านั่งสวน 2 แบบ, เก้าอี้หวาย, เก้าอี้พลาสติกโมโนบล็อก) รูปจาก Wikimedia Commons
       สัญญาอนุญาตเปิด มีเครดิตในหน้าเครดิต
     - ไฟล์เทสต์ใหม่ `test/balance.test.ts` มี 8 ข้อ: (1) ทุกหมวดของแต่งบ้านมีอย่างน้อย 30 ชิ้น ใกล้ลำโพงแบบที่น้อยสุด
       (2) ลำโพงแบบที่น้อยที่สุดมีอย่างน้อย 45% ของแบบที่มากที่สุด (3) แต่ละห้องมีสินค้าอย่างน้อย 70% ของห้องที่มากที่สุด
       เป็นเกณฑ์ขั้นต่ำกันไม่ให้ห่างกว่านี้ (4) ของแต่งบ้านต้องมีไม่น้อยกว่าลำโพง (5) ทุกจุดวางของมีให้เลือกอย่างน้อย 30 ชิ้น
       (6) รูปจริงทุกรูปมีชื่อผู้ถ่ายและสัญญาอนุญาตเปิด (7) ของที่ไม่มีรูปต้องเป็นสินค้าจริงที่มีแบรนด์และสเปก ไม่ใช่ของสมมติ
       (8) ไม่มีสินค้าซ้ำ
   - **ของแต่งบ้านรูปจริงเพิ่ม 5 ชิ้น (3.17.0, catalog `real-v13`)**: โคมไฟ 3 (Flos Arco, Martinelli Luce Pipistrello, Louis Poulsen PH Artichoke) และเก้าอี้ 2 (Fritz Hansen Swan, Fritz Hansen Egg) ทุกรูปมาจาก Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว เครดิตท้ายเกม ของเดิมอยู่ครบไม่ได้แก้ ต่อจากชุดวันที่ 30 ธ.ค. (3.16.0) ร้านจึงมีลำโพงรูปจริง 167 รุ่น และของแต่งบ้านรูปจริง 83 ชิ้น ไม่ได้เปลี่ยนรูปแบบข้อมูลที่เก็บหรือฐานข้อมูล
   - **ลำโพงเพิ่ม 1 รุ่น + ของแต่งบ้านรูปจริง 6 ชิ้น (3.16.0, catalog `real-v12`)**: ลำโพงรุ่นจริงใหม่ Yamaha HS50M ของแต่งบ้านใหม่: โคมไฟห้อย 3 (Louis Poulsen PH5, Louis Poulsen PH Kontrast, &Tradition Flowerpot) แจกัน Rosenthal Don't Litter และนาฬิกา 2 (Sony Dream Machine ICF-CD831L, Westclox Baby Ben) ทุกรูปมาจาก Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว เครดิตท้ายเกม ของเดิมอยู่ครบไม่ได้แก้ ร้านจึงมีลำโพงรูปจริง 167 รุ่น (จาก 290) และของแต่งบ้านรูปจริง 78 ชิ้น ไม่ได้เปลี่ยนรูปแบบข้อมูลที่เก็บหรือฐานข้อมูล
   - **ลำโพงเพิ่ม 5 รุ่น + ของแต่งบ้านรูปจริง 17 ชิ้น (3.15.0, catalog `real-v11`)**: ลำโพงรุ่นจริงใหม่ Onkyo UWA-7ST, Teufel Ultima 40 Aktiv, Teufel Ultima 20, Monitor Audio Apex, Technics SB-K14 ของแต่งบ้านใหม่: โคมไฟ 5 (Artemide Tolomeo, Oluce Dogale, Kaiser Idell 6740, Metalarte Zen, Robert Sonneman) เก้าอี้ 7 (Eames DSS, Artemide Selene, Vitra Visavis, Origlia Aria, เก้าอี้โยก Takeshi Nii, Lübke Elios, Driade King Costes) และต้นไม้ในกระถาง 5 แบบ ทุกรูปมาจาก Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว เครดิตท้ายเกม ของเดิมอยู่ครบไม่ได้แก้ ร้านจึงมีลำโพงรูปจริง 166 รุ่น (จาก 289) และของแต่งบ้านรูปจริง 72 ชิ้น ไม่ได้เปลี่ยนรูปแบบข้อมูลที่เก็บหรือฐานข้อมูล
   - **เก็บบ้านที่ตั้งค่าและคะแนนบ้าน + ของแต่งบ้านรูปจริงเพิ่ม 7 ชิ้น (3.14.0, catalog `real-v10`)**: ฐานข้อมูลเพิ่ม 2 คอลัมน์ (`supabase/game/005_home_setup.sql`, เพิ่มอย่างเดียว ไม่แก้แถวเดิม) `home_setup` = แบบบ้าน สไตล์ ชุดสี ช่วงเวลา ไฟเปิด/ปิด และสีของแต่ละจุด, `home_stats` = คะแนน Comfort/Harmony/Luxury ตอนจบ โบนัสความเข้ากัน และสไตล์บ้านที่ได้ ไฟล์ CSV กว้างได้คอลัมน์ `home_type`, `home_theme`, `home_palette`, `home_mood`, `home_comfort`, `home_harmony`, `home_luxury`, `home_vibe` หน้ายินยอมบอกว่าเก็บส่วนนี้ด้วย (consent v8) ของแต่งบ้านรูปจริงใหม่: Kartell Bourgie, Kartell Take, Philips Hue Fugato, Braun ABW30, Casio IQ-44, Audio-Technica AT-LP120, Yamaha C30M (รูปเปิดดูทีละรูป สัญญาอนุญาตเปิด เครดิตท้ายเกม)
   - **หน้าตาเกมใหม่จาก PR #24 + สินค้าจริงครบ (3.13.0, catalog `real-v9`)**: ใช้งานจาก PR #24 (บ้านพิกเซลอาร์ต, Verdict Mall แบบใหม่, ค่าความน่าอยู่ Comfort/Harmony/Luxury ที่แสดงบนจอเท่านั้น, ตั้งค่าบ้านก่อนเริ่ม, เพลงประกอบ) เป็นฐาน แล้วรวมสินค้าจริงจาก PR #19, #20 และเทสต์ที่แก้ใน #21 เข้าไป ร้านยังมีลำโพงรูปจริง 161 รุ่นเท่าเดิม ไม่ได้เปลี่ยนรูปแบบข้อมูลที่เก็บ
   - **ลำโพงเพิ่ม 16 รุ่น (3.12.0, catalog `real-v9`)**: เพิ่มรุ่นจริงใหม่อีก 16 รุ่นที่มีรูปตรงรุ่นบน Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว (พกพา 4 · ตั้งโต๊ะ 5 · โฮมเธียเตอร์ 7) ของเดิมไม่ได้แก้ ลำโพงรูปจริงในร้านจึงเป็น 161 รุ่น (จาก 284) ของแต่งบ้านรอบนี้ไม่เจอรูปฟรีที่ตรงรุ่นเพิ่ม
   - **ลำโพงเพิ่ม 14 รุ่น (3.11.0, catalog `real-v8`)**: เพิ่มรุ่นจริงใหม่ 14 รุ่นที่มีรูปตรงรุ่นบน Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว (พกพา 2 · ตั้งโต๊ะ 9 · โฮมเธียเตอร์ 3) ของเดิมไม่ได้แก้ ลำโพงรูปจริงในร้านจึงเป็น 145 รุ่น (จาก 268) ของแต่งบ้านรอบนี้ไม่เจอรูปฟรีที่ตรงรุ่นเพิ่ม
   - **ของแต่งบ้านรูปจริงเพิ่ม 9 ชิ้น (3.10.0, catalog `real-v7`)**: ใส่รูปจริงให้ของแต่งบ้านที่มีอยู่แล้ว 9 ชิ้น (Artemide Tizio · Vitra Panton Chair · IKEA POÄNG · Yamaha F310 · Nanoleaf Shapes Hexagons · Nanoleaf Lines · Braun BC02 · Yankee Candle Large Jar · Iittala Aalto Vase) จาก Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว ไม่ได้แก้ชื่อหรือข้อมูลของเดิม ของแต่งบ้านรูปจริงในร้านจึงเป็น 48 ชิ้น (จาก 342) อีก 294 ชิ้นยังไม่มีรูปฟรีที่ตรงรุ่น (ส่วนใหญ่เป็น IKEA, Index Living Mall, HomePro, Muji และแบรนด์กลิ่นหอม) จึงยังไม่ขึ้นในร้าน
   - **ลำโพงเพิ่ม 44 รุ่น + ของแต่งบ้านรูปจริง 10 ชิ้น (3.9.0, catalog `real-v6`)**: ลำโพงรุ่นจริงใหม่ 44 รุ่น (พกพา 20 · ตั้งโต๊ะ 17 · โฮมเธียเตอร์ 7) ต้นไม้ในกระถาง 7 แบบ และนาฬิกาแขวนผนัง 3 แบบ ทุกรูปมาจาก Wikimedia Commons สัญญาอนุญาตเปิด เปิดดูทีละรูปแล้ว ของเดิมอยู่ครบไม่ได้แก้ ถ้าผู้เล่นเปิดดูร้านครบทุกหน้าในรอบเดียว ป้าย listed (No) บางส่วนอาจถูกตัดให้ไม่เกินขนาดคอลัมน์ ส่วนป้ายซื้อ (Yes) และเปิดดู (History) เก็บครบ
     พกพา 10 (เช่น JBL Pulse 3, UE Megaboom 4, Sony SRS-XB2) · ตั้งโต๊ะ 14 (เช่น Genelec 8010A, KRK Rokit 5, Amazon Echo Spot) · โฮมเธียเตอร์ 6 (เช่น Bose 901, Yamaha YSP-2200)
     แถวอยู่ท้าย `src/game/products-more.ts` รูปอยู่ท้าย `src/assets/products/commons.ts` รายละเอียดอยู่ท้าย `src/game/speaker-details.ts` (ใส่เฉพาะที่มั่นใจ ราคาเป็นราคาเล่น)
   - **ของแต่งบ้านรูปจริง (3.7.0, catalog `real-v4`)**: ร้านขายของแต่งบ้านเฉพาะชิ้นที่มีรูปจริงเหมือนลำโพง 29 ชิ้น 7 หมวด
     (โคมไฟ 5 · ต้นไม้ 4 · แจกัน 4 · กลิ่นหอม 4 · นาฬิกา 4 · ไฟประดับ 4 · เก้าอี้สนาม 4) รูปจาก Wikimedia Commons เปิดดูทีละรูปแล้วว่าเป็นสินค้าชิ้นนั้นจริง
     (`src/assets/products/commons-decor.ts`) ชิ้นที่รูปไม่บอกผู้ผลิตแสดงแบรนด์ว่า "ไม่ระบุแบรนด์" ไม่ตั้งแบรนด์ขึ้นเอง
     พรมและภาพ/ของแต่งผนังยังไม่มีรูปฟรีที่ใช้ได้ จึงเอาออกจากทุกจุด (ผนังขายนาฬิกา พื้นกลางห้องขายแจกันและกลิ่นหอม) ใส่รูปเองแล้วเพิ่มกลับได้
     ใส่รูปจริงเองได้: วางไฟล์ชื่อตามรหัสสินค้าใน `src/assets/products/` (เช่น `P-JBL-FLIP6.jpg`) แล้วใส่เครดิตใน `credits.ts` เกมจะใช้รูปนั้นแทนภาพวาดเอง
     และแสดงเครดิตใต้รูปในหน้าสินค้า กับในหน้าผล ดูขั้นตอนใน `src/assets/products/README.md` รายชื่อสินค้าพร้อมชื่อไฟล์ดาวน์โหลดได้จากหน้าผู้ดูแล
   - กด **ซื้อเลย** → หน้าชำระเงิน → **ยืนยันการสั่งซื้อ** ของจะไปอยู่ในห้องทันที ซื้อใหม่ที่จุดเดิม = เปลี่ยนแทนชิ้นเก่า มีปุ่ม **เอาออก**
   - **ไม่จำกัดงบ** (ตั้งแต่ 3.2.0) ซื้อชิ้นไหนก็ได้ เกมแสดงยอดซื้อรวมที่มุมจอ ในร้าน และหน้าชำระเงิน แล้วบันทึกไว้ใน `spent_thb`
4. **จบเกม** เมื่อแต่งครบมุมละอย่างน้อย 2 ชิ้น ใส่ช่วงอายุ (ไม่บังคับ) แล้วส่ง หน้าผลแสดงบ้านทั้ง 3 มุม ลำโพงในบ้าน และยอดซื้อรวม

### หน้าตาเกม
- ห้องวาดเองทั้งหมดแบบไดโอรามาไอโซเมตริก (`src/components/IsoRoom.tsx`): แสงแดดจากหน้าต่างตกบนพื้น พื้นไม้เป็นแผ่น ผนังลายวอลเปเปอร์กับบัวผนัง เงาใต้เฟอร์นิเจอร์ ผ้าม่าน พรม หมอน หนังสือ ต้นไม้ ไฟสวนเรืองแสง ก้อนเมฆ
- ของที่ซื้อวางในห้องด้วยภาพสินค้าเดียวกับในร้าน มีประกายตอนวาง
- ได้แรงบันดาลใจเรื่องบรรยากาศอบอุ่นจากเกมจำลองชีวิตทั่วไป แต่ภาพ ตัวละคร และหน้าจอเป็นของโปรเจกต์เองทั้งหมด

### ความพร้อมใช้งาน
- ร้านใช้คีย์บอร์ดได้ทั้งหมด: โฟกัสอยู่ในร้านขณะเปิด กด Esc ถอยทีละขั้น ปิดร้านแล้วโฟกัสกลับไปที่จุดเดิม
- บนมือถือ ปุ่มซื้อติดอยู่ล่างจอในหน้าสินค้า แอนิเมชันปิดเองเมื่อเครื่องตั้งค่าลดการเคลื่อนไหว
- ถ้าหน้าพัง จะเห็นข้อความและปุ่มโหลดใหม่แทนหน้าขาว (`ErrorBoundary`)
- หน้าผู้ดูแลและไลบรารีฐานข้อมูลโหลดเมื่อจำเป็นเท่านั้น
- `speaker_labels` ไม่เกินขนาดที่ฐานข้อมูลรับ: ถ้าคนเลื่อนดูลำโพงเยอะมาก จะตัดป้าย `listed` ล่าสุดออกก่อน ไม่ตัดการซื้อ การไปหน้าชำระเงิน หรือการเปิดดู (`fitLabels`)

### ข้อมูลที่เก็บ (ตาราง `game_dataset_responses`)
- `product_picks`: 1 รายการต่อการเปิดร้าน 1 ครั้ง `{round: จุด, kind: "shop", activity: มุม, tabs, shown, views: [{item, ms}], picked, brand, removed, search, filters, checkouts, ms, t}`
  - `search` คำที่พิมพ์ค้นหา (ไม่เกิน 10 คำ คำละ 40 ตัวอักษร) · `filters` เช่น `kind:portable`, `brand:JBL`, `sort:asc`, `more` (กดแสดงเพิ่ม) · `checkouts` สินค้าที่ไปถึงหน้าชำระเงิน
  - `shown` ทุกชิ้นที่ขึ้นบนจอจริง (หน้ารายการที่เปิดแล้ว และแถวสินค้าที่คล้ายกัน) ชิ้นที่ไม่เคยขึ้นจอไม่นับเป็น `listed`
- `speaker_labels`: 1 รายการต่อลำโพง 1 รุ่นต่อคน `{item, label, basis, brand, speaker_kind, room, position, viewed, views, checkout, ms, kept}`
  `round`/`room` คือจุดที่เกิดการตัดสินใจ (จุดที่ซื้อ ถ้าไม่ซื้อคือจุดที่ไปหน้าชำระเงิน แล้วจุดที่เปิดดูครั้งแรก แล้วจุดที่เห็นครั้งแรก) JSONL ไม่เอาลำโพงจากจุดเดียวกันมาเป็นประวัติ
  - **Yes (Like)** `bought` = ซื้อมาแต่งบ้าน (ซื้อแล้วภายหลังเปลี่ยนออกก็ยังเป็น Like ดูได้จาก `kept`)
  - **History** `viewed` = เปิดหน้าสินค้าแต่ไม่ซื้อ · `checkout` = ไปถึงหน้าชำระเงินแล้วถอย: เป็นประวัติที่ผู้เล่นดู ไม่ใช่ No (ตั้งแต่ 3.3.0)
  - **No** `listed` = เห็นแค่ในรายการ ไม่ได้เปิดดู
  ป้ายอ่านจาก `basis` เสมอ แถวที่บันทึกจาก 3.0–3.2 (ซึ่งเก็บ viewed เป็น "No") จึงออกมาเป็น History เหมือนกัน
- `mbti_type`, `axis_scores` (% ไปทางแต่ละขั้ว), `quiz_answers` (3.6.0) · CSV 1 แถวต่อคนมี `mbti_type`, `mbti_E` … `mbti_P`
- `rec_feedback` (3.6.0) **สินค้าแนะนำระหว่างเกม**: พอบ้านมีของครบ 3, 6 และ 9 ชิ้น และเคยเปิดดูหรือซื้อลำโพงแล้ว เกมขึ้นการ์ด "สินค้าที่คุณอาจสนใจ" 1 ชิ้น ให้กด **สนใจ / ไม่สนใจ** (`src/game/recommend.ts`)
  แต่ละการ์ดสุ่ม 50/50 ว่าเลือกจากประวัติ (`similar`: ใกล้กับลำโพงที่ซื้อหรือเปิดดูที่สุด ตามแบบ แบรนด์ เสียง สไตล์ ระดับราคา จุดเด่น ของที่ซื้อนับ 2 เท่า) หรือสุ่ม (`random` กลุ่มเปรียบเทียบ) ข้อความบนการ์ดเหมือนกันทั้งสองแบบ
  เลือกเฉพาะลำโพงที่ยังไม่เคยขึ้นจอของคนนั้น `{item, basis, from, answer: yes|no, placed, ms, t}` · CSV มี `rec_yes`, `rec_no`, `rec_similar_yes` ฯลฯ หน้าผู้ดูแลสรุปอัตราตอบสนใจแยกตามแบบ
  ต้องรัน `supabase/game/004_mbti_recs.sql` **ก่อน** 3.6.0 ขึ้นเว็บ
- `type_uses` (3.5.0) คำตอบ 3 ข้อก่อนแต่งบ้าน `{portable: {uses: [music|movie|game|work|party|outdoor|exercise|relax|karaoke|voice|none], own: have|want|no, ms}, desktop: …, theater: …}`
  CSV 1 แถวต่อคนแตกเป็น `uses_portable`, `own_portable` ฯลฯ ต้องรัน `supabase/game/003_type_uses.sql` **ก่อน** 3.5.0 ขึ้นเว็บ ไม่งั้นบันทึกไม่ได้
- `placed` ของที่อยู่ในบ้านตอนจบ, `spent_thb` (ยอดรวมของที่อยู่ในบ้าน ไม่จำกัดงบ), `shop_visits`, `speakers_viewed`, `speakers_bought`
- คอลัมน์ `speaker_*` บอกลักษณะลำโพงบนชั้นวางทีวี (หรือลำโพงตัวอื่นที่อยู่ในบ้าน) `speaker_type` = portable / desktop / theater
- คุณภาพ: `too_fast` (ทั้งเกมไม่ถึง 2 นาที หรือเปิดหน้าสินค้าเฉลี่ยไม่ถึง 1.5 วิ), `all_none` (ไม่ซื้ออะไรเลย)
- ไฟล์ export: CSV 1 แถวต่อคน (`speakers_liked`, `speakers_history`, `speakers_listed`), CSV การเปิดร้าน, CSV Like/History (คอลัมน์ `label`, `like`, `history`)
  และ JSONL แบบ TALLRec (ทีมเลือก 20 ธ.ค. 2026): ซื้อ = `Yes.` · เปิดดูไม่ซื้อ (History) = `No.` · ลำโพงที่เห็นแค่ในรายการไม่ใส่
  input = `User Preference` (ลำโพงที่ซื้อ) + `User Unpreference` (ลำโพงที่เปิดดูไม่ซื้อ) จากจุดอื่นของคนเดียวกันเท่านั้น ไม่มีบรรทัดบุคลิก
  ป้ายในฐานข้อมูลและ CSV ยังเป็น Like / History / No เหมือนเดิม
- 3.3.0 ไม่บันทึก `mbti_type`, `axis_scores`, `quiz_answers`, `budget_thb`, `attention_passed` แล้ว คอลัมน์เหล่านี้ลบได้ด้วย `supabase/game/002_drop_unused_columns.sql`
  (รันหลัง 3.3.0 ขึ้นเว็บแล้วเท่านั้น ไม่งั้นหน้าเว็บรุ่นเก่าที่ยังเปิดอยู่จะบันทึกไม่ได้)

### ฐานข้อมูล
เกมใช้โปรเจกต์ Supabase ของตัวเองชื่อ **dataset_game** (สร้าง 20 ธ.ค. 2026 ลงตารางจาก `supabase/game/001_game_dataset.sql` แล้ว) แยกจาก **verdict-dataset** ของเว็บเดิม
URL กับ publishable key อยู่ใน `.env.example` (ค่าสาธารณะ) ใส่ค่าเดียวกันเป็นตัวแปร `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` ของ Vercel (ห้ามติ๊ก Sensitive)
ตั้งรหัสผู้ดูแลครั้งเดียวใน SQL editor ของ Supabase ด้วย `select public.game_dataset_set_admin_key('รหัสยาวๆ');`
โปรเจกต์ฟรีของ Supabase จะถูกหยุดถ้าไม่มีการใช้งาน 7 วัน จึงควรมีงาน ping ทุกสัปดาห์เหมือนโปรเจกต์เดิม

## ประวัติ: เว็บแบบทดสอบ MBTI (app 1.x–2.7.0 ใน repo เดิม โค้ดส่วนนี้ไม่อยู่ใน repo นี้แล้ว)
ส่วนต่อจากนี้อธิบายเว็บรุ่นเดิมที่ repo `LAWWI/Data_set_web` เก็บไว้เป็นประวัติ โค้ดอ่านข้อมูลรุ่นเดิมยังอยู่ (`src/data/products.ts`, `src/lib/labels.ts`)

## เริ่มใช้งาน (ภาษาไทย)
1. ติดตั้งและรันบนเครื่อง
   ```bash
   npm install
   cp .env.example .env.local   # URL และ publishable key ของโปรเจกต์ Supabase verdict-dataset (เป็นค่าสาธารณะ)
   npm run dev                  # เปิดเว็บที่ http://localhost:5173
   npm test                     # รันเทสต์
   npm run build                # สร้างไฟล์เว็บไว้ใน dist/
   ```
2. ตั้งรหัสผู้ดูแลครั้งแรก: เปิด SQL editor ของโปรเจกต์ **verdict-dataset** ใน Supabase แล้วรัน
   `select public.mbti_dataset_set_admin_key('รหัสยาวๆ-ของคุณ');`
   จากนั้นเปิด `/#admin` บนเว็บแล้วใส่รหัสนี้ (ระบบเก็บแค่ค่า hash ไม่เก็บรหัสจริง)
3. ใส่ช่องทางติดต่อผู้ทำวิจัยใน `src/config.ts` (ค่า `CONTACT`) ก่อนเปิดให้คนทั่วไปทำ
4. โครงสร้างฐานข้อมูลทั้งชุดอยู่ที่ `supabase/schema_full.sql` (หรือ `supabase/migrations/` ตามลำดับ)
5. ขึ้นเว็บด้วย Vercel: ดูหัวข้อ "ตั้งค่า CI/CD ครั้งแรก" ด้านล่าง

### CI/CD ทำงานอย่างไร
ทุก Pull Request และทุกครั้งที่ merge เข้า `main` GitHub Actions (`.github/workflows/ci.yml`) จะรันตามลำดับนี้
1. **Lint and type check** (ESLint + TypeScript) และ **Tests** (ทุกเทสต์ + เทสต์โหมดเดโม ตาราง "Test results" ในหน้ารัน) รันพร้อมกัน
2. **Build** สร้างเว็บและเดโม ทำต่อเมื่อขั้นที่ 1 ผ่านทั้งคู่
3. **Deploy**: repo นี้ขึ้นเว็บผ่าน **การเชื่อม Git ของ Vercel** (ไม่ต้องใช้ secret) Vercel จะ build เองทุกครั้งที่ merge เข้า main (เว็บจริง) และทุก PR (เว็บตัวอย่าง)
   ขั้น Deploy ใน workflow จะข้ามตัวเองและผ่าน เมื่อไม่มี secret ของ Vercel

ruleset ของ main บังคับให้ PR ผ่าน Lint, Tests และ Build ก่อน merge จึงไม่มีโค้ดที่เทสต์ไม่ผ่านขึ้นเว็บจริง
(ถ้าอยากกลับไปให้ workflow deploy เองแทน: ใส่ secret 3 ตัวตามข้อ 1–3 ด้านล่าง และใส่ `"git": { "deploymentEnabled": false }` ใน `vercel.json`)
Dependabot (`.github/dependabot.yml`) จะเปิด PR อัปเดตแพ็กเกจและ action ทุกสัปดาห์ และต้องผ่าน CI เหมือนกัน
`.github/workflows/dependabot-auto-merge.yml` สั่ง auto-merge ให้เฉพาะ PR ของ Dependabot ที่เป็นอัปเดตย่อย (minor, patch)
GitHub จะ merge ให้ก็ต่อเมื่อเช็กที่บังคับในข้อ 5–6 ด้านล่างผ่านครบแล้วเท่านั้น อัปเดตเวอร์ชันใหญ่ (major) และ PR ที่คนเปิดยังต้อง merge เอง
การ merge แบบอัตโนมัติไม่สั่ง deploy เว็บจริงรอบใหม่ (GitHub ไม่รัน workflow ต่อจาก token ของ Actions) เว็บจริงจะอัปเดตตอน merge ครั้งถัดไปที่คนกดเอง

### ตั้งค่า CI/CD ครั้งแรก (ทำครั้งเดียว)
0. สร้างโปรเจกต์ Vercel ใหม่สำหรับ repo นี้ (เช่น `dataset-game`): Vercel → Add New → Project → Import `LAWWI/dataset_game`
   ใส่ Environment Variables 2 ตัวตามข้อ 4 ก่อนกด Deploy แค่นี้ก็ขึ้นเว็บได้แล้ว ข้อ 1–3 (secret) ไม่ต้องทำถ้าใช้การเชื่อม Git ของ Vercel
   โปรเจกต์ `data-set-web` เดิมปล่อยไว้ตามเดิม
1. สร้าง token: Vercel → รูปโปรไฟล์ → Account Settings → Tokens → Create Token (ตั้งชื่อเช่น `github-actions`, scope เลือกทีมของโปรเจกต์) → คัดลอกเก็บไว้
2. หา ID 2 ตัว
   - วิธีที่ 1: บนเครื่องรัน `npx vercel link` ในโฟลเดอร์โปรเจกต์ แล้วเปิด `.vercel/project.json` จะมี `orgId` และ `projectId` (โฟลเดอร์ `.vercel` ถูก ignore ไว้แล้ว ไม่ต้อง commit)
   - วิธีที่ 2: Vercel → โปรเจกต์ของ repo นี้ → Settings → General → **Project ID** และ Team Settings → General → **Team ID**
3. ใส่ secret 3 ตัวใน GitHub: repo → Settings → Secrets and variables → Actions → New repository secret
   - `VERCEL_TOKEN` = token จากข้อ 1
   - `VERCEL_ORG_ID` = orgId / Team ID
   - `VERCEL_PROJECT_ID` = projectId / Project ID
4. เช็กว่าใน Vercel → โปรเจกต์ → Settings → Environment Variables มี `VITE_SUPABASE_URL` และ `VITE_SUPABASE_PUBLISHABLE_KEY` ทั้ง Preview และ Production
   (ถ้าไม่มี workflow จะใช้ค่าสาธารณะจาก `.env.example` แทน)
   ห้ามติ๊ก **Sensitive** ที่ 2 ตัวนี้ (ค่าเป็นค่าสาธารณะอยู่แล้ว) ไม่งั้นเว็บที่ build ได้จะได้ค่า `[SENSITIVE]` แล้วต่อฐานข้อมูลไม่ได้
5. กัน merge โค้ดที่เทสต์ไม่ผ่าน: GitHub repo → Settings → Rules → Rulesets → New branch ruleset (หรือ Branches → Add branch protection rule)
   - Target: branch `main`
   - เปิด **Require a pull request before merging**
   - เปิด **Require status checks to pass** แล้วเพิ่ม `Lint and type check`, `Tests`, `Build`
   - จำนวน approval ที่บังคับ (Required approvals) ให้เป็น 0 ไม่งั้น auto-merge ของ Dependabot จะรอไปตลอด
   - ถ้าต้องการกดอนุมัติก่อนขึ้นเว็บจริง: Settings → Environments → `production` → Required reviewers ใส่ชื่อตัวเอง
6. เปิด auto-merge: GitHub repo → Settings → General → หัวข้อ Pull Requests → ติ๊ก **Allow auto-merge**
   (ถ้าไม่มีกฎในข้อ 5 GitHub จะ merge ทันทีโดยไม่รอเทสต์ จึงต้องทำข้อ 5 ก่อน)
   ข้อนี้ใช้ทั้งบอทของ Dependabot และ PR เล็ก ๆ ที่ Claude ตั้ง auto-merge ให้ (แก้คำ หน้าตา บั๊กเล็ก) PR ที่แตะโครงข้อมูล label การ export หรือ CI/CD ยังรอคน merge เอง

ก่อนใส่ secret ขั้น Deploy จะแดงพร้อมข้อความว่าขาด secret ตัวไหน ขั้นอื่นไม่กระทบ

### รอบการปรับเว็บ
ได้ฟีดแบ็กมา → แก้บน branch ใหม่ → เปิด Pull Request → รอ CI/CD เขียวทั้งหมดและลองเว็บตัวอย่าง → merge → เว็บจริงอัปเดตเอง
ถ้ามีเทสต์ไหนไม่ผ่าน PR จะขึ้นกากบาทแดง ห้าม merge จนกว่าจะแก้

ห้าม commit รหัสผู้ดูแล, service-role key หรือรหัสผ่านใดๆ ลงใน repo นี้ ค่า URL และ publishable key ของ Supabase ใส่ได้เพราะเป็นค่าสาธารณะ

## Flow (app 2.7.0)
1. Consent screen (Thai, PDPA): what is collected and why; 18+ and consent boxes. Nothing is saved before the end.
   About 8–10 minutes in all.
2. Eight activities, each told as a small story: **แต่งบ้านหลังใหม่**, **จัดมุมทำงาน**, **ทำอาหารมื้อเย็น**,
   **ทริปแคมป์ปิ้ง**, **วันออกกำลังกาย**, **วันหยุดริมทะเล**, **คืนเล่นเกม**, **ปาร์ตี้ที่บ้านเพื่อน**.
   - Personality (asked directly): 48 items, 12 per dichotomy, each a 5-point scale between two opposite behaviours
     that fit the activity (`src/data/questions.ts`). Every activity covers all four dichotomies (8 items in home,
     desk, trip and party; 4 in kitchen, workout, beach and game). Half the items put E/S/T/J on the left, half on
     the right. Not an official MBTI® test.
   - Picks (`src/data/products.ts`): nothing asks about music. **แต่งบ้านหลังใหม่** (2.5.0, widened in 2.6.0) is split into one step per
     kind of accessory, and each step shows only that kind: wall colour (`home_wall`), lamp (`home_light`), plant
     (`home_plant`), wall decor (`home_art`, the guitar for the wall is here), **speaker** (`home_speaker`, kind
     `speaker`: since 2.6.0 all 6 speaker types, one living-room model of each, pick one or "none") and scent (`home_scent`). Each non-speaker home step offers 8 options (2.6.0). The other six activities with speakers
     keep a mixed scene where the person picks one thing to bring or place, and speakers are only some of the things on offer:

     | Scene step | Other things on screen | Speakers |
     |---|---|---|
     | `home_speaker` (speakers only, one of each type) | none | 6 |
     | `desk_finish` | wireless charger, desk pad, monitor stand, note board (or noise-cancelling headphones *) | 3 |
     | `kitchen_gadget` | air fryer, coffee maker, knife set + one tool for the menu picked † | 2 |
     | `trip_gear` (by the campfire) | lantern, e-reader, film camera, hammock, card game (or guitar *) | 2 |
     | `beach_pack` | cooler, swim ring (or ukulele *), mat and umbrella + one thing for the beach picked † | 3 |
     | `game_setup` | controller, gaming chair, LED lights (or gaming headset *), mini fridge | 3 |
     | `party_bring` (what you bring to a friend's party) | board game, snack platter, instant camera, balloons (or karaoke mic *) | 4 |

     The workout step shows **no speaker** (nobody carries one to work out). Its gear follows the workout picked †
     (running shoes for a runner, goggles for a swimmer, a helmet for a cyclist…) and always holds one audio item
     (sport earbuds, pool earbuds or open-ear earbuds), which works as a plain music signal.

     **Where speakers can show** is set by hand per model in `SPEAKER_SCENES`, checked against each name, type and
     size: a kitchen speaker only in the kitchen, a pool speaker only at the beach, computer speakers only on a desk or
     a gaming corner, big party speakers never on a desk or in the kitchen. A test enforces these rules.
     Speakers in a scene are always of at least two types, so a pick shows which type wins. 23 different models per
     person, none shown twice.

     **Linked steps (†)**: the step builds on an earlier pick and says so ("ต่อจากที่คุณเลือก …"): kitchen tool ←
     menu, workout gear ← workout, beach item ← beach, gaming corner ← game genre, party item ← party lights.
     **Music items (\*)**: once earlier picks show an interest in music (at least two of: a speaker picked over other things (the
     speaker-only home step does not count, since everyone chooses one there), the guitar,
     headphones, earbuds…; one stray click is not enough), one ordinary item in the later scene is swapped for a music item. The speakers and the number of
     options stay the same. The **speakers are drawn at random up front and never depend on any answer**, so who sees
     which speaker is not steered by what they picked; only the things around the speakers change.
     Each pick records `built_on` (the earlier pick it followed) and `music` (whether the music item was swapped in);
     labels carry `music` too, and every export has a `music_variant` column.

     The other steps are plain taste picks (wall colour, desk light, desk item, menu, shoes, bag, workout, beach,
     game genre, party food and lights) plus the attention check in the trip (pick "ขวดน้ำ").
   - Every round's option order is shuffled per person (linked items in a fixed random order per person, so a step
     looks the same if the person goes back to it).
   - Picks are **not** used to score the type, so the type and the speaker choices stay independent for training.
3. Optional age range → one row saved to `public.mbti_dataset_responses` → result page (type + style picks).
   The `speaker_*` columns describe the speaker placed beside the TV, or else the first speaker picked anywhere,
   or stay empty when the person never picked a speaker. In a scene, a picked speaker's `picked_value` is its type.

Labels per speaker shown: **Yes** = picked; **No** with basis `not_picked` (another speaker won), `none_of_these`
(the person pressed "ไม่ถูกใจสักอัน") or `other_item` (a non-speaker thing won: the weakest No, left out of the
clean JSONL). Rows saved by app 2.2.0, 2.1.0 and 1.0.0 keep their own round ids and stay usable in every export.

No name, email or phone is collected. `respondent_id` is a random id kept in the visitor's browser.

## Run it
```bash
npm install
cp .env.example .env.local   # Supabase URL + publishable key (public values)
npm run dev                  # http://localhost:5173
npm run build                # static site in dist/ (deploy to Vercel, Netlify, GitHub Pages...)
```

## Database
The dataset lives in its own Supabase project **verdict-dataset** (ref `adpdbcfclyutseigjpzk`, Singapore, free plan), separate from the main
Verdict system database. Run the migrations below in order on that project (already applied).
`supabase/migrations/001_mbti_dataset.sql` creates the table, RLS (visitors can only INSERT, nobody can read through the API),
an admin export function and a public count function. It is separate from Verdict's existing tables.
`002_speaker_like_labels.sql` adds `speaker_labels` (jsonb) and `catalog_version`.
`003_quality_flags.sql` adds `attention_passed`, `median_pick_ms`, `fast_rounds`, `none_rounds`, `quality_flags`, `quality_ok`.

## Data quality
- Every round that shows speakers has a "none of these" button. Picking it labels every speaker in that round No (`basis = none_of_these`).
- No speaker model is shown twice to the same person (23 different models out of 60 in catalog `spk-v4`: 10 each of portable,
  smart, bookshelf, party, soundbar and desktop speakers, with price, size and colour variety).
- **No brands since 2.7.0.** Speaker cards show no brand any more, so a pick reflects the speaker itself (type, look, sound, price),
  not brand familiarity. The `brand` fields and columns are kept and stay empty for 2.7.0 rows, so older rows still read the same.
- **Brands (2.4.0–2.6.x only, catalog `spk-v4`).** In those versions every speaker card showed a real brand. Each model lists 2–4 brands that really sell that
  kind of speaker at about that price and look (`SPEAKER_BRANDS` in `src/data/products.ts`); for each person one of them is drawn at
  random, never from an answer. So one model is seen under different brands across people, and brand is not tied one-to-one to
  type, sound or price: the data can separate liking a brand from liking the rest of the card. Other items carry no brand.
  The brand shown is saved in the pick (`brand`), in every label (`brand`), in the labels CSV (`brand` column), in the picks CSV
  (`picked_brand`) and in the JSONL text (`"JBL portable speaker, …"`, plus `meta.brand`). Rows from before 2.4.0 have no brand.
  The admin page has a brand table (shown, picked, like rate).
- One attention-check round (`trip_check`) asks the person to pick the water bottle; `attention_passed` records the result.
- Time per round and per item page is kept (`ms`). Flags: `failed_attention`, `too_fast` (median pick under 1.5 s, 4+ picks
  under 1 s, whole visit under 120 s, or median item page under 4 s), `same_position` (same spot every round), `all_none`,
  `straight_line` (all personality answers the same). `quality_ok` is true only with no flag. Nothing is dropped.
- Rows saved by app 1.0.0 (catalog `spk-v2`) and 2.1.0 stay in the table; the exports read every version.
- Each label carries `basis`: picked / not_picked / none_of_these / other_item (a non-speaker was picked in a mixed round, the weakest No).

## Like / Not Like labels (implicit)
Nobody is asked "do you like this?" or anything about music. In every scene that shows speakers, the speaker the person
picks is labelled **Yes** and every other speaker shown in that scene is **No**. Labels are saved per item in
`speaker_labels` as `{round, kind, item, label, basis, ms, music?, brand?}`. Each person gives 21 speaker labels, up to 7 Yes (one per step with speakers).
In a scene a person may pick a non-speaker thing such as the guitar or the headset, which makes the speakers there No (`basis = other_item`).
Music lovers see a music item beside the speakers in five scenes, so their `other_item` share can be higher: compare
or split by `music_variant` when training, and the clean JSONL drops `other_item` labels anyway.
In the TALLRec JSONL, the liked/not-liked history for a target speaker comes only from the person's **other** rounds,
so the answer for the target can't be read from the other speakers shown next to it.

## See and export the data
1. Set the admin password once in the SQL editor of the **verdict-dataset** project:
   ```sql
   select public.mbti_dataset_set_admin_key('choose-a-long-password');
   ```
2. Open `/#admin` on the site, enter the password.
3. Buttons: **CSV (1 row per person)** with type, % per pole, `item_h1`..`item_p8` (1–5), older `v1_q*` answers, speaker columns, pick per round, age, device, duration;
   **CSV picks (1 row per round)** for model training (round, picked, position shown, time to pick, `built_on`, `music_variant`);
   **JSONL TALLRec (Yes/No)** one line per labelled speaker with `instruction`, `input` (MBTI, liked and not-liked speakers
   from the same person, target speaker) and `output` `Yes.`/`No.`; **CSV Like/Not Like** one row per labelled speaker. All exports carry the quality columns.
   **JSONL clean set** keeps only `quality_ok` responses and drops `other_item` labels.

Or export straight from Supabase → Table editor → `mbti_dataset_responses` → Export CSV.

## Quality dashboard (admin page)
The admin page shows charts computed live from the loaded rows (`src/lib/stats.ts`, `src/components/Analytics.tsx`):
respondents, % passing the quality rules and the attention check, each flag, kept vs filtered, Yes/No ratio overall and in the clean set,
where labels come from, time per round, which card position was picked (should be near 25% each), MBTI spread, how often each speaker
was shown and liked, device and age. With no rows it shows an empty state. "Copy summary" gives plain text for the report.

## Edit before sharing
`src/config.ts`: put a contact in `CONTACT` so people can ask to delete their answer (shown on the consent page).
Questions: `src/data/questions.ts`. Products: `src/data/products.ts`. Type texts: `src/data/types.ts`.

## Tests and CI
`npm test` runs every test (jsdom): the whole participant flow (consent → 8 activities → saved row), the admin page and its exports
(including the JSONL leak check), quality flags and scoring (3000 random draws), the dashboard stats, and rows from the older version.
`npm run test:demo` runs the demo-mode flow.

`.github/workflows/ci.yml` (CI/CD) runs on every pull request to `main` and every push to `main`:
`lint` (ESLint + `tsc -b`) and `test` (each test listed, demo test, a **Test results** table, JUnit artifact) in parallel →
`build` (site + demo, uploaded as an artifact) → `deploy-preview` on pull requests / `deploy-production` on `main`,
using the Vercel CLI (`vercel pull` → `vercel build` → `vercel deploy --prebuilt`) with the GitHub environments `preview` and `production`.
Deploy needs the secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`; `vercel.json` turns off Vercel's own Git deploys.
Stale pull-request runs are cancelled; runs on `main` are never cancelled. Dependabot updates npm packages and actions weekly.

## Demo mode
`npm run build:demo` builds into `dist-demo/` with `VITE_DEMO=1` (from `.env.demo`): no Supabase calls, answers stay in the
browser (localStorage), a "เดโม" label shows, and `/#admin` opens without a password. A private demo copy was published on claude.ai (Dec 12, 2026).
