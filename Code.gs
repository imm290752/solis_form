const CONFIG = {
  SPREADSHEET_ID: 'ใส่_GOOGLE_SHEET_ID',
  DRIVE_FOLDER_ID: 'ใส่_GOOGLE_DRIVE_FOLDER_ID',
  NOTIFY_EMAIL: 'sales@solisenergy.co.th'
};

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
    const links = {};
    ['frontPhoto','roofPhoto','markedRoofPhoto','electricPanelPhoto','billPhoto','registrationPhoto'].forEach(key => {
      const f = data[key];
      if (f && f.data) {
        const blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.mimeType || 'application/octet-stream', f.name || key);
        const file = folder.createFile(blob);
        links[key] = file.getUrl();
      } else links[key] = '';
    });
    const now = new Date();
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName('ข้อมูลลูกค้า') || ss.insertSheet('ข้อมูลลูกค้า');
    if (sheet.getLastRow() === 0) sheet.appendRow(['วันที่ส่ง','เวลาส่ง','ชื่อ–นามสกุล','เบอร์โทร','พิกัด Google Maps','ขนาดระบบ','ชั้นที่ตั้งตู้ไฟ','รูปหน้าบ้าน','รูปหลังคา','รูปหลังคาวงตำแหน่ง','รูปตู้ไฟ','รูปบิลค่าไฟ','ภาพลงทะเบียน','สถานะ']);
    const date = Utilities.formatDate(now, 'Asia/Bangkok', 'dd/MM/yyyy');
    const time = Utilities.formatDate(now, 'Asia/Bangkok', 'HH:mm:ss');
    sheet.appendRow([date,time,data.fullName||'',data.phone||'',data.mapUrl||'',data.systemSize||'ให้บริษัทประเมิน',data.panelFloor||'',links.frontPhoto,links.roofPhoto,links.markedRoofPhoto,links.electricPanelPhoto,links.billPhoto,links.registrationPhoto,'รอตรวจสอบ']);
    MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, 'มีลูกค้าส่งข้อมูลประเมินติดตั้ง SOLIS ENERGY', 
      'มีข้อมูลลูกค้าใหม่\nชื่อ: '+(data.fullName||'-')+'\nโทร: '+(data.phone||'-')+'\nวันที่: '+date+' เวลา: '+time+'\nขนาดระบบ: '+(data.systemSize||'ให้บริษัทประเมิน')+'\nชีต: '+ss.getUrl());
    return json({ok:true});
  } catch(err) { return json({ok:false,message:String(err)}); }
}
function json(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
