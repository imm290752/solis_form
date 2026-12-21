SOLIS ENERGY — เว็บไซต์ใหม่ (ชุดเริ่มต้น)

ไฟล์
- index.html: หน้าเว็บฟอร์มรับข้อมูลลูกค้า รองรับมือถือ
- Code.gs: Google Apps Script สำหรับรับข้อมูล, บันทึกรูปใน Drive, เพิ่มแถวใน Sheets และส่งอีเมลแจ้งเตือน

การเชื่อมต่อที่ยังต้องทำในบัญชี Google ของบริษัท
1. สร้าง Google Sheet และคัดลอก Spreadsheet ID ไปใส่ใน CONFIG.SPREADSHEET_ID
2. สร้างโฟลเดอร์ Google Drive และคัดลอก Folder ID ไปใส่ใน CONFIG.DRIVE_FOLDER_ID
3. ไปที่ script.google.com สร้างโปรเจกต์ วาง Code.gs แล้ว Deploy > New deployment > Web app
   Execute as: Me; Who has access: Anyone (หรือกำหนดตามนโยบายบริษัท)
4. อนุญาตสิทธิ์ Sheets, Drive และ Mail เมื่อ Google ขอ
5. นำ URL ของ Web App ไปแทนค่า ENDPOINT ใน index.html
6. โฮสต์ index.html บนบริการเว็บไซต์ที่บริษัทเลือก

วันที่และเวลาถูกสร้างฝั่ง Apps Script ตอนรับคำขอ และจัดรูปแบบตาม Asia/Bangkok
หมายเหตุ: การเชื่อมต่อ Google และเผยแพร่เว็บยังไม่ถูกดำเนินการ เพราะต้องใช้บัญชีและการอนุญาตของเจ้าของบริษัท
