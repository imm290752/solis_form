const CONFIG = {
  DRIVE_FOLDER_ID: '1IPzMtSO49D_puD0ucJkvj19n0fEhnvu2',
  NOTIFY_EMAIL: 'sales@solisenergy.co.th',
  TIME_ZONE: 'Asia/Bangkok',
  SHEET_NAME: 'คำขอประเมินติดตั้ง'
};

/**
 * รัน setupSolis() เพียงครั้งเดียวเพื่อสร้างชีตและบันทึก ID
 * จากนั้น Deploy > New deployment > Web app
 */
function setupSolis() {
  const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const ss = SpreadsheetApp.create('SOLIS ENERGY - แบบฟอร์มขอประเมิน');
  const file = DriveApp.getFileById(ss.getId());
  folder.addFile(file);
  try { DriveApp.getRootFolder().removeFile(file); } catch (err) {}

  const sheet = ss.getSheets()[0];
  sheet.setName(CONFIG.SHEET_NAME);
  const headers = [
    'วันที่ส่ง','เวลาส่ง','ชื่อ-นามสกุล','เบอร์โทรศัพท์','Google Maps',
    'ขนาดระบบที่ต้องการ','ชั้นที่ติดตั้งตู้ไฟ','รูปหน้าบ้าน','รูปหลังคา',
    'รูปหลังคาระบุตำแหน่งแผง','รูปตู้ไฟ','รูปบิลค่าไฟ',
    'หลักฐานการลงทะเบียน','สถานะ'
  ];
  sheet.getRange(1,1,1,headers.length).setValues([headers]);
  sheet.getRange(1,1,1,headers.length)
    .setBackground('#45264f').setFontColor('#ffffff').setFontWeight('bold')
    .setVerticalAlignment('middle').setWrap(true);
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1,40);
  const widths = [105,90,180,130,250,190,140,180,180,220,180,180,210,110];
  widths.forEach((width, i) => sheet.setColumnWidth(i + 1, width));
  PropertiesService.getScriptProperties().setProperty('SOLIS_SHEET_ID', ss.getId());
  Logger.log('Google Sheet: ' + ss.getUrl());
  return ss.getUrl();
}

function doGet() {
  return ContentService.createTextOutput('SOLIS ENERGY form endpoint is ready.');
}

function doPost(e) {
  try {
    if (!e || !e.parameter || !e.parameter.payload) {
      throw new Error('ไม่พบข้อมูลจากแบบฟอร์ม');
    }
    const data = JSON.parse(e.parameter.payload);
    validateSubmission_(data);

    const sheetId = PropertiesService.getScriptProperties().getProperty('SOLIS_SHEET_ID');
    if (!sheetId) throw new Error('ยังไม่ได้ตั้งค่าชีต กรุณารัน setupSolis() ก่อน');
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) throw new Error('ไม่พบชีต ' + CONFIG.SHEET_NAME);

    const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
    const photoLabels = {
      frontPhoto: 'รูปหน้าบ้าน',
      roofPhoto: 'รูปหลังคา',
      markedRoofPhoto: 'รูปหลังคาระบุตำแหน่งแผง',
      electricalPhoto: 'รูปตู้ไฟ',
      billPhoto: 'รูปบิลค่าไฟ',
      registrationProof: 'หลักฐานการลงทะเบียน'
    };
    // Save photos in Drive and put a phone-friendly link in the Sheet.
    // HYPERLINK avoids the IMAGE() external-URL #REF! issue in Sheets mobile.
    const imageLinks = {};
    Object.keys(photoLabels).forEach(key => {
      const upload = data.uploads[key];
      const bytes = Utilities.base64Decode(upload.data);
      const cleanName = String(upload.name || photoLabels[key]).replace(/[\\/:*?"<>|]/g, '_');
      const blob = Utilities.newBlob(bytes, upload.mimeType || 'image/jpeg', cleanName);
      const saved = folder.createFile(blob);
      saved.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const imageUrl = 'https://drive.google.com/file/d/' + saved.getId() + '/view';
      imageLinks[key] = '=HYPERLINK("' + imageUrl + '","เปิดดูรูป")';
    });

    const now = new Date();
    const date = Utilities.formatDate(now, CONFIG.TIME_ZONE, 'dd/MM/yyyy');
    const time = Utilities.formatDate(now, CONFIG.TIME_ZONE, 'HH:mm:ss');
    const row = [
      date, time, data.fullName, data.phone, data.mapLink, data.systemSize,
      data.electricalFloor,
      imageLinks.frontPhoto, imageLinks.roofPhoto,
      imageLinks.markedRoofPhoto, imageLinks.electricalPhoto,
      imageLinks.billPhoto, imageLinks.registrationProof, 'รอตรวจสอบ'
    ];
    const targetRow = sheet.getLastRow() + 1;
    sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
    sheet.setRowHeight(targetRow, 42);
    sheet.getRange(targetRow, 8, 1, 6).setHorizontalAlignment('center').setVerticalAlignment('middle').setFontColor('#45264f').setFontWeight('bold');

    const subject = 'มีคำขอประเมินติดตั้งโซลาร์เซลล์ใหม่ - ' + data.fullName;
    const body = [
      'มีลูกค้าส่งแบบฟอร์มขอประเมินติดตั้ง SOLIS ENERGY',
      '',
      'ชื่อ: ' + data.fullName,
      'โทรศัพท์: ' + data.phone,
      'Google Maps: ' + data.mapLink,
      'ขนาดระบบ: ' + data.systemSize,
      'ชั้นที่ติดตั้งตู้ไฟ: ' + data.electricalFloor,
      'สถานะ: รอตรวจสอบ',
      '',
      'เปิด Google Sheet: ' + SpreadsheetApp.openById(sheetId).getUrl()
    ].join('\\n');
    MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, subject, body);

    return resultPage_(true, 'ส่งข้อมูลเรียบร้อยแล้ว ขอบคุณที่สนใจ SOLIS ENERGY ทีมงานจะตรวจสอบและติดต่อกลับ');
  } catch (error) {
    console.error(error);
    return resultPage_(false, 'บันทึกข้อมูลไม่สำเร็จ: ' + error.message);
  }
}

function resultPage_(success, message) {
  const result = JSON.stringify({ type: 'SOLIS_RESULT', success: success, message: message })
    .replace(/</g, '\\u003c');
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' +
    '<script>parent.postMessage(' + result + ', "*");</script>' +
    '</body></html>';
  return HtmlService.createHtmlOutput(html);
}

function validateSubmission_(data) {
  const required = ['fullName','phone','mapLink','systemSize','electricalFloor','uploads'];
  required.forEach(key => { if (!data[key]) throw new Error('ข้อมูลไม่ครบ: ' + key); });
  const fileKeys = ['frontPhoto','roofPhoto','markedRoofPhoto','electricalPhoto','billPhoto','registrationProof'];
  fileKeys.forEach(key => {
    const item = data.uploads[key];
    if (!item || !item.data) throw new Error('ไม่มีไฟล์แนบ: ' + key);
  });
}
function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
}
