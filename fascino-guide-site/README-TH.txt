FASCINO PHARMACIST GUIDE — คู่มือติดตั้ง (Cloudflare Workers Free)

สิ่งที่ต้องมี:
- บัญชี Cloudflare
- ติดตั้ง Node.js (LTS) จาก https://nodejs.org/
- แตกไฟล์ ZIP นี้ลงในโฟลเดอร์บนคอมพิวเตอร์

ขั้นตอน:
1) เปิด https://dash.cloudflare.com/ แล้วสมัคร/เข้าสู่ระบบ
2) เปิด Terminal / PowerShell ในโฟลเดอร์นี้
3) รัน: npx wrangler login
   จากนั้นอนุญาตให้ Wrangler เชื่อมต่อบัญชี Cloudflare ใน browser
4) Deploy ครั้งแรกเพื่อสร้าง Worker:
   npx wrangler deploy
5) ตั้งรหัสผ่านที่พนักงานทุกคนจะใช้ (อย่าใส่รหัสผ่านในไฟล์ HTML)
   รัน: npx wrangler secret put SITE_PASSWORD
   แล้วพิมพ์รหัสผ่านเมื่อระบบถาม
6) สร้าง secret สำหรับเซ็น session โดยใช้ข้อความสุ่มยาว ๆ อย่างน้อย 32 ตัวอักษร
   รัน: npx wrangler secret put SESSION_SECRET
   แล้ววางข้อความสุ่ม
   การเพิ่ม secret จะอัปเดต Worker ให้โดยอัตโนมัติ
7) เปิด URL ลงท้ายด้วย .workers.dev ที่ได้จากการ deploy แล้วส่งลิงก์ให้พนักงานได้เลย

ระบบจะจำการเข้าสู่ระบบ 7 วันบนอุปกรณ์/เบราว์เซอร์นั้น จากนั้นต้อง Login ใหม่
การออกจากระบบ: เปิด /logout ต่อท้าย URL เว็บไซต์
เปลี่ยนรหัสผ่าน: รัน npx wrangler secret put SITE_PASSWORD แล้ว deploy/อัปเดต secret ตามขั้นตอนของ Cloudflare

หมายเหตุ:
- ใช้ Workers Free ได้ภายในโควตาปัจจุบัน; Cloudflare ระบุ 100,000 requests/วันสำหรับ Workers Free และ static asset requests ฟรี/ไม่จำกัด แต่ request ที่เข้า Worker มีโควตา
- ระบบรหัสผ่านร่วมกันเหมาะกับการจำกัดการเข้าถึงทั่วไป ไม่ใช่ระบบยืนยันตัวตนรายบุคคล และผู้ที่ได้รับรหัสผ่านสามารถส่งต่อได้
- เก็บรหัสผ่านและ SESSION_SECRET ไว้เป็นความลับ ห้ามส่งในแชตกลุ่มหรือใส่ไว้ใน HTML
