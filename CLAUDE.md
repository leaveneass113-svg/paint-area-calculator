# สรุปโปรเจคและหลักการทำงาน (ภาพรวม)

โปรเจคนี้เป็นเว็บแอปที่ใช้ React สำหรับ frontend และ Node/Express (รันด้วย `server.ts`) สำหรับ backend จุดประสงค์หลักคือรับแปลนหรือมิติห้องจากผู้ใช้ วิเคราะห์ขนาดพื้นที่ผนัง/เพดาน แล้วคำนวณวัสดุที่ต้องใช้ (พื้นที่ทาสี ฯลฯ) เพื่อแสดงสรุปและตารางข้อมูล

เอนจินการวิเคราะห์หลักอยู่ในไฟล์ `src/planAnalysis.ts` ซึ่งแปลงข้อมูลมิติเป็นรายการห้องและคำนวณพื้นที่; ส่วนช่วยเหลือและประเภทข้อมูลอยู่ใน `src/types.ts` และ `src/utils.ts`.

## สถาปัตยกรรม (สั้นๆ)

- Frontend (SPA): `src/`
	- `main.tsx` / `App.tsx` : จุดเริ่มต้นของแอปและการจัดเส้นทาง / state หลัก
	- `components/` : คอมโพเนนต์ UI สำคัญเช่น `UploadFloorPlan.tsx`, `RoomCard.tsx`, `DimensionTable.tsx`, `SummaryPanel.tsx`
	- หน้าที่: รับอินพุต (อัพโหลดรูป/JSON หรือกรอกมิติ), แสดงรายการห้อง, ให้ผู้ใช้ปรับแก้ค่า และร้องขอการวิเคราะห์ถ้าจำเป็น

- Backend (server.ts):
	- ให้ endpoint สำหรับการอัพโหลด/วิเคราะห์ (เช่น `/analyze`), จัดการไฟล์ด้วย `multer` ถ้าเป็น upload, เรียกใช้โมดูลวิเคราะห์ (ถ้ามี) และส่งผลลัพธ์กลับเป็น JSON

- Shared logic:
	- `src/planAnalysis.ts` : ฟังก์ชันวิเคราะห์ (สร้าง fallback rooms, คำนวณพื้นที่ผนัง/เพดาน, สรุปพื้นที่ทาสี)
	- `src/utils.ts` : ฟังก์ชันย่อยทั่วไป (เช่น การแปลงหน่วย, การจัดรูปแบบผลลัพธ์)
	- `src/types.ts` : คำจำกัดความชนิดข้อมูล (Room, Dimension, AnalysisResult)

## การไหลของข้อมูล (Data Flow)

1. ผู้ใช้อัพโหลดแปลน หรือกรอกมิติผ่านคอมโพเนนต์ `UploadFloorPlan`.
2. ข้อมูลถูกส่งไปยัง frontend state แล้วอาจถูกส่งไปยัง backend ผ่าน HTTP POST (endpoint `/analyze`) หรือวิเคราะห์ในฝั่ง client โดยตรง (เรียก `planAnalysis` บน client)
3. ฟังก์ชันวิเคราะห์จะ:
	 - ตรวจสอบความสมบูรณ์ของข้อมูล (กรองมิติที่หาย) และสร้าง fallback หากจำเป็น (`createFallbackRooms` ในเทสต์)
	 - คำนวณพื้นที่ผนังและพื้นที่ทาสีสำหรับแต่ละห้อง (พิจารณาขนาดประตู/หน้าต่าง ถ้ามี)
	 - สรุปข้อมูลรวม (total area, area per coat, จำนวนถังสีโดยประมาณ หากสูตรมี)
4. ผลลัพธ์จะถูกส่งกลับเป็น JSON แล้ว `SummaryPanel` และ `DimensionTable` จะแสดงรายละเอียด

## คอมโพเนนต์สำคัญ (สรุป)

- `UploadFloorPlan.tsx` : UI อัพโหลดและ parser เบื้องต้น (อาจรองรับภาพหรือ JSON)
- `RoomCard.tsx` : แสดงข้อมูลห้องแต่ละห้อง พร้อมปุ่มแก้ไขมิติ
- `DimensionTable.tsx` : ตารางมิติและการคำนวณต่อห้อง
- `SummaryPanel.tsx` : สรุปผลรวมและตัวเลขที่สำคัญสำหรับการสั่งซื้อวัสดุ

## การทดสอบ

- เทสต์ปัจจุบันอยู่ที่ `tests/planAnalysis.test.ts` ซึ่งทดสอบฟังก์ชัน `createFallbackRooms` และพฤติกรรมการสร้างรายการห้อง
- รันด้วย: `npm test` (เรียก `node --import tsx --test tests/**/*.test.ts`)

## การรันและบิลด์

- พัฒนา: `npm run dev` (ใช้ `tsx server.ts` และ Vite dev server)
- สร้าง production: `npm run build` (Vite build + esbuild bundle server)
- รันทดสอบ: `npm test`

## ข้อเสนอปรับปรุงและการขยายระบบ

- เพิ่ม API ตรวจสอบความถูกต้องของแปลน (schema validation) ก่อนวิเคราะห์
- ย้าย logic การวิเคราะห์ไปไว้ในไลบรารีเดียวที่ใช้ร่วม client/server ได้สะดวก
- เพิ่มการคำนวณวัสดุแบบละเอียด (จำนวนสีตามความหนา/จำนวนชั้น, มาร์กเกอร์ตกแต่ง)
- เพิ่มชุดเทสต์ครอบคลุม `planAnalysis` และ UI interaction (Jest + React Testing Library)
- ตั้งค่า CI (GitHub Actions) รันทดสอบและ build อัตโนมัติ

## Notes

- โค้ดส่วนใหญ่เน้นการคำนวณมิติและการแสดงผลบน UI; หากมีตัวอย่างแปลน (JSON) จะช่วยปรับเทสต์และ parser ให้แม่นยำขึ้น

---

อัปเดตโดยอัตโนมัติ: 2026-07-14

## รายละเอียดเชิงเทคนิค (ฟังก์ชันสำคัญและพฤติกรรม)

1) `src/planAnalysis.ts`
	- `createFallbackRooms()` — คืนค่าอาร์เรย์ของ `RoomData` ตัวอย่างเมื่อการวิเคราะห์ AI ไม่สำเร็จหรือยังไม่มีข้อมูลจากผู้ใช้

2) `src/utils.ts` — ฟังก์ชันช่วยคำนวณ
	- `generateId()` : สร้าง id สั้นๆ แบบสุ่มสำหรับรายการ UI
	- `calculateItemArea(item: DimensionItem)` : คำนวณพื้นที่ของรายการ (width * height * quantity * sides)
	- `calculateTotalArea(items: DimensionItem[])` : ผลรวมพื้นที่สำหรับรายการหลายชิ้น
	- `getRoomWallArea(room: RoomData)` : คำนวณพื้นที่ผนังของห้อง
		 - ถ้า `calculationMode === 'perimeter'` จะใช้ `perimeters` (perimeter * height) และคูณ 2 ถ้า `paintSide === 'both'`
		 - ถ้า `calculationMode === 'wall'` จะใช้ `walls` (width * height * qty * sides)
		 - ถ้า `walls` ว่าง จะ fallback ไปใช้ `perimeters` ถ้ามี
	- `getRoomNetArea(room: RoomData)` : คืนพื้นที่สุทธิ = พื้นที่ผนัง - พื้นที่หักลบ(ประตู/หน้าต่าง) + พื้นที่ฝ้า (ถ้า `includeCeiling`)
		 - ฝ้า: ใช้ `ceilingArea` ถ้ามี, หรือประมาณจาก `perimeters` หากไม่มีค่า explicit
	- `getProjectTotalArea(rooms: RoomData[])` : ผลรวมพื้นที่สุทธิของทุกห้อง

3) `server.ts` (backend)
	- Endpoint: `POST /api/analyze-plan` (multipart form field `planImage`)
	- พฤติกรรมโดยย่อ:
		- ถ้าไม่มีไฟล์: คืน 400
		- ถ้าไม่มี `GEMINI_API_KEY` หรือ AI ล้มเหลว: ใช้ `createFallbackRooms()` แล้วคืนค่า
		- ถ้ามี API key: ส่งรูปไปให้ Google GenAI เพื่อขอ JSON ตาม schema ที่กำหนด
		- พยายาม strip code fences แล้ว parse JSON จาก response.text
		- หาก parse ไม่สำเร็จหรือเกิดข้อผิดพลาด จะ fallback เป็น `createFallbackRooms()`

4) Frontend components ที่สำคัญ
	- `UploadFloorPlan.tsx`:
		- รับไฟล์รูป, แสดง preview, ส่ง `FormData` ไปยัง `/api/analyze-plan`
		- ตรวจสอบ `Content-Type` ของ response เป็น JSON แล้วแปลงรายการห้องโดยเติม `id` ให้ครบก่อนเรียก `onPlanAnalyzed`
		- จัดการสถานะ `isUploading`, `error`, `preview`
	- `RoomCard.tsx`:
		- แสดง UI สำหรับแก้ไข `RoomData` (สลับ `calculationMode`, เพิ่ม/แก้ไข/ลบ walls, perimeters, deductions)
		- คำนวณและแสดง `wallArea`, `deductionArea`, `netArea` โดยเรียก `utils`
	- `DimensionTable.tsx`:
		- Generic table สำหรับรายการมิติ (ผนังหรือส่วนหักลบ)
		- ใช้ `calculateItemArea` และ `calculateTotalArea` เพื่อแสดงผลรวม
	- `SummaryPanel.tsx`:
		- คำนวณพื้นที่รวมโปรเจค (เรียก `getProjectTotalArea`)
		- ให้ผู้ใช้สลับเป็น `auto` (ดึงจากห้อง) หรือ `manual` (กรอกเอง)
		- คำนวณจำนวนถังสีโดยใช้ `coverage` และ `coats`

## ตัวอย่าง JSON ที่ API คาดหวัง (ตัวอย่างหนึ่งห้อง)

```
[
	{
		"name": "ห้องนอน",
		"calculationMode": "wall",
		"paintSide": "interior",
		"includeCeiling": true,
		"ceilingArea": "12.0",
		"perimeters": [],
		"walls": [
			{ "name": "ผนังด้านหน้า", "width": "3.6", "height": "2.8", "quantity": "1", "sides": "2" }
		],
		"deductions": [
			{ "name": "ประตู", "width": "0.9", "height": "2.0", "quantity": "1", "sides": "1" }
		]
	}
]
```

## ทิปการขยาย/ทดสอบ
- เพิ่มเทสต์สำหรับ `src/utils.ts` (เช่น ฟังก์ชัน `getRoomNetArea`, `getRoomWallArea`) โดยให้ตัวอย่าง `RoomData` หลายรูปแบบ (wall vs perimeter, มี/ไม่มี deductions, includeCeiling true/false)
- สร้างตัวอย่างแปลน JSON และเพิ่มเทสต์ end-to-end ที่ mock fetch ของ `/api/analyze-plan` เพื่อให้ `UploadFloorPlan` สามารถทดสอบได้โดยไม่เรียก AI
- ตั้งค่า GitHub Actions สำหรับ workflow: checkout, setup-node, install deps, run `npm run lint`, `npm test`, และ `npm run build`

