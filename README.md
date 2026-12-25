# 🏡 Claude Agent Village

หมู่บ้านที่แสดงว่า agent ของ Claude Code กำลังทำอะไรอยู่ มี 5 ธีมให้สลับ: 🎄 หมู่บ้านคริสต์มาส (เอลฟ์กับซานต้า), 🍳 ครัวร้านอาหาร, 🛶 ตลาดน้ำ, 🚀 สถานีอวกาศ (3D) และ 🪐 นักสำรวจดวงดาว (3D)

*A little village that visualises what your Claude Code agents are doing. Display-only, runs entirely on your own machine.*

![Claude Agent Village: Christmas village, restaurant kitchen and Thai floating market themes (demo mode)](docs/demo.gif)

## ทำอะไรได้บ้าง

- **🔴 Live**: เห็น session ของ Claude Code จริง (Desktop / terminal / IDE) เป็นตัวละครในฉาก เดินไปจุดต่างๆ ตามเครื่องมือที่ใช้ (อ่านไฟล์, แก้ไฟล์, รันคำสั่ง, ค้นเว็บ ฯลฯ)
- **Agent Activity**: ดูว่าคุณพิมพ์อะไร Claude ใช้เครื่องมืออะไร และตอบว่าอะไร (ย่อสั้น) มีปุ่ม 🙈 ซ่อนข้อความก่อนแคปหน้าจอ
- **🎲 จำลอง**: ข้อมูลสุ่มในหน้าเว็บ ไว้ดูเล่น ไม่เกี่ยวกับ Claude เลย
- หัวหน้า (ซานต้า / หัวหน้าเชฟ / ป้าแดง / ผู้บัญชาการสถานี / กัปตันยานแม่) ตรวจงานทุกชิ้น ทักทาย agent ใหม่ และเดินตรวจตอนว่าง

## 🛶 ตลาดน้ำ

![Floating Market theme: vendors paddling between the stalls, the raft and the dispatch dock (demo mode)](docs/market-hd.gif)

![Floating Market](docs/market-hd.jpg)

- แม่ค้า พ่อค้า และหลาน (sub-agent) มีท่าของตัวเอง: พายเรือ ทำงาน (ห่อผลไม้ใส่ใบตอง) ชูใบสั่งของรออนุมัติ และทำผลไม้หล่นตอนเกิด error
- สีเสื้อเปลี่ยนตาม agent แต่ละตัว
- ฉากทั้งหมดวาดใหม่: น้ำ แพพักรองาน บ้านริมตลิ่ง แผงผลไม้ เรือหางยาว ท่าเรือ ป่า และพื้นไม้

## 🎄 หมู่บ้านคริสต์มาส

![Christmas Village theme: elves walking between the workshops, Santa at his desk and the sleigh at the delivery zone (demo mode)](docs/christmas-hd.gif)

![Christmas Village](docs/christmas-hd.jpg)

- เอลฟ์ (agent) มีท่าของตัวเอง: เดิน ทำงาน (ตอกรถไฟของเล่น) โบกจดหมายรอซานต้าอนุมัติ และทำของเล่นพังตอนเกิด error ส่วน sub-agent เป็นเอลฟ์ตัวเล็ก
- ซานต้ายืนที่โต๊ะ ประทับตราตอนอนุมัติ โบกมือทักทาย และเดินตรวจงาน
- สีเสื้อเอลฟ์เปลี่ยนตาม agent แต่ละตัว
- ฉากวาดใหม่: อาคารทั้ง 5 หลัง ต้นคริสต์มาส เลื่อนกับกวางเรนเดียร์ (ของขวัญบนเลื่อนเพิ่มตามงานที่เสร็จ) ตุ๊กตาหิมะ เสาไฟ ม้านั่ง ตู้จดหมาย กองไฟ บ่อน้ำแข็ง และพื้นลานส่งงาน

## 🍳 ครัวร้านอาหาร

![Restaurant Kitchen theme: cooks working at the stations, the head chef at the pass and finished plates on the service hatch (demo mode)](docs/kitchen-hd.gif)

![Restaurant Kitchen](docs/kitchen-hd.jpg)

- พ่อครัว (agent) มีท่าของตัวเอง: เดิน ทำงาน (ผัดผักในกระทะ) ยกจานให้หัวหน้าเชฟชิมตอนรออนุมัติ และไฟลุกกระทะตอนเกิด error ส่วน sub-agent เป็นลูกมือตัวเล็ก
- หัวหน้าเชฟยืนหลังเคาน์เตอร์ ชิมอาหารตอนอนุมัติ ยกมือเรียกพ่อครัว และเดินตรวจครัว
- สีผ้ากันเปื้อนเปลี่ยนตาม agent แต่ละตัว
- จานที่ทำเสร็จจะวางเรียงบนช่องส่งอาหารตามงานที่เสร็จ

## 🚀 สถานีอวกาศ (3D)

![Space Station theme: astronauts at work in six rooms around the command hub, with Jupiter behind (demo mode)](docs/space.jpg)

- ฉาก 3 มิติจริง: ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อซูม คลิกจุดสีด้านล่างเพื่อหันไปดูดวงอาทิตย์หรือดาวเคราะห์ทั้ง 8 ดวง (ขนาดและระยะไม่ตรงสัดส่วนจริง)
- นักบินอวกาศ (agent) เดินตามทางเชื่อมไปห้องต่างๆ ยกมือรอผู้บัญชาการอนุมัติ และขนกล่องไปลานจรวดตอนส่งงาน ครบ 5 กล่องจรวดออก
- ไฟขอบห้องบอกสถานะ: สว่างขึ้นเมื่อมีคนทำงาน แดงเมื่อเกิด error และศูนย์กลางเป็นสีเหลืองเมื่อมีงานรออนุมัติ
- วาดไม่เกิน 30 เฟรมต่อวินาที และลดความละเอียดเองเมื่อเครื่องไม่ไหว ถ้าเครื่องเปิด 3D ไม่ได้ จะเห็นแผนผังสถานีแบบ 2D แทน

## 🪐 นักสำรวจดวงดาว (3D)

![Planet Explorers theme: a mothership surrounded by six small planets, astronauts flying between them in pods (demo mode)](docs/explore.jpg)

- ยานแม่อยู่ตรงกลาง รอบๆ มีดาว 6 ดวง: 🌳 ดาวป่า (อ่านไฟล์), 💎 ดาวคริสตัล (แก้ไฟล์), 🌋 ดาวภูเขาไฟ (รันคำสั่ง), 🏛️ ดาวทะเลทราย (ค้นเว็บ), 📡 ดวงจันทร์ (รับงานใหม่) และ ❄️ ดาวน้ำแข็ง (ส่งงาน)
- นักสำรวจ (agent) ขับยานเล็กบินไปลงดาวตามเครื่องมือที่ใช้ แล้วเดินไปทำงาน ส่วน sub-agent เป็นหุ่นยนต์บินได้ เวลารออนุมัติจะบินกลับมาหากัปตันบนยานแม่
- ดาวที่มีงานเสร็จจะค่อยๆ เติบโตขึ้น ดูได้จากวงแหวนรอบปุ่มด้านล่าง
- ตอนเกิด error ดาวภูเขาไฟจะปะทุ ดาวอื่นจะโดนดาวตก ส่งงานครบ 5 กล่องจรวดออก
- ลากเพื่อหมุน เลื่อนล้อเมาส์เพื่อซูม คลิกปุ่มด้านล่างเพื่อบินไปดูแต่ละดาว (ปุ่มแรก = กลับมุมรวม)
- จำกัดเฟรมและลดความละเอียดเองแบบเดียวกับสถานีอวกาศ ถ้าเครื่องเปิด 3D ไม่ได้ จะเห็นแผนที่แบบ 2D แทน

## ความปลอดภัยและค่าใช้จ่าย

- **ไม่เสียเงินเพิ่ม ไม่กิน usage**: หน้านี้ไม่เรียก Claude เลย hook เป็นแค่ `command` ที่ส่งสรุปเหตุการณ์มาให้หน้าเว็บ (ไม่ใช้ hook แบบ `prompt` หรือ `agent`) และไม่พิมพ์อะไรกลับเข้า context ของ Claude
- **ข้อมูลไม่ออกนอกเครื่อง**: เซิร์ฟเวอร์ฟังแค่ `127.0.0.1` (พอร์ต 5179 ถ้าไม่ได้เปลี่ยน) hook ส่งไปที่ `127.0.0.1` เท่านั้น
- **โปรแกรมอื่นปลอม event ไม่ได้**: `install.js` สร้าง token สุ่มไว้ใน `~/.claude/agent-village/config.json` hook ส่ง token นี้มาทุกครั้ง และเซิร์ฟเวอร์ไม่รับ event ที่ไม่มี token (ถ้าอัปเดตมาจากเวอร์ชันเก่า ให้รัน `node install.js` อีกครั้ง)
- **ไม่อ่าน token หรือรหัสผ่าน**: อ่านแค่อีเมลบัญชีกับประเภทบัญชีจาก `~/.claude.json` เพื่อแสดง (ปิดบางส่วนไว้)
- **ส่งไปเท่าที่จำเป็น**: ชื่อเครื่องมือ, ชื่อไฟล์ (ไม่ใช่เนื้อหา), 120 ตัวอักษรแรกของ prompt, 150 ตัวอักษรแรกของคำตอบ ไม่ส่งเนื้อหาไฟล์, diff หรือผลลัพธ์คำสั่ง
- **ไม่เก็บลงดิสก์**: ประวัติอยู่ในหน่วยความจำ ปิดเซิร์ฟเวอร์แล้วหายหมด
- ถ้าไม่ได้เปิดเซิร์ฟเวอร์ Claude ก็ใช้งานได้ปกติ hook แค่ส่งไม่ถึงแล้วเงียบไป

## ติดตั้ง

ต้องมี [Node.js](https://nodejs.org) 18 ขึ้นไป ไม่ต้อง `npm install` (ไม่มี dependency)

```bash
git clone <url ของ repo นี้>
cd claude-agent-village
node install.js
```

`install.js` จะ backup `~/.claude/settings.json` ก่อน แล้วคัดลอก `hooks/` ไปไว้ที่ `~/.claude/agent-village` และลงทะเบียน hook (ถ้ามี status line เดิมอยู่แล้วจะไม่แตะ)

## ใช้งาน

- **Windows**: ดับเบิลคลิก `start.bat` เปิดหน้าต่างค้างไว้ระหว่างใช้ ปิดหน้าต่าง = หยุด
- **ทุกระบบ**: `npm start` แล้วเปิด <http://localhost:5179>

### เปลี่ยนพอร์ต

ถ้ามีโปรแกรมอื่นใช้พอร์ต 5179 อยู่ (ขึ้น `EADDRINUSE`) ให้เลือกพอร์ตใหม่ แล้วเปิด `start.bat` ใหม่:

```
node install.js --port 15179
```

พอร์ตจะถูกเก็บไว้ที่ `~/.claude/agent-village/config.json` ทั้งเซิร์ฟเวอร์และ hook อ่านจากไฟล์เดียวกัน ถ้าจะกลับไปใช้พอร์ตเดิมก็รัน `node install.js --port 5179`

## ถอนการติดตั้ง

```bash
node install.js --remove
```

ลบ hook และ status line ของ Agent Village ออกจาก settings และลบไฟล์ใน `~/.claude/agent-village`

## หมายเหตุ

- % โควต้า 5 ชั่วโมง / 7 วัน มาจาก status line ซึ่งทำงานเฉพาะตอนใช้ `claude` ใน terminal (Claude Desktop ไม่ส่งตัวเลขนี้)

## โครงสร้าง

```
index.html          หน้าเว็บ
js/engine.js        ตัวละคร, โหมด Live/จำลอง, activity log
js/pixel.js         ตัวช่วยวาดภาพด้วยโค้ด + ระบบธีม
js/sprites.js       โหลดและวาดภาพสไปรต์
themes/<ธีม>.js              จุดต่างๆ คำพูด และส่วนที่วาดด้วยโค้ด
themes/<ธีม>-sprite.js       ตัวละครและฉากที่ใช้ภาพ
themes/space-3d.js          ฉาก 3D ของสถานีอวกาศ
themes/explore-3d.js        ฉาก 3D ของนักสำรวจดวงดาว
themes/crew-3d.js           นักบินอวกาศและตัวช่วยที่ธีม 3D ใช้ร่วมกัน
js/lib/             Three.js 0.188 (โหลดเฉพาะธีม 3D)
assets/sprites/<ธีม>/        ภาพของแต่ละธีม (ต้นฉบับ: src/<ตัวละคร>/ และ src/scene/)
tools/build-sprites.py      แปลงภาพต้นฉบับเป็นสไปรต์: python tools/build-sprites.py [ธีม]
server.js           เซิร์ฟเวอร์ local (127.0.0.1, พอร์ตตาม port.js)
port.js             เลือกพอร์ต: PORT env > config.json > 5179
hooks/hook.js       hook ที่ส่งสรุปเหตุการณ์มาที่เซิร์ฟเวอร์
hooks/statusline.js status line (terminal เท่านั้น)
install.js          ติดตั้ง / ถอน hook
start.bat           ดับเบิลคลิกเพื่อเปิด (Windows)
```

## ที่มาของภาพ

- ตัวละครและฉากของธีมคริสต์มาส ครัว และตลาดน้ำ **สร้างด้วย AI (Google Gemini)** ไม่ได้วาดด้วยมือ
  แล้วแปลงด้วย `tools/build-sprites.py` (ตัดพื้นหลัง ย่อขนาด ลดสี เปลี่ยนสีเสื้อตาม agent)
  ภาพต้นฉบับจาก Gemini เก็บไว้ใน `assets/sprites/<ธีม>/src/`
- ส่วนที่ขยับและของชิ้นเล็กวาดด้วยโค้ด เช่น น้ำและคลื่น หิมะ แสงไฟ ไฟบนเตา และไอน้ำ (`themes/*.js`) ถ้าภาพไหนโหลดไม่ได้ จะเห็นแบบที่วาดด้วยโค้ดแทน

- ธีมสถานีอวกาศและนักสำรวจดวงดาวสร้างด้วยโค้ดทั้งหมด (`themes/*-3d.js`) ใช้ไลบรารี [Three.js](https://threejs.org) (MIT, `js/lib/LICENSE-three.txt`)

## License

MIT สำหรับโค้ด ภาพที่สร้างด้วย AI ใน `assets/sprites/` อาจไม่มีลิขสิทธิ์คุ้มครองในบางประเทศ
ใช้ได้ภายใต้[เงื่อนไขของ Google](https://policies.google.com/terms) และ[นโยบายการใช้ Generative AI](https://policies.google.com/terms/generative-ai/use-policy)
