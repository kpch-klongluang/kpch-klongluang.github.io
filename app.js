const API_URL = 'https://script.google.com/macros/s/AKfycbwuuQeFT7Ikjcr4GeTrwdY_7I4hJ-Ksgs4dWWYV1us8lOe02233vtOgv0TTyPwgM9Vu/exec';
const GARUDA_URL = 'garuda.png';
window.GARUDA_URL = GARUDA_URL;

let SYSTEM_CONFIG = {
  site_title: 'ระบบ กพช. ออนไลน์',
  site_subtitle: 'สกร.ระดับอำเภอคลองหลวง',
  school_name: 'ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง',
  school_phone: '02 524 0645',
  director_name: 'นางทัศดาพร ลองชัย',
  registrar_name: '',
  comm_1_name: 'นายเกียรติศักดิ์  หมั่นอุตส่าห์',
  comm_2_name: 'นายไชยพัฒน์  นัยเนตร',
  comm_3_name: 'นางสาวนิศารัตน์  ดอนปัญญาไพร',
  doc_no_prefix: 'ศธ 07058.02/',
  default_advisor_pos: 'บรรณารักษ์ / ครูประจำกลุ่ม',
  default_teacher_opinion: 'เป็นกิจกรรมที่มีประโยชน์ต่อนักศึกษา ได้รับการพัฒนาตนเอง ในด้านการคิด การกระทำ และการฝึกบันทึก เพื่อเป็นการพัฒนาตนเอง ในการดำเนินชีวิต',
  default_material: 'หนังสือ / อุปกรณ์การทำกิจกรรม',
  default_labor: 'นักศึกษา ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง',
  default_term: '2/2569',
  default_hours: 25,
  terms_list: ['1/2569', '2/2569', '1/2570', '2/2570', '1/2571', '2/2571'],
  levels_list: ['ประถมศึกษา', 'มัธยมศึกษาตอนต้น', 'มัธยมศึกษาตอนปลาย'],
  roles_list: ['ประธาน', 'รองประธาน', 'เหรัญญิก', 'ผู้ช่วยเหรัญญิก', 'เลขานุการ'],
  eval_questions: [
    'ท่านคิดว่า กิจกรรม กพช. มีประโยชน์เพียงใด',
    'ท่านได้รับความรู้เกี่ยวกับโครงสร้างและประโยชน์ของ กพช. ระดับใด',
    'ท่านมีความรู้ในเรื่องแนวทางการพัฒนาตนเอง ครอบครัว ชุมชน สังคมในระดับใด',
    'ท่านได้รับความรู้เกี่ยวกับกระบวนการกลุ่มในระดับใด',
    'ท่านได้รับความรู้ในเรื่องกระบวนการคิดเป็น ทำเป็น แก้ปัญหาเป็น และการนำไปใช้ในการดำเนินชีวิตในระดับใด',
    'ท่านได้รับความรู้ในเรื่องการประสานเครือข่ายในระดับใด',
    'ท่านได้รับความรู้ในเรื่องการเป็นผู้นำผู้ตามในระดับใด',
    'ท่านมีความรู้ในเรื่องการวางแผน และประโยชน์ของการวางแผนในระดับใด',
    'ท่านมีความรู้ในเรื่องมนุษยสัมพันธ์ในระดับใด',
    'ท่านได้รับความรู้ในเรื่องการเขียนโครงการในระดับใด'
  ],
  print_layout_config: null
};

let SCHOOL_NAME_TH = SYSTEM_CONFIG.school_name;
let SCHOOL_NAME = SYSTEM_CONFIG.school_name;
let DIRECTOR_NAME = SYSTEM_CONFIG.director_name;
let COMM_1_NAME = SYSTEM_CONFIG.comm_1_name;
let COMM_2_NAME = SYSTEM_CONFIG.comm_2_name;
let COMM_3_NAME = SYSTEM_CONFIG.comm_3_name;
let EVAL_QUESTIONS_12 = [...SYSTEM_CONFIG.eval_questions];

let PUBLIC_CATEGORIES = [];
let PUBLIC_LOCATIONS = [];
let PUBLIC_TEACHERS = [];
let CURRENT_USER = null;
let CURRENT_TOKEN = localStorage.getItem('kpch_token') || '';
let REGISTRAR_NAME = '';
let CURRENT_CONFIG_VERSION = '';
let DASHBOARD_DATA = {
  submissions: [],
  requests12: [],
  users: [],
  categories: [],
  locations: [],
  system_config: null,
  logs: [],
  trash12: [],
  trashSubs: [],
  maintenance: null,
  doc_templates_admin: null,
  announcement: null
};
let CURRENT_STATUS_DATA = { approvals12: [], submissions: [] };
let ACTIVE_PUBLIC_TAB = 'pre12';
let ACTIVE_TEACHER_TAB = 'subs';
let ACTIVE_ADMIN_TAB = 'subs';
let SELECTED_SUBMIT_IMAGES = [];
let SELECTED_STUDENT_EDIT_IMAGES = [];
let SELECTED_ADMIN_EDIT_IMAGES = [];
let DOC56_ITEMS = [];
let DOC57_ITEMS = [];
let DOC_TEMPLATES_READY = { has_memo56: false, has_memo46: false };
let MAINT_POLL_TIMER = null;

window.getKPCHCurrentUser = () => CURRENT_USER;

function formatThaiDateWithLabel(dateInput) {
  const months = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  if (!dateInput) return '......เดือน............พ.ศ.........';
  const parts = String(dateInput).split(' ')[0].split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d) && months[m]) {
      return d + ' เดือน ' + months[m] + ' พ.ศ. ' + (y < 2400 ? y + 543 : y);
    }
  }
  return String(dateInput);
}

function formatShortThaiDate(dateInput) {
  if (!dateInput) return '-';
  const shortMonths = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  const datePart = String(dateInput).split(' ')[0];
  const parts = datePart.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d) && shortMonths[m]) {
      return d + ' ' + shortMonths[m] + ' ' + (y < 2400 ? y + 543 : y);
    }
  }
  return datePart;
}

function parseTermParts(termVal) {
  const raw = String(termVal || '').replace(/^'/, '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const p = raw.split(' ')[0].split('-');
    const y = parseInt(p[0], 10);
    const m = parseInt(p[1], 10);
    return { no: String(m), year: String(y < 2400 ? y + 543 : y) };
  }
  if (raw.includes('/')) {
    const p = raw.split('/');
    return { no: p[0].trim() || '....', year: p[1].trim() || '........' };
  }
  return { no: raw || '....', year: '........' };
}

function formatTermText(termVal) {
  const t = parseTermParts(termVal);
  return t.no + '/' + t.year;
}

function getItemTerm(item) {
  if (!item) return '';
  if (item.term || item.term_year) return formatTermText(item.term || item.term_year);
  if (item.ref_12_id && DASHBOARD_DATA.requests12.length > 0) {
    const ref12 = DASHBOARD_DATA.requests12.find(x => x.id === item.ref_12_id || x.req12_id === item.ref_12_id);
    if (ref12 && ref12.term) return formatTermText(ref12.term);
  }
  const rawDate = String(item.start_date || item.activity_date || item.created_at || '').split(' ')[0];
  const m = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const y = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10);
    const thaiYear = y < 2400 ? y + 543 : y;
    if (mo >= 5 && mo <= 10) return '1/' + thaiYear;
    if (mo >= 11) return '2/' + thaiYear;
    return '2/' + (thaiYear - 1);
  }
  return '';
}

function makeDotFlex(val, extraStyle = '') {
  const dotsStr = '.'.repeat(120);
  const dotSpan = '<span style="flex:1; min-width:12px; overflow:hidden; white-space:nowrap; letter-spacing:1px; color:#000000;">' + dotsStr + '</span>';
  const clean = escHtml(val);
  return !clean
    ? '<span style="display:flex; flex:1; min-width:0; align-items:center; overflow:hidden; color:#000000; ' + extraStyle + '">' + dotSpan + '</span>'
    : '<span style="display:flex; flex:1; min-width:0; align-items:center; overflow:hidden; color:#000000; ' + extraStyle + '">' + dotSpan + '<span style="white-space:nowrap; padding:0 6px; color:#000000;">' + clean + '</span>' + dotSpan + '</span>';
}

function makeDotInline(val, extraStyle = '') {
  const dotsStr = '.'.repeat(120);
  const dotSpan = '<span style="flex:1; min-width:12px; overflow:hidden; white-space:nowrap; letter-spacing:1px; color:#000000;">' + dotsStr + '</span>';
  const clean = escHtml(val);
  return !clean
    ? '<span style="display:inline-flex; align-items:center; overflow:hidden; color:#000000; ' + extraStyle + '">' + dotSpan + '</span>'
    : '<span style="display:inline-flex; align-items:center; overflow:hidden; color:#000000; ' + extraStyle + '">' + dotSpan + '<span style="white-space:nowrap; padding:0 6px; color:#000000;">' + clean + '</span>' + dotSpan + '</span>';
}

function markPrintedClient(docType, ids) {
  if (!CURRENT_TOKEN || !ids || ids.length === 0) return;
  callApi('markPrinted', { token: CURRENT_TOKEN, doc_type: docType, ids }, false)
    .then(() => loadDashboardData(true))
    .catch(() => {});
}

// ==================== API & Normalizers ====================
function showLoading(show, msg = 'กำลังดำเนินการ...') {
  const el = document.getElementById('loadingOverlay');
  const txt = document.getElementById('loadingText');
  if (txt) txt.textContent = msg;
  if (el) el.style.display = show ? 'flex' : 'none';
}

async function callApi(action, body = {}, showLoader = true, loaderMsg = 'กำลังดำเนินการ...') {
  if (showLoader) showLoading(true, loaderMsg);
  try {
    const resp = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...body })
    });
    const raw = await resp.json();
    if (raw && 'ok' in raw) {
      if (!raw.ok) {
        const msg = raw.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
        const maintBlocked = /ปรับปรุง/.test(msg) || raw.maintenance === true;
        const authErr = /Session|เข้าสู่ระบบใหม่/.test(msg);
        const maintObj = raw.maintenance_data || (typeof raw.maintenance === 'object' ? raw.maintenance : null);
        if (maintObj) applyMaintenanceState(maintObj);
        return { success: false, message: msg, maintenance_blocked: maintBlocked, auth_error: authErr };
      }
      const d = raw.data;
      if (d && typeof d === 'object' && !Array.isArray(d)) {
        return { success: true, ...d };
      }
      return { success: true, data: d };
    }
    if (raw && raw.maintenance_blocked) {
      applyMaintenanceState(raw.maintenance_data || raw.maintenance);
    }
    return raw;
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง' };
  } finally {
    if (showLoader) showLoading(false);
  }
}

function norm12(r) {
  if (!r) return r;
  return {
    ...r,
    id: r.req12_id || r.id || '',
    status: r.status_12 || r.status || 'WAIT_TEACHER_12',
    start_date: r.plan_start_date || r.start_date || '',
    end_date: r.plan_end_date || r.end_date || '',
    teacher_comment: r.reject_reason_12 || r.teacher_comment || ''
  };
}

function normSub(r) {
  if (!r) return r;
  const imgs = Array.isArray(r.images) && r.images.length
    ? r.images
    : [r.img_1, r.img_2, r.img_3, r.img_4].filter(Boolean);
  return {
    ...r,
    id: r.req_id || r.id || '',
    status: r.current_step || r.status || 'WAIT_TEACHER',
    start_date: r.activity_date || r.start_date || '',
    end_date: r.activity_end_date || r.end_date || '',
    detail: r.activity_detail || r.detail || '',
    term_year: r.term || r.term_year || '',
    teacher_comment: r.reject_reason || r.teacher_comment || '',
    images: imgs
  };
}

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatThaiDate(val) {
  if (!val) return '-';
  const s = String(val).trim();
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const y = Number(m[1]) + 543;
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    if (months[mo]) return `${d} ${months[mo]} ${y}`;
  }
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear() + 543}`;
  }
  return s;
}

function formatDateRangeThai(s, e) {
  if (!s && !e) return '-';
  const fs = formatThaiDate(s);
  const fe = formatThaiDate(e);
  return fs === fe || !e ? fs : `${fs} ถึง ${fe}`;
}

function formatDateInput(val) {
  if (!val) return '';
  const s = String(val).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const mo = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${mo}-${d}`;
  }
  return '';
}

function getDriveDirectImgUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (s.startsWith('data:image/')) return s;
  let id = '';
  const m1 = s.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) id = m1[1];
  else {
    const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m2) id = m2[1];
  }
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w1000`;
  return s;
}

function statusBadge12(st) {
  const map = {
    WAIT_TEACHER_12: '<span class="badge bg-warning text-dark">รอครูที่ปรึกษาอนุมัติ</span>',
    PENDING_TEACHER: '<span class="badge bg-warning text-dark">รอครูที่ปรึกษาอนุมัติ</span>',
    APPROVED_12: '<span class="badge bg-success">อนุมัติแล้ว (ทำกิจกรรมได้)</span>',
    APPROVED: '<span class="badge bg-success">อนุมัติแล้ว (ทำกิจกรรมได้)</span>',
    REJECTED_12: '<span class="badge bg-danger">ไม่อนุมัติ / ส่งแก้ไข</span>',
    REJECTED: '<span class="badge bg-danger">ไม่อนุมัติ / ส่งแก้ไข</span>'
  };
  return map[st] || `<span class="badge bg-secondary">${escHtml(st)}</span>`;
}

function statusBadgeSub(st) {
  const map = {
    WAIT_TEACHER: '<span class="badge bg-warning text-dark">รอครูตรวจหลักฐาน</span>',
    PENDING_TEACHER: '<span class="badge bg-warning text-dark">รอครูตรวจหลักฐาน</span>',
    APPROVED_FOR_REGISTRAR: '<span class="badge bg-primary">ครูอนุมัติแล้ว / รอทะเบียน</span>',
    PENDING_REGISTRAR: '<span class="badge bg-primary">ครูอนุมัติแล้ว / รอทะเบียน</span>',
    COMPLETED: '<span class="badge bg-success">บันทึกชั่วโมงแล้ว</span>',
    REJECTED: '<span class="badge bg-danger">ไม่ผ่าน / ส่งแก้ไข</span>'
  };
  return map[st] || `<span class="badge bg-secondary">${escHtml(st)}</span>`;
}

function resizeImageToObj(file, maxW = 1000, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปไม่ถูกต้อง'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          dataUrl,
          base64Data: dataUrl.split(',')[1] || '',
          mimeType: 'image/jpeg'
        });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleImagesSelect(input, previewId, mode) {
  const files = Array.from(input.files || []).slice(0, 3);
  if ((input.files || []).length > 3) {
    Swal.fire('แจ้งเตือน', 'แนบภาพถ่ายได้สูงสุด 3 รูปต่อรายการ (ระบบจะเลือก 3 รูปแรก)', 'info');
  }
  const list = [];
  for (const f of files) {
    try {
      const obj = await resizeImageToObj(f, 960, 0.72);
      list.push(obj);
    } catch (_) {}
  }
  if (mode === 'submit') SELECTED_SUBMIT_IMAGES = list;
  else if (mode === 'studentEdit') SELECTED_STUDENT_EDIT_IMAGES = list;
  else if (mode === 'adminEdit') SELECTED_ADMIN_EDIT_IMAGES = list;
  const box = document.getElementById(previewId);
  if (box) {
    box.innerHTML = list.map(o => `<img src="${o.dataUrl}" class="thumb-preview" alt="preview">`).join('');
  }
}

// ==================== Word MHTML & Print Preview Gateway ====================
async function fetchImageAsBase64(url) {
  if (!url) return null;
  if (url.startsWith('data:image/')) {
    const m = url.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (m) return { mime: m[1], base64: m[2] };
  }
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise(resolve => {
      const fr = new FileReader();
      fr.onloadend = () => {
        const str = String(fr.result || '');
        const m = str.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        resolve(m ? { mime: m[1], base64: m[2] } : null);
      };
      fr.onerror = () => resolve(null);
      fr.readAsDataURL(blob);
    });
  } catch (_) {
    return null;
  }
}

async function downloadWordMhtml(filename, htmlBody, imgList = []) {
  showLoading(true, 'กำลังสร้างไฟล์ Word (.doc)...');
  try {
    const cfg = typeof window.getActivePrintLayout === 'function' ? window.getActivePrintLayout() : {
      marginTop: 1.5, marginRight: 1.5, marginBottom: 1.5, marginLeft: 2.0,
      fontSize: 16, lineHeight: 1.35, garudaSize: 1.5, tablePad: 4, indentSize: 2.5
    };
    const boundary = '----=_NextPart_KPCH_001';
    const parts = [];
    for (let i = 0; i < imgList.length; i++) {
      const item = imgList[i];
      if (!item || !item.url || !item.cid) continue;
      const b64 = await fetchImageAsBase64(item.url);
      if (b64) {
        parts.push(
          `--${boundary}\r\n` +
          `Content-Location: file:///C:/kpch_assets/${item.cid}\r\n` +
          `Content-Transfer-Encoding: base64\r\n` +
          `Content-Type: ${b64.mime}\r\n\r\n` +
          `${b64.base64.replace(/(.{76})/g, '$1\r\n')}\r\n\r\n`
        );
      }
    }
    const fullHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>
      @page { size: A4; margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm; }
      body, p, div, td, th, span { font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif; font-size: ${cfg.fontSize}pt; color: #000000; line-height: ${cfg.lineHeight}; }
      .memo-page, .doc-page { page-break-after: always; }
      .memo-page:last-child, .doc-page:last-child { page-break-after: auto; }
      .page-break-before { page-break-before: always; }
      .memo-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 10px; }
      .memo-garuda { width: ${cfg.garudaSize}cm; height: auto; }
      .memo-title { font-size: 29pt; font-weight: bold; text-align: center; flex: 1; padding-right: ${cfg.garudaSize}cm; line-height: 1; color: #000000; }
      .memo-field { margin-bottom: 4px; color: #000000; }
      .memo-divider { border-bottom: 1.5px solid #000000; margin: 6px 0 10px; }
      .memo-indent { text-indent: ${cfg.indentSize}cm; text-align: justify; margin-bottom: 6px; color: #000000; }
      .batch-table, .doc-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: ${Math.max(12, cfg.fontSize - 2)}pt; color: #000000; }
      .batch-table th, .batch-table td, .doc-table th, .doc-table td { border: 1px solid #000000; padding: ${cfg.tablePad}px ${Math.max(4, Math.round(cfg.tablePad * 1.75))}px; color: #000000; }
      .batch-table th, .doc-table th { text-align: center; font-weight: bold; }
      .kpch-box-tag { float: right; border: 1.5px solid #000000; padding: 2px 14px; font-weight: bold; font-size: ${cfg.fontSize}pt; color: #000000; }
      .doc-title-center { text-align: center; font-weight: bold; font-size: ${cfg.fontSize + 2}pt; clear: both; margin-bottom: 8px; color: #000000; }
      .doc-section-indent { margin-left: 1.2cm; color: #000000; }
      .sig-row-2 { display: flex; justify-content: space-between; margin-top: 18px; }
      .sig-col { width: 47%; text-align: center; }
      .sig-center { text-align: center; margin-top: 16px; }
      .photo-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 10px; }
      .photo-grid img { width: 100%; height: 240px; object-fit: cover; border: 1px solid #000000; }
    </style></head><body>${htmlBody}</body></html>`;
    const mhtml =
      `MIME-Version: 1.0\r\n` +
      `Content-Type: multipart/related; boundary="${boundary}"\r\n\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: text/html; charset="utf-8"\r\n` +
      `Content-Transfer-Encoding: 8bit\r\n\r\n` +
      `${fullHtml}\r\n\r\n` +
      parts.join('') +
      `--${boundary}--`;
    const blob = new Blob(['\ufeff', mhtml], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith('.doc') ? filename : `${filename}.doc`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  } finally {
    showLoading(false);
  }
}

function printHtmlDocument(htmlContent, opts = {}) {
  if (typeof window.openPrintPreviewModal === 'function') {
    window.openPrintPreviewModal(htmlContent, opts);
    return;
  }
  const container = document.getElementById('printOnlyContainer');
  if (!container) return;
  container.innerHTML = htmlContent;
  window.print();
}

// ==================== Global Print Layout Sync (Admin -> All Devices) ====================
window.saveGlobalPrintLayoutToServer = async function (layoutObj) {
  if (!CURRENT_TOKEN || !CURRENT_USER || CURRENT_USER.role !== 'ADMIN') {
    throw new Error('เฉพาะผู้ดูแลระบบ (ADMIN) เท่านั้นที่บันทึกฟอร์มมาตรฐานกลางได้');
  }
  const res = await callApi('savePrintLayoutConfig', {
    token: CURRENT_TOKEN,
    print_layout_config: layoutObj
  }, true, 'กำลังบันทึกรูปแบบหน้ากระดาษมาตรฐานทุกเครื่อง...');
  if (!res.success) throw new Error(res.message || 'บันทึกไม่สำเร็จ');
  if (res.config_version) CURRENT_CONFIG_VERSION = res.config_version;
  if (res.system_config) applySystemConfig(res.system_config);
  return res;
};

// ==================== Real-Time Sync Across Devices ====================
function applySystemConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  SYSTEM_CONFIG = { ...SYSTEM_CONFIG, ...cfg };
  window.SYSTEM_CONFIG = SYSTEM_CONFIG;
  SCHOOL_NAME_TH = SYSTEM_CONFIG.school_name || SCHOOL_NAME_TH;
  SCHOOL_NAME = SCHOOL_NAME_TH;
  DIRECTOR_NAME = SYSTEM_CONFIG.director_name || DIRECTOR_NAME;
  COMM_1_NAME = SYSTEM_CONFIG.comm_1_name || COMM_1_NAME;
  COMM_2_NAME = SYSTEM_CONFIG.comm_2_name || COMM_2_NAME;
  COMM_3_NAME = SYSTEM_CONFIG.comm_3_name || COMM_3_NAME;
  if (SYSTEM_CONFIG.registrar_name) REGISTRAR_NAME = SYSTEM_CONFIG.registrar_name;
  if (Array.isArray(SYSTEM_CONFIG.eval_questions) && SYSTEM_CONFIG.eval_questions.length === 10) {
    EVAL_QUESTIONS_12 = [...SYSTEM_CONFIG.eval_questions];
  }

  if (typeof window.loadSavedPrintLayout === 'function' && SYSTEM_CONFIG.print_layout_config) {
    window.loadSavedPrintLayout(SYSTEM_CONFIG.print_layout_config);
  }

  const title = SYSTEM_CONFIG.site_title || 'ระบบ กพช. ออนไลน์';
  const sub = SYSTEM_CONFIG.site_subtitle || 'สกร.ระดับอำเภอคลองหลวง';
  document.title = `${title} | ${sub}`;
  ['sbSiteTitle', 'mbSiteTitle'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = title; });
  ['sbSiteSubtitle', 'mbSiteSubtitle'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = sub; });

  const p12Hours = document.getElementById('p12_hours');
  if (p12Hours && !p12Hours.dataset.touched) {
    p12Hours.value = SYSTEM_CONFIG.default_hours || 25;
  }
  renderEvalQuestionsTable();
  populateSelectOptions();
}

function renderEvalQuestionsTable() {
  const tbody = document.getElementById('p12_eval_tbody');
  if (!tbody) return;
  const oldVals = {};
  for (let i = 1; i <= 10; i++) {
    const ch = document.querySelector(`input[name="eval_q${i}"]:checked`);
    if (ch) oldVals[i] = ch.value;
  }
  tbody.innerHTML = EVAL_QUESTIONS_12.map((q, idx) => {
    const n = idx + 1;
    return `<tr>
      <td class="text-center fw-bold">${n}</td>
      <td>${escHtml(q)}</td>
      <td class="text-center"><input type="radio" name="eval_q${n}" value="มาก" ${oldVals[n] === 'มาก' ? 'checked' : ''}></td>
      <td class="text-center"><input type="radio" name="eval_q${n}" value="ปานกลาง" ${oldVals[n] === 'ปานกลาง' ? 'checked' : ''}></td>
      <td class="text-center"><input type="radio" name="eval_q${n}" value="น้อย" ${oldVals[n] === 'น้อย' ? 'checked' : ''}></td>
    </tr>`;
  }).join('');
}

function applyMaintenanceState(m) {
  if (!m || typeof m !== 'object') return;
  const enabled = !!m.enabled;
  const isAdmin = CURRENT_USER && CURRENT_USER.role === 'ADMIN';
  const overlay = document.getElementById('maintenanceOverlay');
  if (overlay) {
    if (enabled && !isAdmin) {
      document.getElementById('maintOverlayTitle').textContent = m.title || 'ระบบอยู่ระหว่างการปรับปรุงชั่วคราว';
      document.getElementById('maintOverlayMessage').textContent = m.message || 'ขออภัยในความไม่สะดวก กรุณากลับมาใช้งานใหม่ภายหลัง';
      document.getElementById('maintOverlayEta').textContent = m.eta || 'เร็วๆ นี้';
      overlay.style.display = 'flex';
    } else {
      overlay.style.display = 'none';
    }
  }
  const banner = document.getElementById('adminMaintenanceBanner');
  if (banner) {
    const showBanner = enabled && isAdmin;
    banner.classList.toggle('d-none', !showBanner);
    banner.classList.toggle('d-flex', showBanner);
  }
  const sbDot = document.getElementById('sbMaintDot');
  const mbDot = document.getElementById('mbMaintDot');
  if (sbDot) sbDot.style.display = enabled ? 'inline-block' : 'none';
  if (mbDot) mbDot.style.display = enabled ? 'inline-block' : 'none';
}

async function checkSystemStatusNow(manual = false) {
  const res = await callApi('getSystemStatus', { token: CURRENT_TOKEN }, manual, 'กำลังตรวจสอบสถานะระบบ...');
  if (res && res.success) {
    if (res.maintenance) applyMaintenanceState(res.maintenance);
    if (res.doc_templates) DOC_TEMPLATES_READY = res.doc_templates;
    const versionChanged = res.config_version && CURRENT_CONFIG_VERSION && res.config_version !== CURRENT_CONFIG_VERSION;
    if (versionChanged) {
      await loadPublicData();
      if (CURRENT_TOKEN && CURRENT_USER) await loadDashboardData(true);
    }
    if (manual && (!res.maintenance || !res.maintenance.enabled)) {
      await loadPublicData();
    }
  }
}

function startMaintenanceSync() {
  if (MAINT_POLL_TIMER) clearInterval(MAINT_POLL_TIMER);
  MAINT_POLL_TIMER = setInterval(() => {
    if (document.visibilityState === 'visible') checkSystemStatusNow(false);
  }, 12000);
  window.addEventListener('focus', () => checkSystemStatusNow(false));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkSystemStatusNow(false);
  });
}

function copyTemplateTag(tag) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tag);
  Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `คัดลอก ${tag} แล้ว`, showConfirmButton: false, timer: 1400 });
}

async function generateDocFromTemplateUI(docKind, outputFormat) {
  const is56 = docKind === 'memo56';
  const items = is56 ? DOC56_ITEMS : DOC57_ITEMS;
  const first = items[0] || {};
  const p = is56 ? 'd56' : 'd57';
  const sDateVal = is56
    ? formatThaiDate(document.getElementById('d56_start_date').value || first.start_date)
    : formatThaiDate(first.start_date || first.activity_date);
  const eDateVal = is56
    ? formatThaiDate(document.getElementById('d56_end_date').value || first.end_date)
    : formatThaiDate(first.end_date || first.activity_end_date);
  const fields = {
    DOC_NO: document.getElementById(`${p}_doc_no`).value.trim(),
    DOC_DATE: document.getElementById(`${p}_doc_date`).value.trim(),
    PROJECT_NAME: document.getElementById(`${p}_project_name`).value.trim(),
    STUDENT_COUNT: String(items.length),
    HOURS: document.getElementById(`${p}_hours`).value.trim(),
    START_DATE: sDateVal,
    END_DATE: eDateVal,
    LOCATION: document.getElementById(`${p}_location`).value.trim(),
    ADVISOR_NAME: document.getElementById(is56 ? 'd56_advisor' : 'd57_teacher_name').value.trim(),
    STUDENT_LIST: items.map((x, i) => `${i + 1}. ${x.student_name} (${x.student_id}) ระดับ ${x.level} — ${x.hours} ชม.`).join('\n')
  };
  const res = await callApi('generateFromGoogleDocTemplate', {
    token: CURRENT_TOKEN,
    doc_kind: docKind,
    fields,
    output_format: outputFormat
  }, true, 'กำลังสร้างเอกสารจาก Google Docs...');
  if (!res.success) {
    return Swal.fire('ไม่สำเร็จ', res.message || 'ไม่สามารถสร้างเอกสารได้', 'error');
  }
  const gUrl = res.doc_url || res.url;
  const b64 = res.base64 || res.base64Data;
  const fName = res.filename || res.file_name;
  if (outputFormat === 'gdoc' && gUrl) {
    Swal.fire({
      icon: 'success',
      title: 'สร้างเอกสาร Google Docs สำเร็จ',
      html: `<p class="small text-muted mb-3">เอกสารถูกสร้างจากแบบฟอร์มของคุณเรียบร้อยแล้ว กดปุ่มด้านล่างเพื่อเปิดเอกสาร</p>
             <a href="${escHtml(gUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary rounded-3 px-4">
               <i class="bi bi-box-arrow-up-right me-1"></i>เปิดไฟล์ใน Google Docs
             </a>`,
      showConfirmButton: true,
      confirmButtonText: 'ปิดหน้าต่าง'
    });
  } else if (b64 && fName) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: res.mimeType || 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
}

// ==================== Study Group & Location Dropdown Helpers ====================
function getActiveLocations() {
  return (PUBLIC_LOCATIONS || []).filter(l => (l.status ? l.status === 'ACTIVE' : l.is_active !== false));
}

function onSelectStudyGroup(prefix) {
  const sel = document.getElementById(prefix === 'u' ? 'u_group' : `${prefix}_group_name`);
  const custom = document.getElementById(`${prefix}_group_custom`);
  if (!sel) return;
  const val = sel.value;
  if (custom) {
    const isOther = val === '__OTHER__';
    custom.classList.toggle('d-none', !isOther);
    custom.required = isOther && prefix === 'p12';
  }
  if (val && val !== '__OTHER__' && prefix !== 'u') {
    const locObj = getActiveLocations().find(l => l.loc_name === val);
    if (locObj && locObj.location_address) {
      const locSel = document.getElementById(`${prefix}_location_select`);
      if (locSel && locSel.value !== '__OTHER__') {
        setLocationValue(prefix, locObj.location_address);
      }
    }
  }
}

function onSelectLocationDropdown(prefix) {
  const sel = document.getElementById(`${prefix}_location_select`);
  const custom = document.getElementById(`${prefix}_location`);
  if (!sel || !custom) return;
  const isOther = sel.value === '__OTHER__';
  custom.classList.toggle('d-none', !isOther);
  custom.required = isOther;
  if (!isOther) custom.value = sel.value;
}

function getStudyGroupValue(prefix) {
  const sel = document.getElementById(prefix === 'u' ? 'u_group' : `${prefix}_group_name`);
  const custom = document.getElementById(`${prefix}_group_custom`);
  if (!sel) return '';
  if (sel.value === '__OTHER__') return custom ? custom.value.trim() : '';
  return sel.value.trim();
}

function setStudyGroupValue(prefix, val) {
  const selId = prefix === 'u' ? 'u_group' : `${prefix}_group_name`;
  const sel = document.getElementById(selId);
  const custom = document.getElementById(`${prefix}_group_custom`);
  if (!sel) return;
  const clean = String(val || '').trim();
  if (!clean) {
    sel.value = '';
    if (custom) { custom.value = ''; custom.classList.add('d-none'); custom.required = false; }
    return;
  }
  const hasOption = Array.from(sel.options).some(o => o.value === clean);
  if (hasOption) {
    sel.value = clean;
    if (custom) { custom.value = ''; custom.classList.add('d-none'); custom.required = false; }
  } else {
    sel.value = '__OTHER__';
    if (custom) { custom.value = clean; custom.classList.remove('d-none'); }
  }
}

function getLocationValue(prefix) {
  const sel = document.getElementById(`${prefix}_location_select`);
  const custom = document.getElementById(`${prefix}_location`);
  if (!sel) return custom ? custom.value.trim() : '';
  if (sel.value === '__OTHER__') return custom ? custom.value.trim() : '';
  return sel.value.trim();
}

function setLocationValue(prefix, val) {
  const sel = document.getElementById(`${prefix}_location_select`);
  const custom = document.getElementById(`${prefix}_location`);
  if (!sel) return;
  const clean = String(val || '').trim();
  if (!clean) {
    sel.value = '';
    if (custom) { custom.value = ''; custom.classList.add('d-none'); custom.required = false; }
    return;
  }
  const hasOption = Array.from(sel.options).some(o => o.value === clean);
  if (hasOption) {
    sel.value = clean;
    if (custom) { custom.value = clean; custom.classList.add('d-none'); custom.required = false; }
  } else {
    sel.value = '__OTHER__';
    if (custom) { custom.value = clean; custom.classList.remove('d-none'); }
  }
}

// ==================== Navigation & Public Data ====================
function extractAnnouncementText(ann) {
  if (!ann) return '';
  if (typeof ann === 'string') return ann.trim();
  if (typeof ann === 'object') {
    if (ann.visible === false) return '';
    return String(ann.content || '').trim();
  }
  return '';
}

function renderNavbar() {
  const isStaff = !!CURRENT_USER;
  const role = CURRENT_USER ? CURRENT_USER.role : 'PUBLIC';
  document.getElementById('sidebarPublicNav').style.display = isStaff ? 'none' : 'block';
  document.getElementById('sidebarTeacherNav').style.display = role === 'TEACHER' ? 'block' : 'none';
  document.getElementById('sidebarRegistrarNav').style.display = role === 'REGISTRAR' ? 'block' : 'none';
  document.getElementById('sidebarAdminNav').style.display = role === 'ADMIN' ? 'block' : 'none';
  document.getElementById('sbGuestBox').style.display = isStaff ? 'none' : 'block';
  document.getElementById('sbUserBox').style.display = isStaff ? 'block' : 'none';
  document.getElementById('mobilePublicBottomNav').style.display = isStaff ? 'none' : 'flex';
  document.getElementById('teacherMobileTabs').style.display = role === 'TEACHER' ? 'grid' : 'none';
  document.getElementById('adminMobileTabs').style.display = role === 'ADMIN' ? 'grid' : 'none';

  const mobileArea = document.getElementById('mobileUserArea');
  const topRight = document.getElementById('desktopTopRight');
  if (isStaff) {
    document.getElementById('sbUserName').textContent = CURRENT_USER.full_name || CURRENT_USER.username;
    const roleLabel = role === 'ADMIN' ? 'ผู้ดูแลระบบ (ADMIN)' : (role === 'REGISTRAR' ? 'งานทะเบียน' : 'ครูที่ปรึกษา');
    document.getElementById('sbUserRole').textContent = roleLabel;
    if (mobileArea) mobileArea.innerHTML = `<button class="btn btn-light btn-sm rounded-3 py-1 px-2" onclick="logout()"><i class="bi bi-box-arrow-right me-1"></i>ออก</button>`;
    if (topRight) topRight.innerHTML = `<span class="badge bg-indigo-soft px-3 py-2 rounded-3"><i class="bi bi-person-check me-1"></i>${escHtml(CURRENT_USER.full_name)}</span>`;
  } else {
    if (mobileArea) mobileArea.innerHTML = `<button class="btn btn-light btn-sm rounded-3 py-1 px-2" onclick="openLoginModal()"><i class="bi bi-shield-lock me-1"></i>เจ้าหน้าที่</button>`;
    if (topRight) topRight.innerHTML = `<button class="btn btn-outline-primary btn-sm rounded-3" onclick="switchPublicTab('status')"><i class="bi bi-search me-1"></i>เช็คสถานะนักศึกษา</button>`;
  }
}

function switchPublicTab(tab) {
  ACTIVE_PUBLIC_TAB = tab;
  document.getElementById('publicPre12View').style.display = tab === 'pre12' ? 'block' : 'none';
  document.getElementById('publicSubmitView').style.display = tab === 'submit' ? 'block' : 'none';
  document.getElementById('publicStatusView').style.display = tab === 'status' ? 'block' : 'none';
  const mapSb = { pre12: 'sbBtnPre12', submit: 'sbBtnSubmit', status: 'sbBtnStatus' };
  const mapMb = { pre12: 'mbBtnPre12', submit: 'mbBtnSubmit', status: 'mbBtnStatus' };
  Object.keys(mapSb).forEach(k => {
    const sb = document.getElementById(mapSb[k]);
    const mb = document.getElementById(mapMb[k]);
    if (sb) sb.classList.toggle('active', k === tab);
    if (mb) mb.classList.toggle('active', k === tab);
  });
  const titles = {
    pre12: ['ยื่นขออนุมัติทำกิจกรรม (กพช. 1-2)', 'กรอกข้อมูลล่วงหน้าก่อนเริ่มทำกิจกรรมพัฒนาคุณภาพชีวิต'],
    submit: ['ส่งหลักฐานผลการทำกิจกรรม (กพช. 4)', 'ตรวจสอบสิทธิ์จาก กพช. 1-2 และแนบภาพถ่ายผลการปฏิบัติกิจกรรม'],
    status: ['ตรวจสอบสถานะ / แก้ไขข้อมูล', 'ค้นหาด้วยรหัสนักศึกษา ชื่อ-นามสกุล หรือเลขที่คำขอ พร้อมพิมพ์เอกสาร']
  };
  document.getElementById('desktopPageTitle').textContent = titles[tab][0];
  document.getElementById('desktopPageSubtitle').textContent = titles[tab][1];
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function populateSelectOptions() {
  const teacherIds = ['p12_teacher_id', 'f_teacher_id', 'se_teacher_id', 'ae_teacher_id'];
  teacherIds.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    sel.innerHTML = '<option value="">-- เลือกครูที่ปรึกษา --</option>' +
      PUBLIC_TEACHERS.map(t => `<option value="${escHtml(t.user_id)}">${escHtml(t.full_name)}${t.group_name ? ` (${escHtml(t.group_name)})` : ''}</option>`).join('');
    if (oldVal) sel.value = oldVal;
  });

  const catIds = ['p12_category', 'f_category', 'se_category', 'ae_category'];
  catIds.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    sel.innerHTML = '<option value="">-- เลือกประเภทกิจกรรม --</option>' +
      PUBLIC_CATEGORIES.map(c => {
        const cname = c.cat_name || c.name || '';
        return `<option value="${escHtml(cname)}">${escHtml(cname)}</option>`;
      }).join('');
    if (oldVal) sel.value = oldVal;
  });

  const activeLocs = getActiveLocations();
  const groupOpts = activeLocs.map(l => `<option value="${escHtml(l.loc_name)}">${escHtml(l.loc_name)}</option>`).join('');
  ['p12_group_name', 'f_group_name', 'se_group_name', 'ae_group_name', 'u_group'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    const extraAdmin = id === 'u_group' ? '<option value="ส่วนกลาง">ส่วนกลาง</option>' : '';
    sel.innerHTML = '<option value="">-- เลือกสถานที่เรียน / ศกร.ตำบล --</option>' +
      groupOpts + extraAdmin + '<option value="__OTHER__">อื่นๆ (ระบุเอง)</option>';
    if (oldVal) sel.value = oldVal;
  });

  const addresses = [...new Set(activeLocs.map(l => l.location_address || l.loc_name).filter(Boolean))];
  if (SYSTEM_CONFIG.school_name && !addresses.includes(SYSTEM_CONFIG.school_name)) {
    addresses.unshift(SYSTEM_CONFIG.school_name);
  }
  const locAddrOpts = addresses.map(a => `<option value="${escHtml(a)}">${escHtml(a)}</option>`).join('');
  ['p12_location_select', 'f_location_select', 'se_location_select', 'ae_location_select'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    sel.innerHTML = '<option value="">-- เลือกสถานที่ดำเนินการ --</option>' +
      locAddrOpts + '<option value="__OTHER__">อื่นๆ (ระบุเอง)</option>';
    if (oldVal) sel.value = oldVal;
    else if (id === 'p12_location_select' && addresses[0]) sel.value = addresses[0];
  });

  const levels = SYSTEM_CONFIG.levels_list || ['ประถมศึกษา', 'มัธยมศึกษาตอนต้น', 'มัธยมศึกษาตอนปลาย'];
  ['p12_level', 'f_level', 'se_level', 'ae_level'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    sel.innerHTML = '<option value="">-- เลือก --</option>' + levels.map(l => `<option value="${escHtml(l)}">${escHtml(l)}</option>`).join('');
    if (oldVal) sel.value = oldVal;
  });
  const flv = document.getElementById('filterLevel');
  if (flv) {
    const oldF = flv.value;
    flv.innerHTML = '<option value="ALL">ทุกระดับ</option>' + levels.map(l => `<option value="${escHtml(l)}">${escHtml(l)}</option>`).join('');
    if (oldF) flv.value = oldF;
  }

  const terms = SYSTEM_CONFIG.terms_list || ['1/2569', '2/2569'];
  const defTerm = SYSTEM_CONFIG.default_term || terms[0] || '2/2569';
  ['p12_term', 'ae_term'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const oldVal = sel.value;
    sel.innerHTML = terms.map(t => `<option value="${escHtml(t)}">${escHtml(t)}</option>`).join('');
    if (oldVal && terms.includes(oldVal)) sel.value = oldVal;
    else if (terms.includes(defTerm)) sel.value = defTerm;
  });

  const roles = SYSTEM_CONFIG.roles_list || ['ประธาน', 'รองประธาน', 'เหรัญญิก', 'ผู้ช่วยเหรัญญิก', 'เลขานุการ'];
  const roleSel = document.getElementById('p12_role_note');
  if (roleSel) {
    const oldVal = roleSel.value;
    roleSel.innerHTML = '<option value="">ผู้เข้าร่วมโครงการ</option>' + roles.map(r => `<option value="${escHtml(r)}">${escHtml(r)}</option>`).join('');
    if (oldVal) roleSel.value = oldVal;
  }
}

async function loadPublicData() {
  const res = await callApi('getPublicData', {}, false);
  if (!res || !res.success) return;
  if (res.config_version) CURRENT_CONFIG_VERSION = res.config_version;
  PUBLIC_TEACHERS = res.teachers || [];
  PUBLIC_CATEGORIES = (res.categories || []).filter(c => (c.status ? c.status === 'ACTIVE' : c.is_active !== false));
  PUBLIC_LOCATIONS = res.locations || [];
  DOC_TEMPLATES_READY = res.doc_templates || { has_memo56: false, has_memo46: false };
  if (res.system_config) applySystemConfig(res.system_config);
  else populateSelectOptions();

  const ann = extractAnnouncementText(res.announcement);
  const box = document.getElementById('annPublicBox');
  const txt = document.getElementById('annPublicText');
  if (box && txt) {
    txt.textContent = ann;
    box.style.display = ann ? 'block' : 'none';
  }
  if (res.maintenance) applyMaintenanceState(res.maintenance);
}

// ==================== Public Form Submissions ====================
function onSelectPre12Teacher() {
  const tid = document.getElementById('p12_teacher_id')?.value;
  const t = PUBLIC_TEACHERS.find(x => x.user_id === tid);
  if (t && t.group_name) {
    setStudyGroupValue('p12', t.group_name);
    onSelectStudyGroup('p12');
  }
}

function onSelectKpchCategory(prefix) {
  const catName = document.getElementById(`${prefix}_category`)?.value;
  const cat = PUBLIC_CATEGORIES.find(c => (c.cat_name || c.name) === catName);
  if (!cat) return;
  const actEl = document.getElementById(`${prefix}_activity_name`);
  if (actEl && !actEl.value && cat.default_project) actEl.value = cat.default_project;
  const hrsEl = document.getElementById(`${prefix}_hours`);
  if (hrsEl && cat.default_hours) hrsEl.value = cat.default_hours;
}

async function handlePre12Submit(e) {
  e.preventDefault();
  const sid = document.getElementById('p12_student_id').value.trim();
  const sname = document.getElementById('p12_student_name').value.trim();
  const lvl = document.getElementById('p12_level').value;
  const tid = document.getElementById('p12_teacher_id').value;
  const grp = getStudyGroupValue('p12');
  const cat = document.getElementById('p12_category').value;
  const term = (document.getElementById('p12_term')?.value || SYSTEM_CONFIG.default_term || '2/2569').trim();
  const roleNote = document.getElementById('p12_role_note')?.value.trim() || '';
  const actName = document.getElementById('p12_activity_name').value.trim();
  const hours = Number(document.getElementById('p12_hours').value || SYSTEM_CONFIG.default_hours || 25);
  const sd = document.getElementById('p12_start_date').value;
  const ed = document.getElementById('p12_end_date').value;
  const loc = getLocationValue('p12');
  const evalOk = document.getElementById('p12_self_eval_ok')?.checked;

  if (!/^6\d{9}$/.test(sid)) {
    return Swal.fire('รหัสนักศึกษาไม่ถูกต้อง', 'กรุณากรอกรหัสนักศึกษา 10 หลัก (ขึ้นต้นด้วยเลข 6)', 'warning');
  }
  if (!sname || !lvl || !tid || !grp || !cat || !term || !actName || !sd || !ed || !loc) {
    return Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลที่มีเครื่องหมาย * และเลือกสถานที่เรียน/ประเภท กพช. ให้ครบทุกช่อง', 'warning');
  }
  if (sd > ed) {
    return Swal.fire('วันที่ไม่ถูกต้อง', 'วันที่เริ่มกิจกรรมต้องไม่เกินวันที่สิ้นสุด', 'warning');
  }
  const evalScores = [];
  for (let i = 1; i <= 10; i++) {
    const checked = document.querySelector(`input[name="eval_q${i}"]:checked`);
    if (!checked) {
      return Swal.fire('แบบประเมินยังไม่ครบ', `กรุณาเลือกคำตอบในตารางแบบประเมินตนเอง (กพช. 2) ข้อที่ ${i}`, 'warning');
    }
    evalScores.push(checked.value);
  }
  if (!evalOk) {
    return Swal.fire('กรุณายืนยัน', 'กรุณาติ๊กถูกช่องรับรองข้อมูลด้านล่างก่อนยื่นคำขอ', 'warning');
  }
  const payload = {
    student_id: sid, student_name: sname, level: lvl, teacher_id: tid,
    group_name: grp, term, category: cat, activity_name: actName, hours, role_note: roleNote,
    plan_start_date: sd, plan_end_date: ed, location: loc,
    eval_scores: evalScores, self_eval_ok: true
  };
  const res = await callApi('submitPreApproval12', { payload }, true, 'กำลังบันทึกคำขอ กพช. 1-2...');
  if (!res.success) {
    return Swal.fire('ยื่นคำขอไม่สำเร็จ', res.message || 'เกิดข้อผิดพลาด', 'error');
  }
  const newId = res.req12_id || res.id || '-';
  document.getElementById('pre12Form').reset();
  setStudyGroupValue('p12', '');
  populateSelectOptions();
  Swal.fire({
    icon: 'success',
    title: 'ยื่นคำขอ กพช. 1-2 สำเร็จ!',
    html: `<p class="mb-2">เลขที่คำขอของคุณคือ <strong class="text-primary">${escHtml(newId)}</strong></p>
           <p class="small text-muted mb-0">กรุณารอครูที่ปรึกษาอนุมัติก่อนเริ่มปฏิบัติกิจกรรม</p>`
  });
}

async function checkEligibilityUI() {
  const sid = document.getElementById('f_student_id').value.trim();
  if (!/^6\d{9}$/.test(sid)) {
    return Swal.fire('รหัสนักศึกษาไม่ถูกต้อง', 'กรุณากรอกรหัสนักศึกษา 10 หลัก (ขึ้นต้นด้วยเลข 6)', 'warning');
  }
  const res = await callApi('checkEligibility', { student_id: sid }, true, 'กำลังตรวจสอบสิทธิ์...');
  const box = document.getElementById('eligibilityResultBox');
  const bodyFs = document.getElementById('submitFormBody');
  const rawApproved = res.availableApproved12 || res.approved_12 || [];
  const approvedList = rawApproved.map(norm12);
  if (!res.success || !approvedList.length) {
    bodyFs.disabled = true;
    box.style.display = 'block';
    const anyList = (res.approvals12 || []).map(norm12);
    const waitMsg = anyList.length
      ? `พบคำขอ (${escHtml(anyList[0].id)}) แต่ยังรอครูที่ปรึกษาอนุมัติ`
      : 'ยังไม่พบคำขอ กพช. 1-2 ที่ได้รับอนุมัติ กรุณายื่น กพช. 1-2 ก่อน';
    box.innerHTML = `<div class="alert alert-warning mb-0 small rounded-3"><i class="bi bi-exclamation-circle me-1"></i>${escHtml(res.message || waitMsg)}</div>`;
    return;
  }
  const latest = approvedList[0];
  bodyFs.disabled = false;
  box.style.display = 'block';
  box.innerHTML = `<div class="alert alert-success mb-0 small rounded-3"><i class="bi bi-check-circle-fill me-1"></i>ผ่านการอนุมัติ กพช. 1-2 แล้ว (${escHtml(latest.id)}) : <strong>${escHtml(latest.activity_name)}</strong></div>`;
  document.getElementById('f_ref_12_id').value = latest.id || '';
  document.getElementById('f_student_name').value = latest.student_name || '';
  document.getElementById('f_level').value = latest.level || '';
  document.getElementById('f_teacher_id').value = latest.teacher_id || '';
  setStudyGroupValue('f', latest.group_name || '');
  document.getElementById('f_category').value = latest.category || '';
  document.getElementById('f_activity_name').value = latest.activity_name || '';
  document.getElementById('f_hours').value = latest.hours || '';
  document.getElementById('f_start_date').value = formatDateInput(latest.start_date);
  document.getElementById('f_end_date').value = formatDateInput(latest.end_date);
  setLocationValue('f', latest.location || '');
}

async function handleSubmitKPCH(e) {
  e.preventDefault();
  const sid = document.getElementById('f_student_id').value.trim();
  if (!/^6\d{9}$/.test(sid)) return Swal.fire('รหัสนักศึกษาไม่ถูกต้อง', 'กรุณากรอกรหัสนักศึกษา 10 หลัก', 'warning');
  if (SELECTED_SUBMIT_IMAGES.length < 2) return Swal.fire('กรุณาแนบภาพถ่าย', 'กรุณาแนบภาพถ่ายขณะทำกิจกรรม 2 - 3 รูป', 'warning');
  const sd = document.getElementById('f_start_date').value;
  const ed = document.getElementById('f_end_date').value;
  const detailTxt = document.getElementById('f_detail').value.trim();
  const payload = {
    student_id: sid,
    ref_12_id: document.getElementById('f_ref_12_id').value,
    student_name: document.getElementById('f_student_name').value.trim(),
    level: document.getElementById('f_level').value,
    teacher_id: document.getElementById('f_teacher_id').value,
    group_name: getStudyGroupValue('f'),
    category: document.getElementById('f_category').value,
    activity_name: document.getElementById('f_activity_name').value.trim(),
    hours: Number(document.getElementById('f_hours').value || 0),
    activity_date: sd, activity_end_date: ed, start_date: sd, end_date: ed,
    location: getLocationValue('f'),
    k4_plan: document.getElementById('f_k4_plan').value.trim(),
    activity_detail: detailTxt, detail: detailTxt,
    k4_learning: document.getElementById('f_k4_learning').value.trim(),
    k4_problem: document.getElementById('f_k4_problem').value.trim(),
    k4_apply: document.getElementById('f_k4_apply').value.trim(),
    images: SELECTED_SUBMIT_IMAGES.map(x => ({ base64Data: x.base64Data, mimeType: x.mimeType }))
  };
  const res = await callApi('submitKPCH', { payload }, true, 'กำลังอัปโหลดภาพถ่ายและส่งหลักฐาน...');
  if (!res.success) return Swal.fire('ส่งหลักฐานไม่สำเร็จ', res.message || 'เกิดข้อผิดพลาด', 'error');
  const newId = res.req_id || res.id || '-';
  document.getElementById('submitForm').reset();
  setStudyGroupValue('f', '');
  setLocationValue('f', '');
  document.getElementById('submitFormBody').disabled = true;
  document.getElementById('eligibilityResultBox').style.display = 'none';
  document.getElementById('imagePreviewBox').innerHTML = '';
  SELECTED_SUBMIT_IMAGES = [];
  Swal.fire({
    icon: 'success',
    title: 'ส่งหลักฐาน กพช. 4 สำเร็จ!',
    html: `<p class="mb-1">รหัสรายการ: <strong class="text-primary">${escHtml(newId)}</strong></p>
           <p class="small text-muted mb-0">สามารถติดตามสถานะได้ที่เมนู "เช็คสถานะ / แก้ไขข้อมูล"</p>`
  });
}

// ==================== Student Status Search & Self-Edit ====================
async function searchMyStatus() {
  const q = document.getElementById('searchStudentId').value.trim();
  if (q.length < 3) return Swal.fire('คำค้นสั้นเกินไป', 'กรุณากรอกรหัสนักศึกษา, ชื่อ-นามสกุล (อย่างน้อย 3 ตัวอักษร) หรือเลขที่คำขอ', 'warning');
  const res = await callApi('checkStatus', { student_id: q }, true, 'กำลังค้นหาข้อมูล...');
  const area = document.getElementById('statusResultArea');
  if (!res.success) {
    area.innerHTML = `<div class="alert alert-danger rounded-4">${escHtml(res.message || 'ค้นหาไม่สำเร็จ')}</div>`;
    return;
  }
  const list12 = (res.approvals12 || []).map(norm12);
  const listSubs = (res.submissions || []).map(normSub);
  CURRENT_STATUS_DATA = { approvals12: list12, submissions: listSubs };
  if (!list12.length && !listSubs.length) {
    area.innerHTML = `<div class="cute-card p-4 text-center text-muted"><i class="bi bi-inbox fs-2 d-block mb-2"></i>ไม่พบข้อมูลสำหรับ "<strong>${escHtml(q)}</strong>"</div>`;
    return;
  }
  let html = '';
  if (list12.length) {
    html += `<h6 class="fw-bold mb-2 text-primary"><i class="bi bi-file-earmark-text me-1"></i>คำขออนุมัติล่วงหน้า (กพช. 1-2) (${list12.length} รายการ)</h6>`;
    html += list12.map((it, idx) => {
      const canEdit = ['WAIT_TEACHER_12', 'REJECTED_12', 'PENDING_TEACHER', 'REJECTED'].includes(it.status);
      return `<div class="cute-card p-3 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
          <div><span class="badge bg-light text-dark border me-1">${escHtml(it.id)}</span>${statusBadge12(it.status)}</div>
          <div class="small text-muted">${escHtml(it.student_id)} • ${escHtml(it.student_name)}</div>
        </div>
        <div class="fw-bold mb-1">${escHtml(it.activity_name)} <span class="badge bg-indigo-soft ms-1">${escHtml(it.hours)} ชม.</span></div>
        <div class="small text-muted mb-2">ประเภท: ${escHtml(it.category)} | ศกร.: ${escHtml(it.group_name || '-')} | วันที่: ${formatDateRangeThai(it.start_date, it.end_date)} | สถานที่: ${escHtml(it.location)}</div>
        ${it.teacher_comment ? `<div class="alert alert-light border py-2 px-3 small mb-2"><strong>ความเห็นครู:</strong> ${escHtml(it.teacher_comment)}</div>` : ''}
        <div class="d-flex flex-wrap gap-2 mt-2">
          <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="printMySelf12(${idx})"><i class="bi bi-eye me-1"></i>ตรวจสอบ / แก้ไข / พิมพ์ (กพช. 1-2)</button>
          ${canEdit ? `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="openStudentEditModal('12', ${idx})"><i class="bi bi-pencil-square me-1"></i>แก้ไขข้อมูล / รหัส นศ.</button>` : `<span class="small text-muted align-self-center"><i class="bi bi-info-circle me-1"></i>หากต้องการแก้ข้อมูลหลังอนุมัติ กรุณาแจ้งครู/Admin</span>`}
        </div>
      </div>`;
    }).join('');
  }
  if (listSubs.length) {
    html += `<h6 class="fw-bold mt-4 mb-2 text-success"><i class="bi bi-journal-check me-1"></i>หลักฐานผลการทำกิจกรรม (กพช. 4) (${listSubs.length} รายการ)</h6>`;
    html += listSubs.map((it, idx) => {
      const canEdit = ['WAIT_TEACHER', 'REJECTED', 'PENDING_TEACHER'].includes(it.status);
      return `<div class="cute-card p-3 mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
          <div><span class="badge bg-light text-dark border me-1">${escHtml(it.id)}</span>${statusBadgeSub(it.status)}</div>
          <div class="small text-muted">${escHtml(it.student_id)} • ${escHtml(it.student_name)}</div>
        </div>
        <div class="fw-bold mb-1">${escHtml(it.activity_name)} <span class="badge bg-success-subtle text-success-emphasis ms-1">${escHtml(it.hours)} ชม.</span></div>
        <div class="small text-muted mb-2">ประเภท: ${escHtml(it.category)} | ภาคเรียน: ${escHtml(it.term_year || '-')} | วันที่: ${formatDateRangeThai(it.start_date, it.end_date)}</div>
        ${it.teacher_comment ? `<div class="alert alert-light border py-2 px-3 small mb-2"><strong>ความเห็นครู:</strong> ${escHtml(it.teacher_comment)}</div>` : ''}
        <div class="d-flex flex-wrap gap-2 mt-2">
          <button type="button" class="btn btn-outline-success btn-sm rounded-3" onclick="printMySelf4(${idx})"><i class="bi bi-eye me-1"></i>ตรวจสอบ / แก้ไข / พิมพ์ (กพช. 4)</button>
          ${canEdit ? `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="openStudentEditModal('sub', ${idx})"><i class="bi bi-pencil-square me-1"></i>แก้ไขข้อมูล / รหัส นศ.</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }
  area.innerHTML = html;
}

function printMySelf12(idx) {
  const item = CURRENT_STATUS_DATA.approvals12[idx];
  if (!item) return;
  printHtmlDocument(buildKPCH12Html([item]), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 1-2 (${item.student_name})`,
    filename: `KPCH12_${item.student_id}`
  });
}

function printMySelf4(idx) {
  const item = CURRENT_STATUS_DATA.submissions[idx];
  if (!item) return;
  printHtmlDocument(buildKPCH4StandaloneWithPhotos(item, false, 0), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 4 (${item.student_name})`,
    filename: `KPCH4_${item.student_id}`
  });
}

function openStudentEditModal(type, idx) {
  const item = type === '12' ? CURRENT_STATUS_DATA.approvals12[idx] : CURRENT_STATUS_DATA.submissions[idx];
  if (!item) return;
  document.getElementById('se_type').value = type;
  document.getElementById('se_id').value = item.id;
  document.getElementById('se_orig_student_id').value = item.student_id || '';
  document.getElementById('se_student_id').value = item.student_id || '';
  document.getElementById('se_student_name').value = item.student_name || '';
  document.getElementById('se_level').value = item.level || (SYSTEM_CONFIG.levels_list[0] || '');
  document.getElementById('se_teacher_id').value = item.teacher_id || '';
  setStudyGroupValue('se', item.group_name || '');
  document.getElementById('se_category').value = item.category || '';
  document.getElementById('se_hours').value = item.hours || '';
  document.getElementById('se_role_note').value = item.role_note || '';
  document.getElementById('se_activity_name').value = item.activity_name || '';
  document.getElementById('se_start_date').value = formatDateInput(item.start_date);
  document.getElementById('se_end_date').value = formatDateInput(item.end_date);
  setLocationValue('se', item.location || '');
  const is12 = type === '12';
  document.getElementById('se_p12_wrap').style.display = is12 ? 'block' : 'none';
  document.getElementById('se_role_wrap').style.display = is12 ? 'block' : 'none';
  document.getElementById('se_k4_wrap').style.display = is12 ? 'none' : 'block';
  if (!is12) {
    document.getElementById('se_k4_plan').value = item.k4_plan || '';
    document.getElementById('se_detail').value = item.detail || '';
    document.getElementById('se_k4_learning').value = item.k4_learning || '';
    document.getElementById('se_k4_problem').value = item.k4_problem || '';
    document.getElementById('se_k4_apply').value = item.k4_apply || '';
    SELECTED_STUDENT_EDIT_IMAGES = [];
    document.getElementById('se_images').value = '';
    document.getElementById('se_imagePreviewBox').innerHTML = (item.images || []).map(u => `<img src="${escHtml(getDriveDirectImgUrl(u))}" class="thumb-preview" alt="existing">`).join('');
  }
  bootstrap.Modal.getOrCreateInstance(document.getElementById('studentEditModal')).show();
}

async function saveStudentEdit(e) {
  e.preventDefault();
  const type = document.getElementById('se_type').value;
  const newSid = document.getElementById('se_student_id').value.trim();
  if (!/^6\d{9}$/.test(newSid)) return Swal.fire('รหัสนักศึกษาไม่ถูกต้อง', 'กรุณากรอกรหัสนักศึกษา 10 หลัก (ขึ้นต้นด้วยเลข 6)', 'warning');
  const sd = document.getElementById('se_start_date').value;
  const ed = document.getElementById('se_end_date').value;
  const payload = {
    item_type: type,
    id: document.getElementById('se_id').value,
    original_student_id: document.getElementById('se_orig_student_id').value,
    student_id: newSid,
    student_name: document.getElementById('se_student_name').value.trim(),
    level: document.getElementById('se_level').value,
    teacher_id: document.getElementById('se_teacher_id').value,
    group_name: getStudyGroupValue('se'),
    category: document.getElementById('se_category').value,
    hours: Number(document.getElementById('se_hours').value || 0),
    role_note: document.getElementById('se_role_note').value.trim(),
    activity_name: document.getElementById('se_activity_name').value.trim(),
    start_date: sd, end_date: ed,
    location: getLocationValue('se')
  };
  if (type === '12') {
    payload.plan_start_date = sd;
    payload.plan_end_date = ed;
  } else {
    const det = document.getElementById('se_detail').value.trim();
    payload.k4_plan = document.getElementById('se_k4_plan').value.trim();
    payload.activity_detail = det; payload.detail = det;
    payload.k4_learning = document.getElementById('se_k4_learning').value.trim();
    payload.k4_problem = document.getElementById('se_k4_problem').value.trim();
    payload.k4_apply = document.getElementById('se_k4_apply').value.trim();
    if (SELECTED_STUDENT_EDIT_IMAGES.length) {
      payload.images = SELECTED_STUDENT_EDIT_IMAGES.map(x => ({ base64Data: x.base64Data, mimeType: x.mimeType }));
    }
  }
  const res = await callApi('studentUpdateRecord', { payload }, true, 'กำลังบันทึกการแก้ไข...');
  if (!res.success) return Swal.fire('บันทึกไม่สำเร็จ', res.message || 'เกิดข้อผิดพลาด', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('studentEditModal')).hide();
  document.getElementById('searchStudentId').value = res.student_id || newSid;
  await Swal.fire('สำเร็จ', 'บันทึกการแก้ไขข้อมูลเรียบร้อยแล้ว', 'success');
  searchMyStatus();
}

// ==================== KPCH 1-2 Official Form Builder (Pure Black) ====================
function buildKPCH12Html(items) {
  return items.map((item, idx) => {
    const nameParts = (item.student_name || '').trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '-';
    const termObj = parseTermParts(item.term);
    const blankDateLine = '<span style="letter-spacing:1px;">........./................../..............</span>';
    const regNameDisplay = REGISTRAR_NAME ? escHtml(REGISTRAR_NAME) : '<span style="letter-spacing:1px;">....................................</span>';
    let scores = [];
    try { scores = Array.isArray(item.eval_scores) ? item.eval_scores : JSON.parse(item.eval_scores || '[]'); } catch (e) {}
    const evalRowsHtml = EVAL_QUESTIONS_12.map((q, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${escHtml(q)}</td>
        <td style="text-align:center; font-weight:bold;">${scores[i] === 'มาก' ? '✓' : ''}</td>
        <td style="text-align:center; font-weight:bold;">${scores[i] === 'ปานกลาง' ? '✓' : ''}</td>
        <td style="text-align:center; font-weight:bold;">${scores[i] === 'น้อย' ? '✓' : ''}</td>
        <td></td>
      </tr>
    `).join('');
    const passChecked = item.status !== 'REJECTED_12' && item.status !== 'REJECTED';
    const rejectChecked = item.status === 'REJECTED_12' || item.status === 'REJECTED';
    const pageBreakClass = idx === items.length - 1 ? '' : 'memo-page';
    return `
      <div class="memo-page" style="padding: 10px 16px; line-height: 1.85; color:#000000;">
        <div style="text-align:right; font-weight:bold; margin-bottom:12px;">กพช. 1</div>
        <div style="text-align:center; font-weight:bold; font-size:18pt; margin-bottom:12px;">แบบลงทะเบียนกิจกรรมพัฒนาคุณภาพชีวิต (รายบุคคล)</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:8px; margin-bottom:8px;"><b>สถานศึกษา</b>${makeDotInline(SCHOOL_NAME, 'width:390px;')}</div>
        <div style="display:flex; justify-content:center; align-items:center; gap:6px; margin-bottom:26px;"><b>ภาคเรียนที่</b>${makeDotInline(termObj.no, 'width:65px;')}<span>/</span>${makeDotInline(termObj.year, 'width:95px;')}</div>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;"><span>ชื่อ</span>${makeDotFlex(firstName)}<span>สกุล</span>${makeDotFlex(lastName)}<span>รหัสประจำตัวนักศึกษา</span>${makeDotFlex(item.student_id, 'flex:0.9;')}</div>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;"><span>ระดับ</span>${makeDotFlex(item.level)}<span>กลุ่ม/กศน.ตำบล</span>${makeDotFlex(item.group_name || '-', 'flex:1.3;')}</div>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:32px;"><span>ครูรับผิดชอบ</span>${makeDotFlex(item.teacher_name)}</div>
        <div style="text-align:center; margin-bottom:52px;">
          <div>ลงชื่อ${makeDotInline('', 'width:200px; margin:0 6px;')}นักศึกษา</div>
          <div>( ${escHtml(item.student_name)} )</div>
          <div>${blankDateLine}</div>
        </div>
        <div style="display:flex; justify-content:space-between; text-align:center;">
          <div style="width:48%;">ลงชื่อ${makeDotInline('', 'width:140px; margin:0 6px;')}ผู้รับลงทะเบียน<br>( ${escHtml(item.teacher_name)} )<br>${blankDateLine}</div>
          <div style="width:48%;">ลงชื่อ${makeDotInline('', 'width:140px; margin:0 6px;')}นายทะเบียน<br>( ${regNameDisplay} )<br>${blankDateLine}</div>
        </div>
      </div>
      <div class="${pageBreakClass}" style="padding: 4px 8px; line-height: 1.38; color:#000000;">
        <div style="text-align:right; font-weight:bold; font-size:15pt;">กพช. 2</div>
        <div style="text-align:center; font-weight:bold; font-size:17pt; margin-bottom:6px;">แบบประเมินตนเองกิจกรรมพัฒนาคุณภาพชีวิต</div>
        <div style="font-weight:bold; font-size:15pt; margin-bottom:4px;">ส่วนที่ 1 สำหรับผู้เรียน</div>
        <div style="font-size:14.5pt; margin-bottom:10px;">
          <div style="display:flex; gap:10px; margin-bottom:5px;"><span>ชื่อสถานศึกษา</span>${makeDotFlex(SCHOOL_NAME)}</div>
          <div style="display:flex; gap:10px; margin-bottom:5px;"><span>ชื่อ-สกุล</span>${makeDotFlex(item.student_name)}<span>รหัสประจำตัวนักศึกษา</span>${makeDotFlex(item.student_id, 'flex:0.8;')}</div>
          <div style="display:flex; gap:10px; margin-bottom:5px;"><span>ระดับการศึกษา</span>${makeDotFlex(item.level)}<span>ศูนย์การเรียน</span>${makeDotFlex(item.group_name || '-')}</div>
          <div style="display:flex; gap:10px;"><span>ครูผู้รับผิดชอบ</span>${makeDotFlex(item.teacher_name)}</div>
        </div>
        <table class="batch-table" style="font-size:13.5pt !important;">
          <thead>
            <tr><th rowspan="2" style="width:5%;">ที่</th><th rowspan="2" style="width:57%;">รายการ</th><th colspan="3" style="width:26%;">ระดับความรู้ความเข้าใจ</th><th rowspan="2" style="width:12%;">หมายเหตุ</th></tr>
            <tr><th>มาก</th><th>ปานกลาง</th><th>น้อย</th></tr>
          </thead>
          <tbody>${evalRowsHtml}</tbody>
        </table>
        <div style="text-align:center; margin:14px 0; font-size:15pt;">
          <div>ลงชื่อ${makeDotInline('', 'width:190px; margin:0 6px;')}ผู้เรียน</div>
          <div>( ${escHtml(item.student_name)} )</div>
        </div>
        <div style="display:flex; align-items:center; gap:10px; font-size:15pt; margin-bottom:10px;">
          <b>ส่วนที่ 2 สำหรับสถานศึกษา</b>
          <span><span style="display:inline-block; width:16px; height:16px; border:1px solid #000000; text-align:center;">${passChecked ? '✓' : '&nbsp;'}</span> ผ่าน</span>
          <span><span style="display:inline-block; width:16px; height:16px; border:1px solid #000000; text-align:center;">${rejectChecked ? '✓' : '&nbsp;'}</span> เพิ่มเติมในเรื่อง</span>
          ${makeDotFlex(rejectChecked ? item.teacher_comment : '', 'min-width:150px;')}
        </div>
        <div style="text-align:center; font-size:15pt;">ลงชื่อ${makeDotInline('', 'width:190px; margin:0 6px;')}ครูผู้รับผิดชอบ<br>( ${escHtml(item.teacher_name)} )</div>
      </div>
    `;
  }).join('');
}

// ==================== Auth & Dashboard Core ====================
function openLoginModal() {
  bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal')).show();
}

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('login_username').value.trim();
  const password = document.getElementById('login_password').value;
  const res = await callApi('login', { username, password }, true, 'กำลังเข้าสู่ระบบ...');
  if (!res.success || !res.token) {
    return Swal.fire('เข้าสู่ระบบไม่สำเร็จ', res.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'error');
  }
  CURRENT_TOKEN = res.token;
  CURRENT_USER = res.user;
  REGISTRAR_NAME = res.registrar_name || REGISTRAR_NAME;
  localStorage.setItem('kpch_token', CURRENT_TOKEN);
  bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal')).hide();
  document.getElementById('login_password').value = '';
  enterDashboardMode();
}

function logout() {
  callApi('logout', { token: CURRENT_TOKEN }, false);
  CURRENT_TOKEN = '';
  CURRENT_USER = null;
  localStorage.removeItem('kpch_token');
  document.getElementById('dashboardSection').style.display = 'none';
  document.getElementById('publicSection').style.display = 'block';
  renderNavbar();
  switchPublicTab('pre12');
  checkSystemStatusNow(false);
}

function openChangePassModal() {
  document.getElementById('cp_old').value = '';
  document.getElementById('cp_new').value = '';
  document.getElementById('cp_confirm').value = '';
  bootstrap.Modal.getOrCreateInstance(document.getElementById('changePassModal')).show();
}

async function handleChangePass(e) {
  e.preventDefault();
  const old_pass = document.getElementById('cp_old').value;
  const new_pass = document.getElementById('cp_new').value;
  const confirm = document.getElementById('cp_confirm').value;
  if (new_pass !== confirm) return Swal.fire('รหัสผ่านไม่ตรงกัน', 'กรุณากรอกรหัสผ่านใหม่ทั้งสองช่องให้ตรงกัน', 'warning');
  const res = await callApi('changePassword', { token: CURRENT_TOKEN, old_pass, new_pass }, true, 'กำลังเปลี่ยนรหัสผ่าน...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || 'รหัสผ่านเดิมไม่ถูกต้อง', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('changePassModal')).hide();
  Swal.fire('สำเร็จ', 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success');
}

async function enterDashboardMode() {
  document.getElementById('publicSection').style.display = 'none';
  document.getElementById('dashboardSection').style.display = 'block';
  renderNavbar();
  await loadDashboardData();
  if (CURRENT_USER.role === 'TEACHER') switchTeacherTab(ACTIVE_TEACHER_TAB);
  else if (CURRENT_USER.role === 'ADMIN') switchAdminTab(ACTIVE_ADMIN_TAB);
  else {
    document.getElementById('desktopPageTitle').textContent = 'งานทะเบียน : บันทึกชั่วโมง กพช.';
    document.getElementById('desktopPageSubtitle').textContent = 'ตรวจสอบรายการที่ครูอนุมัติแล้วและกดบันทึกชั่วโมงลงทะเบียน';
    showOnlyDashView('dashSubsView');
  }
}

function showOnlyDashView(viewId) {
  const views = [
    'dashSubsView', 'dashReq12View', 'adminLocationsView', 'adminCategoriesView',
    'adminUsersView', 'adminSettingsView', 'adminAnnView', 'adminMaintView',
    'adminLogsView', 'adminTrashView'
  ];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = id === viewId ? 'block' : 'none';
  });
}

function switchTeacherTab(tab) {
  ACTIVE_TEACHER_TAB = tab;
  document.querySelectorAll('[data-teacher-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-teacher-tab') === tab);
  });
  showOnlyDashView(tab === 'req12' ? 'dashReq12View' : 'dashSubsView');
  document.getElementById('desktopPageTitle').textContent = tab === 'req12'
    ? 'ครูที่ปรึกษา : คำขออนุมัติ กพช. 1-2'
    : 'ครูที่ปรึกษา : ตรวจหลักฐาน กพช. 4';
  document.getElementById('desktopPageSubtitle').textContent = tab === 'req12'
    ? 'พิจารณาอนุมัติคำขอทำกิจกรรมล่วงหน้าและสร้างบันทึกข้อความ กพช. 3'
    : 'ตรวจภาพถ่ายและผลการทำกิจกรรมของนักศึกษา';
}

async function loadDashboardData(silent = false) {
  if (!CURRENT_TOKEN) return;
  const res = await callApi('getDashboard', { token: CURRENT_TOKEN }, !silent, 'กำลังโหลดข้อมูล...');
  if (!res.success) {
    if (res.maintenance_blocked || res.auth_error) {
      logout();
      return;
    }
    return Swal.fire('โหลดข้อมูลไม่สำเร็จ', res.message || '', 'error');
  }
  CURRENT_USER = res.user;
  if (res.registrar_name) REGISTRAR_NAME = res.registrar_name;
  if (res.config_version) CURRENT_CONFIG_VERSION = res.config_version;
  DASHBOARD_DATA = {
    submissions: (res.items || res.submissions || []).map(normSub),
    requests12: (res.items12 || res.requests12 || []).map(norm12),
    users: res.users || [],
    categories: res.categories || [],
    locations: res.locations || [],
    system_config: res.system_config || null,
    logs: res.logs || [],
    trash12: (res.trash_approvals12 || res.trash12 || []).map(norm12),
    trashSubs: (res.trash_submissions || res.trashSubs || []).map(normSub),
    maintenance: res.maintenance || null,
    doc_templates_admin: res.doc_templates_admin || null,
    announcement: res.announcement || null
  };
  if (res.locations) PUBLIC_LOCATIONS = res.locations;
  if (res.categories) PUBLIC_CATEGORIES = res.categories.filter(c => (c.status ? c.status === 'ACTIVE' : c.is_active !== false));
  if (res.system_config) applySystemConfig(res.system_config);
  DOC_TEMPLATES_READY = res.doc_templates || DOC_TEMPLATES_READY;
  if (res.maintenance) applyMaintenanceState(res.maintenance);
  renderNavbar();

  const ann = extractAnnouncementText(res.announcement);
  const dashAnn = document.getElementById('annDashBox');
  if (dashAnn) {
    document.getElementById('annDashText').textContent = ann;
    dashAnn.style.display = ann ? 'block' : 'none';
  }

  const isTeacher = CURRENT_USER.role === 'TEACHER';
  document.getElementById('filterTeacherWrap').style.display = isTeacher ? 'none' : 'block';
  document.getElementById('filter12TeacherWrap').style.display = isTeacher ? 'none' : 'block';
  const teachersForFilter = PUBLIC_TEACHERS.length ? PUBLIC_TEACHERS : DASHBOARD_DATA.users.filter(u => u.role === 'TEACHER');
  ['filterTeacher', 'filter12Teacher'].forEach(fid => {
    const sel = document.getElementById(fid);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = '<option value="ALL">ครูทุกคน</option>' +
      teachersForFilter.map(t => `<option value="${escHtml(t.user_id)}">${escHtml(t.full_name)}</option>`).join('');
    if (prev) sel.value = prev;
  });

  const terms = [...new Set(DASHBOARD_DATA.submissions.map(s => s.term_year).filter(Boolean))];
  const termSel = document.getElementById('filterTerm');
  if (termSel) {
    const prev = termSel.value;
    termSel.innerHTML = '<option value="ALL">ทุกภาคเรียน</option>' + terms.map(t => `<option value="${escHtml(t)}">${escHtml(t)}</option>`).join('');
    if (prev && terms.includes(prev)) termSel.value = prev;
  }

  const waitSub = DASHBOARD_DATA.submissions.filter(s => s.status === 'WAIT_TEACHER' || s.status === 'PENDING_TEACHER').length;
  const wait12 = DASHBOARD_DATA.requests12.filter(r => r.status === 'WAIT_TEACHER_12' || r.status === 'PENDING_TEACHER').length;
  const trashTotal = DASHBOARD_DATA.trash12.length + DASHBOARD_DATA.trashSubs.length;
  ['sbBadgeWaitSub', 'badgeWaitSub'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = waitSub; });
  ['sbBadgeWait12', 'badgeWait12'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = wait12; });
  ['sbBadgeTrashCount', 'badgeTrashCount'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = trashTotal; });

  document.getElementById('statTotal').textContent = DASHBOARD_DATA.submissions.length;
  document.getElementById('statWait').textContent = waitSub;
  document.getElementById('statApproved').textContent = DASHBOARD_DATA.submissions.filter(s => s.status === 'APPROVED_FOR_REGISTRAR' || s.status === 'PENDING_REGISTRAR').length;
  document.getElementById('statCompleted').textContent = DASHBOARD_DATA.submissions.filter(s => s.status === 'COMPLETED').length;

  renderSubmissionsTable();
  renderReq12Table();
  if (CURRENT_USER.role === 'ADMIN') renderAdminPanels();
}

// ==================== KPCH 1-2 Management ====================
function match12Status(actual, filterVal) {
  if (filterVal === 'ALL') return true;
  if (filterVal === 'PENDING_TEACHER') return actual === 'WAIT_TEACHER_12' || actual === 'PENDING_TEACHER';
  if (filterVal === 'APPROVED') return actual === 'APPROVED_12' || actual === 'APPROVED';
  if (filterVal === 'REJECTED') return actual === 'REJECTED_12' || actual === 'REJECTED';
  return actual === filterVal;
}

function matchSubStatus(actual, filterVal) {
  if (filterVal === 'ALL') return true;
  if (filterVal === 'PENDING_TEACHER') return actual === 'WAIT_TEACHER' || actual === 'PENDING_TEACHER';
  if (filterVal === 'PENDING_REGISTRAR') return actual === 'APPROVED_FOR_REGISTRAR' || actual === 'PENDING_REGISTRAR';
  return actual === filterVal;
}

function getFiltered12() {
  const kw = (document.getElementById('filter12Keyword')?.value || '').trim().toLowerCase();
  const st = document.getElementById('filter12Status')?.value || 'ALL';
  const tc = document.getElementById('filter12Teacher')?.value || 'ALL';
  return DASHBOARD_DATA.requests12.filter(r => {
    if (!match12Status(r.status, st)) return false;
    if (tc !== 'ALL' && r.teacher_id !== tc) return false;
    if (kw) {
      const hay = `${r.id} ${r.student_id} ${r.student_name} ${r.activity_name} ${r.category} ${r.group_name}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

function renderReq12Table() {
  const list = getFiltered12();
  const tbody = document.getElementById('req12TableBody');
  const mbox = document.getElementById('req12MobileList');
  const batchBar = document.getElementById('req12BatchButtons');
  const isAdmin = CURRENT_USER && CURRENT_USER.role === 'ADMIN';
  if (batchBar) {
    batchBar.innerHTML = `
      <button type="button" class="btn btn-success btn-sm rounded-3" onclick="batchApprove12UI()"><i class="bi bi-check2-all me-1"></i>อนุมัติที่เลือก</button>
      <button type="button" class="btn btn-danger btn-sm rounded-3" onclick="batchReject12UI()"><i class="bi bi-x-circle me-1"></i>ไม่อนุมัติที่เลือก</button>
      <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="printBatch12UI()"><i class="bi bi-eye me-1"></i>ตรวจ/แก้ไข/พิมพ์ กพช. 1-2</button>
      <button type="button" class="btn btn-primary btn-sm rounded-3" onclick="openDoc56ModalSelected()"><i class="bi bi-file-earmark-richtext me-1"></i>บันทึกข้อความ กพช. 3</button>
    `;
  }
  if (!list.length) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">ไม่พบคำขอ กพช. 1-2 ตามเงื่อนไข</td></tr>';
    if (mbox) mbox.innerHTML = '<div class="cute-card p-4 text-center text-muted">ไม่พบคำขอ กพช. 1-2</div>';
    update12SelectedCount();
    return;
  }
  if (tbody) {
    tbody.innerHTML = list.map(r => `<tr>
      <td><input type="checkbox" class="form-check-input chk-12" value="${escHtml(r.id)}" onchange="update12SelectedCount()"></td>
      <td>
        <div class="fw-bold">${escHtml(r.student_id)}</div>
        <div>${escHtml(r.student_name)}</div>
        <div class="text-muted" style="font-size:0.74rem;">${escHtml(r.id)}</div>
      </td>
      <td>
        <div class="fw-semibold">${escHtml(r.activity_name)}</div>
        <div class="text-muted" style="font-size:0.75rem;">${escHtml(r.category)}</div>
      </td>
      <td class="text-center fw-bold">${escHtml(r.hours)}</td>
      <td><div>${escHtml(r.teacher_name || '-')}</div><div class="text-muted" style="font-size:0.74rem;">${escHtml(r.group_name || '-')}</div></td>
      <td>${statusBadge12(r.status)}</td>
      <td class="text-end text-nowrap">
        ${isAdmin ? `<button type="button" class="btn btn-warning btn-sm rounded-3 me-1" onclick="openAdminEditModal('12', '${escHtml(r.id)}')" title="Admin แก้ไข"><i class="bi bi-pencil-square"></i> แก้ไข</button>` : ''}
        <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="open12DetailModal('${escHtml(r.id)}')"><i class="bi bi-eye me-1"></i>ดู / จัดการ</button>
      </td>
    </tr>`).join('');
  }
  if (mbox) {
    mbox.innerHTML = list.map(r => `
      <div class="mobile-item-card">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
          <div class="form-check"><input type="checkbox" class="form-check-input chk-12-m" value="${escHtml(r.id)}" onchange="syncMobileCheck12('${escHtml(r.id)}', this.checked)"><span class="fw-bold small">${escHtml(r.student_id)}</span></div>
          ${statusBadge12(r.status)}
        </div>
        <div class="fw-semibold">${escHtml(r.student_name)}</div>
        <div class="small text-primary mb-1">${escHtml(r.activity_name)} (${escHtml(r.hours)} ชม.)</div>
        <div class="d-flex justify-content-between align-items-center gap-1 mt-2">
          <span class="text-muted" style="font-size:0.74rem;">${escHtml(r.id)}</span>
          <div class="d-flex gap-1">
            ${isAdmin ? `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="openAdminEditModal('12', '${escHtml(r.id)}')">แก้ไข</button>` : ''}
            <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="open12DetailModal('${escHtml(r.id)}')">ดู / จัดการ</button>
          </div>
        </div>
      </div>
    `).join('');
  }
  update12SelectedCount();
}

function syncMobileCheck12(id, checked) {
  document.querySelectorAll(`.chk-12[value="${CSS.escape(id)}"]`).forEach(c => { c.checked = checked; });
  update12SelectedCount();
}

function toggleSelectAll12(checked) {
  document.querySelectorAll('.chk-12, .chk-12-m').forEach(c => { c.checked = checked; });
  update12SelectedCount();
}

function getSelected12Ids() {
  const desktop = Array.from(document.querySelectorAll('.chk-12:checked')).map(c => c.value);
  const mobile = Array.from(document.querySelectorAll('.chk-12-m:checked')).map(c => c.value);
  return [...new Set([...desktop, ...mobile])];
}

function getSelected12Items() {
  const ids = getSelected12Ids();
  return DASHBOARD_DATA.requests12.filter(r => ids.includes(r.id));
}

function update12SelectedCount() {
  const n = getSelected12Ids().length;
  const badge = document.getElementById('req12SelectedCount');
  if (badge) badge.textContent = `เลือก ${n} รายการ`;
}

function open12DetailModal(id) {
  const it = DASHBOARD_DATA.requests12.find(r => r.id === id);
  if (!it) return;
  const isAdmin = CURRENT_USER && CURRENT_USER.role === 'ADMIN';
  const canApprove = CURRENT_USER && (CURRENT_USER.role === 'TEACHER' || isAdmin);
  const isWaiting = it.status === 'WAIT_TEACHER_12' || it.status === 'PENDING_TEACHER';
  document.getElementById('detail12Body').innerHTML = `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <span class="badge bg-light text-dark border fs-6">${escHtml(it.id)}</span>
      ${statusBadge12(it.status)}
    </div>
    <div class="row g-2 small mb-3">
      <div class="col-md-6"><strong>รหัสนักศึกษา:</strong> ${escHtml(it.student_id)}</div>
      <div class="col-md-6"><strong>ชื่อ-นามสกุล:</strong> ${escHtml(it.student_name)}</div>
      <div class="col-md-6"><strong>ระดับการศึกษา:</strong> ${escHtml(it.level)}</div>
      <div class="col-md-6"><strong>สถานที่เรียน / ศกร.ตำบล:</strong> ${escHtml(it.group_name || '-')}</div>
      <div class="col-md-6"><strong>ครูที่ปรึกษา:</strong> ${escHtml(it.teacher_name || '-')}</div>
      <div class="col-md-6"><strong>ประเภท / ชั่วโมง:</strong> ${escHtml(it.category)} (${escHtml(it.hours)} ชม.)</div>
      <div class="col-12"><strong>ชื่อโครงการ:</strong> ${escHtml(it.activity_name)}</div>
      <div class="col-md-6"><strong>ระยะเวลา:</strong> ${escHtml(formatDateRangeThai(it.start_date, it.end_date))}</div>
      <div class="col-md-6"><strong>สถานที่:</strong> ${escHtml(it.location)}</div>
    </div>
    <div class="mb-2"><div class="small fw-bold mb-1">วัตถุประสงค์ / แผนดำเนินงาน</div><div class="detail-text-box">${escHtml(it.plan_detail || '-')}</div></div>
    <div class="mb-2"><div class="small fw-bold mb-1">ผลที่คาดว่าจะได้รับ</div><div class="detail-text-box">${escHtml(it.expected_outcome || '-')}</div></div>
    ${it.teacher_comment ? `<div class="alert alert-light border small mt-2 mb-0"><strong>ความเห็นครู:</strong> ${escHtml(it.teacher_comment)}</div>` : ''}
  `;
  let footer = `
    <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="printForm12('${escHtml(it.id)}')"><i class="bi bi-eye me-1"></i>ตรวจสอบ / พิมพ์ (กพช. 1-2)</button>
    <button type="button" class="btn btn-outline-info btn-sm rounded-3" onclick="openDoc56ModalSingle('${escHtml(it.id)}')"><i class="bi bi-file-earmark-richtext me-1"></i>บันทึก กพช. 3</button>
  `;
  if (isAdmin) {
    footer += `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="bootstrap.Modal.getOrCreateInstance(document.getElementById('detail12Modal')).hide(); openAdminEditModal('12', '${escHtml(it.id)}')"><i class="bi bi-pencil-square me-1"></i>แก้ไขทั้งหมด (Admin)</button>`;
  } else {
    footer += `<button type="button" class="btn btn-outline-warning btn-sm rounded-3" onclick="staffPromptFixStudentId('12', '${escHtml(it.id)}')"><i class="bi bi-pencil me-1"></i>แก้รหัส นศ.</button>`;
  }
  if (canApprove && isWaiting) {
    footer += `
      <button type="button" class="btn btn-success btn-sm rounded-3" onclick="process12Single('${escHtml(it.id)}', 'APPROVE')"><i class="bi bi-check-lg me-1"></i>อนุมัติ</button>
      <button type="button" class="btn btn-danger btn-sm rounded-3" onclick="process12Single('${escHtml(it.id)}', 'REJECT')"><i class="bi bi-x-lg me-1"></i>ไม่อนุมัติ</button>
    `;
  }
  if (isAdmin) {
    footer += `<button type="button" class="btn btn-outline-danger btn-sm rounded-3" onclick="softDelete12UI('${escHtml(it.id)}')"><i class="bi bi-trash3 me-1"></i>ย้ายลงถังขยะ</button>`;
  }
  document.getElementById('detail12Footer').innerHTML = footer;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detail12Modal')).show();
}

function openDoc56ModalSingle(id) {
  const it = DASHBOARD_DATA.requests12.find(r => r.id === id);
  if (!it) return;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detail12Modal')).hide();
  openDoc56ModalWithItems([it]);
}

function printForm12(id) {
  const it = DASHBOARD_DATA.requests12.find(r => r.id === id);
  if (!it) return;
  printHtmlDocument(buildKPCH12Html([it]), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 1-2 (${it.student_name})`,
    filename: `KPCH12_${it.student_id}`,
    onPrint: () => markPrintedClient('12', [it.id])
  });
}

function printBatch12UI() {
  const items = getSelected12Items();
  if (!items.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกคำขอ กพช. 1-2 อย่างน้อย 1 รายการ', 'warning');
  printHtmlDocument(buildKPCH12Html(items), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 1-2 (${items.length} ชุด)`,
    filename: `KPCH12_Batch_${items.length}`,
    onPrint: () => markPrintedClient('12', items.map(x => x.id))
  });
}

async function process12Single(id, decision) {
  const { value: reason, isConfirmed } = await Swal.fire({
    title: decision === 'APPROVE' ? 'ยืนยันอนุมัติคำขอ กพช. 1-2' : 'ยืนยันไม่อนุมัติคำขอ',
    input: 'text',
    inputLabel: decision === 'APPROVE' ? 'ความเห็นเพิ่มเติม (ถ้ามี)' : 'ระบุเหตุผลที่ไม่อนุมัติ / สิ่งที่ต้องแก้ไข',
    inputPlaceholder: 'ระบุข้อความ...',
    showCancelButton: true,
    confirmButtonText: 'ยืนยัน',
    cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  if (decision === 'REJECT' && !String(reason || '').trim()) return Swal.fire('กรุณาระบุเหตุผล', 'กรุณาระบุเหตุผลในการตีกลับ/ไม่อนุมัติ', 'warning');
  const res = await callApi('processApproval12', { token: CURRENT_TOKEN, req12_id: id, decision, reason: reason || '' }, true, 'กำลังบันทึกผลการพิจารณา...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detail12Modal')).hide();
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกผลการพิจารณา กพช. 1-2 เรียบร้อยแล้ว', 'success');
}

async function batchApprove12UI() {
  const ids = getSelected12Ids();
  if (!ids.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกคำขอที่ต้องการอนุมัติ', 'warning');
  const ok = await Swal.fire({ title: `อนุมัติคำขอ ${ids.length} รายการ?`, icon: 'question', showCancelButton: true, confirmButtonText: 'อนุมัติทั้งหมด', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('batchApprove12', { token: CURRENT_TOKEN, req12_ids: ids }, true, 'กำลังอนุมัติแบบกลุ่ม...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', `อนุมัติคำขอเรียบร้อย ${res.count || res.updated || ids.length} รายการ`, 'success');
}

async function batchReject12UI() {
  const ids = getSelected12Ids();
  if (!ids.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกคำขอที่ต้องการไม่อนุมัติ', 'warning');
  const { value: reason, isConfirmed } = await Swal.fire({
    title: `ไม่อนุมัติ ${ids.length} รายการ`,
    input: 'text',
    inputLabel: 'เหตุผลที่ไม่อนุมัติ',
    showCancelButton: true,
    confirmButtonText: 'ยืนยัน',
    cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  if (!String(reason || '').trim()) return Swal.fire('กรุณาระบุเหตุผล', '', 'warning');
  const res = await callApi('batchReject12', { token: CURRENT_TOKEN, req12_ids: ids, reason: reason.trim() }, true, 'กำลังบันทึกผล...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกผลเรียบร้อยแล้ว', 'success');
}

// ==================== Doc 5-6 (Memo KPCH 3) ====================
function openDoc56ModalSelected() {
  const items = getSelected12Items();
  if (!items.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกคำขอ กพช. 1-2 อย่างน้อย 1 รายการ', 'warning');
  openDoc56ModalWithItems(items);
}

function openDoc56ModalWithItems(items) {
  DOC56_ITEMS = items || [];
  if (!DOC56_ITEMS.length) return;
  const first = DOC56_ITEMS[0];
  const catObj = PUBLIC_CATEGORIES.find(c => (c.cat_name || c.name) === first.category);
  const gdocBar = document.getElementById('d56_gdoc_bar');
  const hasTpl = Boolean(DOC_TEMPLATES_READY.has_memo56 || DOC_TEMPLATES_READY.memo56 || (DASHBOARD_DATA.doc_templates_admin && DASHBOARD_DATA.doc_templates_admin.memo56_url));
  if (gdocBar) gdocBar.style.display = hasTpl ? 'block' : 'none';
  document.getElementById('d56_count').innerText = DOC56_ITEMS.length;
  document.getElementById('d56_doc_no').value = SYSTEM_CONFIG.doc_no_prefix || 'ศธ 07058.02/';
  document.getElementById('d56_doc_date').value = formatThaiDate(new Date().toISOString().slice(0, 10));
  document.getElementById('d56_advisor_pos').value = SYSTEM_CONFIG.default_advisor_pos || 'บรรณารักษ์ / ครูประจำกลุ่ม';
  document.getElementById('d56_project_name').value = first.activity_name || '';
  document.getElementById('d56_hours').value = (catObj && catObj.default_hours) ? catObj.default_hours : (first.hours || SYSTEM_CONFIG.default_hours || 25);
  document.getElementById('d56_rationale').value = (catObj && catObj.default_rationale)
    ? catObj.default_rationale
    : 'กิจกรรมพัฒนาคุณภาพชีวิต (กพช.) เป็นกิจกรรมที่เป็นองค์ประกอบสำคัญส่วนหนึ่งในโครงสร้างที่กำหนดไว้ในหลักเกณฑ์ และวิธีการจัดการศึกษานอกระบบระดับการศึกษาขั้นพื้นฐาน พุทธศักราช 2551 มุ่งเน้นให้เกิดการพัฒนาตนเอง ครอบครัว ชุมชน สังคมและประเทศชาติ เพื่อให้ดำรงอยู่ในสังคมอย่างมีความสุข';
  document.getElementById('d56_objectives').value = '3.1 เพื่อเป็นการเปลี่ยนแปลงในการพัฒนาตนเอง ให้มีระเบียบ วินัย และการเสียสละ\n3.2 เพื่อส่งเสริมให้เป็นผู้มีน้ำใจ เสียสละ ในการพัฒนาตนเอง ครอบครัว ชุมชน สังคมและประเทศชาติ';
  document.getElementById('d56_target').value = `นักศึกษา ${SCHOOL_NAME} ระดับประถมศึกษา มัธยมศึกษาตอนต้น และมัธยมศึกษาตอนปลาย`;
  document.getElementById('d56_steps').value = '5.1 วางแผนการจัดกิจกรรม\n5.2 ปรึกษาอาจารย์ที่ปรึกษา\n5.3 เข้าร่วมโครงการ\n5.4 เสนอโครงการการจัดกิจกรรม';
  document.getElementById('d56_location').value = first.location || `${SCHOOL_NAME} จังหวัดปทุมธานี`;
  document.getElementById('d56_start_date').value = formatDateInput(first.start_date || first.plan_start_date);
  document.getElementById('d56_end_date').value = formatDateInput(first.end_date || first.plan_end_date);
  document.getElementById('d56_budget').value = '-';
  document.getElementById('d56_material').value = SYSTEM_CONFIG.default_material || 'หนังสือ / อุปกรณ์การทำกิจกรรม';
  document.getElementById('d56_labor').value = SYSTEM_CONFIG.default_labor || `นักศึกษา ${SCHOOL_NAME}`;
  document.getElementById('d56_expected').value = `นักศึกษา ${SCHOOL_NAME} ได้รับการพัฒนาตนเอง ในด้านการคิด การกระทำ และการฝึกบันทึก สามารถนำความรู้และประสบการณ์ที่ได้รับมาประยุกต์ใช้ในชีวิตประจำวัน`;
  document.getElementById('d56_advisor').value = first.teacher_name || (CURRENT_USER?.full_name || '');
  document.getElementById('d56_teacher_opinion').value = SYSTEM_CONFIG.default_teacher_opinion || '';
  document.getElementById('d56_comm1').value = COMM_1_NAME;
  document.getElementById('d56_comm2').value = COMM_2_NAME;
  document.getElementById('d56_comm3').value = COMM_3_NAME;
  document.getElementById('d56_director').value = DIRECTOR_NAME;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('doc56Modal')).show();
}

function buildDoc56Html(forWord = false) {
  const items = DOC56_ITEMS;
  if (!items || items.length === 0) return '';
  const cfg = {
    docNo: document.getElementById('d56_doc_no').value.trim() || 'ศธ 07058.02/........',
    docDate: document.getElementById('d56_doc_date').value.trim() || '........................',
    advisorPos: document.getElementById('d56_advisor_pos').value.trim() || 'ครูประจำกลุ่ม',
    projName: document.getElementById('d56_project_name').value.trim(),
    hours: document.getElementById('d56_hours').value || '25',
    rationale: document.getElementById('d56_rationale').value,
    objectives: document.getElementById('d56_objectives').value,
    target: document.getElementById('d56_target').value,
    steps: document.getElementById('d56_steps').value,
    loc: document.getElementById('d56_location').value,
    sDate: formatThaiDateWithLabel(document.getElementById('d56_start_date').value),
    eDate: formatThaiDateWithLabel(document.getElementById('d56_end_date').value),
    budget: document.getElementById('d56_budget').value,
    material: document.getElementById('d56_material').value,
    labor: document.getElementById('d56_labor').value,
    expected: document.getElementById('d56_expected').value,
    advisor: document.getElementById('d56_advisor').value,
    tOpinion: document.getElementById('d56_teacher_opinion').value,
    comm1: document.getElementById('d56_comm1').value,
    comm2: document.getElementById('d56_comm2').value,
    comm3: document.getElementById('d56_comm3').value,
    director: document.getElementById('d56_director').value
  };
  const isGroup = items.length > 1;
  const leader = items.find(i => (i.role_note || '').includes('ประธาน')) || items[0];
  const garudaSrc = forWord ? 'cid:garuda_img' : GARUDA_URL;
  const rowsHtml = items.map((s, idx) => `
    <tr>
      <td style="text-align:center;">${idx + 1}</td>
      <td>${escHtml(s.student_name)}</td>
      <td style="text-align:center;">${escHtml(s.student_id)}</td>
      <td style="text-align:center;">${escHtml(s.role_note || (idx === 0 && isGroup ? 'ประธาน' : ''))}</td>
      <td style="text-align:center;">${escHtml(s.level || '')}</td>
    </tr>
  `).join('');

  const memo56Html = `
    <div class="memo-page">
      <div class="memo-header"><img src="${garudaSrc}" class="memo-garuda" onerror="this.style.display='none'"><div class="memo-title">บันทึกข้อความ</div></div>
      <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; ${escHtml(SCHOOL_NAME)} &nbsp; <b>โทร.</b> ${escHtml(SYSTEM_CONFIG.school_phone || '02 524 0645')}</div>
      <div class="memo-field" style="display:flex; justify-content:space-between;"><span><b>ที่</b> &nbsp; ${escHtml(cfg.docNo)}</span><span><b>วันที่</b> &nbsp; ${escHtml(cfg.docDate)} &nbsp;&nbsp;&nbsp;&nbsp;</span></div>
      <div class="memo-field"><b>เรื่อง</b> &nbsp; ขออนุมัติโครงการกิจกรรมพัฒนาคุณภาพชีวิต</div>
      <div class="memo-divider"></div>
      <div class="memo-field" style="margin-bottom:10px;"><b>เรียน</b> &nbsp; ผู้อำนวยการ${escHtml(SCHOOL_NAME)}</div>
      <div class="memo-indent">ด้วยนักศึกษา ${escHtml(SCHOOL_NAME)} ระดับประถมศึกษา มัธยมศึกษาตอนต้น และมัธยมศึกษาตอนปลาย จำนวน ${items.length} คน ได้เสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต โครงการ/กิจกรรม ${escHtml(cfg.projName)} ระหว่างวันที่ ${cfg.sDate} ถึงวันที่ ${cfg.eDate} สถานที่ปฏิบัติกิจกรรม ณ ${escHtml(cfg.loc)}</div>
      <div class="memo-indent">ในการนี้ ข้าพเจ้า ได้ดำเนินการตรวจสอบแบบเสนอโครงการแล้ว ปรากฏว่ามีความครบถ้วน ถูกต้อง และเหมาะสมที่จะปฏิบัติได้</div>
      <div class="memo-indent">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ</div>
      <div class="sig-center" style="margin-left:38%; margin-top:24px;">ลงชื่อ..................................................<br>(${escHtml(cfg.advisor)})<br>ตำแหน่ง &nbsp;&nbsp; ${escHtml(cfg.advisorPos)}</div>
      <div style="margin-left:32%; margin-top:24px; line-height:1.6;">&#9744; อนุมัติ<br>&#9744; มอบคณะกรรมการตรวจสอบและประเมินค่าหน่วยกิจกรรม</div>
      <div class="sig-center" style="margin-left:38%; margin-top:34px;">(${escHtml(cfg.director)})<br>ผู้อำนวยการ${escHtml(SCHOOL_NAME)}</div>
    </div>`;

  const k3Html = `
    <div style="line-height:1.28; font-size:14.5pt; color:#000000;">
      <div class="kpch-box-tag">กพช. 3</div>
      <div class="doc-title-center" style="font-size:17pt !important;">แบบเสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต (สำหรับผู้เรียน)</div>
      <div style="margin-top:4px;"><b>ส่วนที่ 1 สำหรับผู้เรียน</b> &nbsp;|&nbsp; เสนอต่อสถานศึกษา <b>${escHtml(SCHOOL_NAME)}</b></div>
      <div><b>1. ชื่อโครงการ</b> &nbsp; ${escHtml(cfg.projName)}</div>
      <div><b>2. หลักการและเหตุผล</b><div class="doc-section-indent">${escHtml(cfg.rationale).replace(/\n/g, '<br>')}</div></div>
      <div><b>3. วัตถุประสงค์</b><div class="doc-section-indent">${escHtml(cfg.objectives).replace(/\n/g, '<br>')}</div></div>
      <div><b>4. เป้าหมาย</b><div class="doc-section-indent">${escHtml(cfg.target).replace(/\n/g, '<br>')}</div></div>
      <div><b>5. ขั้นตอน/แผนการปฏิบัติโครงการ</b><div class="doc-section-indent">${escHtml(cfg.steps).replace(/\n/g, '<br>')}</div></div>
      <div><b>6. สถานที่ดำเนินการ</b> &nbsp; ${escHtml(cfg.loc)}</div>
      <div><b>7. ระยะเวลาการดำเนินโครงการ</b> &nbsp; ระหว่างวันที่ ${cfg.sDate} ถึงวันที่ ${cfg.eDate}</div>
      <div><b>8. ปัจจัยในการดำเนินโครงการ</b> &nbsp; 8.1 เงิน ${escHtml(cfg.budget)} &nbsp; 8.2 วัสดุ ${escHtml(cfg.material)} &nbsp; 8.3 แรงงาน ${escHtml(cfg.labor)}</div>
      <div style="margin-bottom:4px;"><b>9. ผลที่คาดว่าจะได้รับ</b><div class="doc-section-indent">${escHtml(cfg.expected).replace(/\n/g, '<br>')}</div></div>
      <div><b>10. ผู้รับผิดชอบโครงการ</b> ชื่อ ${isGroup ? '........................................' : escHtml(leader.student_name)} รหัส ${isGroup ? '........................' : escHtml(leader.student_id)} (กรณีเสนอเป็นรายบุคคล)</div>
      <div><b>11. ผู้รับผิดชอบโครงการ</b> จำนวน ${isGroup ? items.length : '............'} คน ได้แก่ ${isGroup ? escHtml(leader.student_name) + ' และคณะ' : '........................................'} (กรณีเสนอเป็นกลุ่ม)</div>
      <div style="text-align:center; font-weight:bold; margin-top:4px;">รายชื่อผู้เข้าร่วมทำ${escHtml(cfg.projName)}</div>
      <table class="doc-table" style="font-size:14pt !important;"><thead><tr><th style="width:40px;">ที่</th><th>ชื่อ - สกุล</th><th style="width:125px;">รหัสนักศึกษา</th><th style="width:105px;">หมายเหตุ</th><th style="width:105px;">ระดับ</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <div style="margin-top:6px;"><b>12. ที่ปรึกษาโครงการ</b> &nbsp;&nbsp; 1. ${escHtml(cfg.advisor)}</div>
      <div class="sig-center" style="margin-left:38%; margin-top:10px;">
        <div>ลงชื่อ..................................................ผู้เสนอ/ประธานโครงการ</div>
        <div>(${escHtml(leader.student_name)})</div>
      </div>
      <div style="font-size:13.5pt !important; margin-top:4px;"><b>หมายเหตุ</b> ผู้เสนอ/ประธานโครงการ คัดเลือกจากนักศึกษาที่เข้าร่วมโครงการ หากทำโครงการคนเดียว ก็ถือว่าเป็นผู้เสนอและประธาน ด้วย</div>
      <div style="margin-top:6px;"><b>ส่วนที่ 2 สำหรับสถานศึกษา</b> &nbsp; ความเห็นครูผู้รับผิดชอบกลุ่มนักศึกษาที่จัดทำกิจกรรม กพช.<div class="doc-section-indent">${escHtml(cfg.tOpinion)}</div></div>
      <div class="sig-center" style="margin-left:35%; margin-top:10px;">ลงชื่อ..................................................ครูผู้รับผิดชอบกลุ่มนักศึกษาที่ทำกิจกรรม กพช.<br>(${escHtml(cfg.advisor)})</div>
      <div class="page-break-before" style="page-break-inside:avoid;">
        <div><b>ความเห็นชอบของคณะกรรมการพิจารณาและประเมินผลการปฏิบัติโครงการ กพช.</b></div>
        <div style="margin-left:1.5cm; margin-top:4px;">&#9744; เห็นควรดำเนินการได้ โดยประมาณค่าหน่วยกิจกรรมโครงการนี้ จำนวน ......<b>${escHtml(cfg.hours)}</b>...... ชั่วโมง<br>&#9744; ควรปรับปรุงแก้ไข<br>1. ..............................................................................................................<br>2. ..............................................................................................................<br>3. ..............................................................................................................</div>
        <div class="sig-center" style="margin-top:16px;">
          ลงชื่อ.................................................. ประธานคณะกรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการ<br>(${escHtml(cfg.comm1)})<br><br>
          ลงชื่อ.................................................. กรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการ<br>(${escHtml(cfg.comm2)})<br><br>
          ลงชื่อ.................................................. กรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการและเลขานุการ<br>(${escHtml(cfg.comm3)})
        </div>
        <div class="sig-row-2" style="margin-top:24px;">
          <div class="sig-col" style="text-align:left;"><b>เสนอหัวหน้าสถานศึกษา</b><br>........................................................................<br>........................................................................<br><br><div style="text-align:center;">ลงชื่อ..........................................นายทะเบียน<br>(${REGISTRAR_NAME ? escHtml(REGISTRAR_NAME) : '..........................................'})</div></div>
          <div class="sig-col" style="text-align:left;"><b>ความเห็นของหัวหน้าสถานศึกษา</b><br>........................................................................<br>........................................................................<br><br><div style="text-align:center;">ลงชื่อ..........................................<br>(${escHtml(cfg.director)})<br>ผู้อำนวยการ ${escHtml(SCHOOL_NAME)}<br>วันที่............เดือน....................พ.ศ. .........</div></div>
        </div>
      </div>
    </div>`;

  return memo56Html + k3Html;
}

async function executeOutputDoc56(mode) {
  const html = buildDoc56Html(mode === 'word');
  if (!html) return;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('doc56Modal')).hide();
  const ids = DOC56_ITEMS.map(x => x.req12_id || x.id);
  if (mode === 'word') {
    markPrintedClient('3', ids);
    await downloadWordMhtml('Memo_KPCH3', html, [{ cid: 'garuda_img', url: GARUDA_URL }]);
  } else {
    printHtmlDocument(html, {
      title: 'ตรวจสอบและแก้ไขก่อนพิมพ์ บันทึกข้อความ + กพช. 3',
      filename: 'Memo_KPCH3',
      onPrint: () => markPrintedClient('3', ids)
    });
  }
}

// ==================== KPCH 5 & KPCH 4 Builders (Pure Black) ====================
function buildKPCH5Html(item, isLastInPrint, imagesBase64 = [], directorNameOverride = '', forWord = false) {
  const chkBox = '<span style="display:inline-block; width:13px; height:13px; border:1px solid #000000; vertical-align:-2px; margin-right:5px;"></span>';
  const row5 = 'display:flex; align-items:center; gap:8px; margin-bottom:4px; line-height:1.3;';
  const phaseRow = (label) => `<div style="${row5} margin-top:4px;"><span style="white-space:nowrap;">${label}</span><span>เมื่อวันที่</span>${makeDotInline('', 'width:50px;')}<span>เดือน</span>${makeDotInline('', 'width:95px;')}<span>พ.ศ.</span>${makeDotFlex('', 'min-width:50px;')}</div><div style="padding-left:22px; margin-bottom:4px;">${chkBox}ผ่าน &nbsp;&nbsp;&nbsp;&nbsp; ${chkBox}ปรับปรุง</div><div style="${row5} padding-left:22px; margin-bottom:6px;"><span>เหตุผลประกอบการประเมิน</span>${makeDotFlex('')}</div>`;
  const startTxt = (item.start_date || item.activity_date) ? formatShortThaiDate(item.start_date || item.activity_date) : '';
  const endTxt = (item.end_date || item.activity_end_date) ? formatShortThaiDate(item.end_date || item.activity_end_date) : '';
  const dirDisplay = escHtml(directorNameOverride || DIRECTOR_NAME);
  const photoPage = imagesBase64.length > 0 ? `<div class="${isLastInPrint ? '' : 'memo-page'}"><div style="text-align:center; font-weight:bold; font-size:16.5pt; margin-bottom:8px;">ภาพถ่ายประกอบการดำเนินกิจกรรม (${escHtml(item.student_name)})</div><div style="text-align:center; font-size:14pt; margin-bottom:10px;">โครงการ: ${escHtml(item.activity_name)} | รหัสอ้างอิง: ${escHtml(item.id || item.req_id)}</div><div class="photo-grid">${imagesBase64.map((b, pIdx) => `<img src="${forWord ? `cid:photo_k5_${pIdx}` : b}">`).join('')}</div></div>` : '';
  return `
    <div class="memo-page" style="font-size:14.5pt; line-height:1.35; color:#000000;">
      <div style="text-align:right; font-size:14.5pt; margin-bottom:2px;">กพช. 5</div>
      <div style="text-align:center; font-weight:bold; font-size:16.5pt; margin-bottom:10px;">แบบประเมินผลการปฏิบัติโครงการกิจกรรมพัฒนาคุณภาพชีวิต</div>
      <div style="${row5}"><span>ชื่อโครงการที่ประเมิน</span>${makeDotFlex(item.activity_name)}</div>
      <div style="${row5}"><span>ชื่อประธานโครงการ</span>${makeDotFlex(item.student_name)}</div>
      <div style="${row5}"><span>ระยะเวลาที่เริ่มปฏิบัติตามโครงการ</span>${makeDotFlex(startTxt)}<span>วันสิ้นสุดโครงการ</span>${makeDotFlex(endTxt)}</div>
      <div style="${row5} margin-bottom:10px;"><span>สถานที่ปฏิบัติโครงการ</span>${makeDotFlex(item.location || '')}</div>
      <div style="font-weight:bold; margin-bottom:4px;">บันทึกความก้าวหน้าโครงการ</div>
      ${phaseRow('ระยะที่ 1 ก่อนดำเนินโครงการ')}${phaseRow('ระยะที่ 2 ระหว่างดำเนินโครงการ')}${phaseRow('ระยะที่ 3 เสร็จสิ้นโครงการ')}
      <div style="font-weight:bold; margin-top:10px; margin-bottom:6px;">สรุปรายละเอียดการประเมินผลโครงการ</div>
      <table class="batch-table" style="font-size:13.5pt !important; margin-top:0;">
        <thead><tr><th rowspan="2" style="width:6%;">ที่</th><th rowspan="2" style="width:52%;">รายการ</th><th colspan="2" style="width:22%;">คะแนน</th><th rowspan="2" style="width:20%;">หมายเหตุ</th></tr><tr><th>เต็ม</th><th>ได้</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">1</td><td>ประโยชน์ที่ผู้เรียน/ครอบครัว/ชุมชนได้รับ</td><td style="text-align:center;">20</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">2</td><td>การใช้กระบวนการกลุ่ม</td><td style="text-align:center;">20</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">3</td><td>ความยากง่ายในการดำเนินงาน</td><td style="text-align:center;">20</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">4</td><td>การมีส่วนร่วมของตนเอง/ครอบครัว/ชุมชน</td><td style="text-align:center;">10</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">5</td><td>ความเหมาะสมในการใช้เวลาปฏิบัติงาน</td><td style="text-align:center;">10</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">6</td><td>ปัจจัยที่เอื้อต่อความสำเร็จ</td><td style="text-align:center;">10</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">7</td><td>ความคิดริเริ่มสร้างสรรค์</td><td style="text-align:center;">10</td><td></td><td></td></tr>
          <tr><td colspan="2" style="text-align:center; font-weight:bold;">รวม</td><td style="text-align:center;">100</td><td></td><td></td></tr>
        </tbody>
      </table>
    </div>
    <div class="${(isLastInPrint && !photoPage) ? '' : 'memo-page'}" style="font-size:15pt; line-height:1.5; color:#000000;">
      <div style="text-align:center; margin-bottom:10px;">- 2 -</div>
      <div style="font-weight:bold; margin-bottom:8px;">ความเห็นของคณะกรรมการ</div>
      <div style="display:flex; margin-bottom:10px;">${makeDotFlex('')}</div><div style="display:flex; margin-bottom:10px;">${makeDotFlex('')}</div><div style="display:flex; margin-bottom:26px;">${makeDotFlex('')}</div>
      <div style="display:flex; justify-content:center; gap:6px; margin-bottom:24px;"><span>ประเมินผลเมื่อวันที่</span>${makeDotInline('', 'width:65px;')}<span>เดือน</span>${makeDotInline('', 'width:110px;')}<span>พ.ศ.</span>${makeDotInline('', 'width:70px;')}</div>
      <div style="margin-left:20%; margin-bottom:20px;"><div style="display:flex;"><span>ลงชื่อ</span><div style="text-align:center; margin:0 6px;">${makeDotInline('', 'width:190px;')}<br>(${escHtml(COMM_1_NAME)})</div><span>ประธานคณะกรรมการ</span></div></div>
      <div style="margin-left:20%; margin-bottom:20px;"><div style="display:flex;"><span>ลงชื่อ</span><div style="text-align:center; margin:0 6px;">${makeDotInline('', 'width:190px;')}<br>(${escHtml(COMM_2_NAME)})</div><span>คณะกรรมการ</span></div></div>
      <div style="margin-left:20%; margin-bottom:28px;"><div style="display:flex;"><span>ลงชื่อ</span><div style="text-align:center; margin:0 6px;">${makeDotInline('', 'width:190px;')}<br>(${escHtml(COMM_3_NAME)})</div><span>คณะกรรมการและเลขานุการ</span></div></div>
      <div style="font-weight:bold; margin-bottom:4px;">ผลการพิจารณาอนุมัติของผู้บริหารสถานศึกษา</div>
      <div style="display:flex; gap:6px; margin-bottom:10px;"><span>- อนุมัติ จำนวน</span>${makeDotInline('', 'width:100px;')}<span>ชั่วโมง.</span></div>
      <div style="display:flex; margin-bottom:10px;">${makeDotFlex('')}</div><div style="display:flex; margin-bottom:28px;">${makeDotFlex('')}</div>
      <div style="text-align:center;">ลงชื่อ${makeDotInline('', 'width:190px; margin:0 6px;')}ผู้อนุมัติ<br>(${dirDisplay})<br>ผู้อำนวยการ ${escHtml(SCHOOL_NAME)}<br>อนุมัติผลเมื่อวันที่${makeDotInline('', 'width:65px;')}เดือน${makeDotInline('', 'width:110px;')}พ.ศ.${makeDotInline('', 'width:70px;')}</div>
    </div>
    ${photoPage}`;
}

function buildKPCH4StandaloneWithPhotos(it, forWord = false, itemIdx = 0) {
  const k4 = buildKPCH4Html(it, forWord, itemIdx);
  const imgs = (it.images || []).slice(0, 4);
  if (!imgs.length) return k4;
  const cells = imgs.map((u, pIdx) => `<img src="${forWord ? `cid:photo_${itemIdx}_${pIdx}` : escHtml(getDriveDirectImgUrl(u))}" alt="ภาพที่ ${pIdx + 1}">`).join('');
  return k4 + `<div class="memo-page"><div style="text-align:center; font-weight:bold; font-size:16.5pt; margin-bottom:8px;">ภาพถ่ายประกอบการดำเนินกิจกรรม (${escHtml(it.student_name)})</div><div style="text-align:center; font-size:14pt; margin-bottom:10px;">โครงการ: ${escHtml(it.activity_name)} | รหัสอ้างอิง: ${escHtml(it.id || it.req_id)}</div><div class="photo-grid">${cells}</div></div>`;
}

function buildKPCH4Html(itemsOrItem, cfgOrForWord, forWordOpt = false) {
  let items, cfg;
  if (Array.isArray(itemsOrItem)) {
    items = itemsOrItem; cfg = cfgOrForWord || {};
  } else {
    const it = itemsOrItem; items = [it];
    cfg = { projName: it.activity_name || '', sDate: formatThaiDateWithLabel(it.start_date || it.activity_date), eDate: formatThaiDateWithLabel(it.end_date || it.activity_end_date), loc: it.location || '', tName: it.teacher_name || '' };
  }
  const first = items[0] || {};
  const isGroup = items.length > 1;
  const termText = getItemTerm(first) || '-';
  const groupTable = isGroup ? `<div style="margin-top:6px; font-weight:bold;">รายชื่อผู้ปฏิบัติโครงการ (กรณีรายกลุ่ม)</div><table class="doc-table"><thead><tr><th style="width:40px;">ที่</th><th>ชื่อ - สกุล</th><th style="width:125px;">รหัสประจำตัว</th><th style="width:90px;">ระดับ</th><th style="width:125px;">ลายมือชื่อ</th></tr></thead><tbody>${items.map((x, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${escHtml(x.student_name)}</td><td style="text-align:center;">${escHtml(x.student_id)}</td><td style="text-align:center;">${escHtml(x.level || '')}</td><td></td></tr>`).join('')}</tbody></table>` : '';
  return `
    <div class="memo-page" style="color:#000000;">
      <div class="kpch-box-tag">กพช. 4</div>
      <div class="doc-title-center">แบบรายงานผลสำเร็จของโครงการกิจกรรมพัฒนาคุณภาพชีวิต<br>(สำหรับผู้เรียน)</div>
      <div style="margin-top:8px;"><b>1. ชื่อโครงการที่ปฏิบัติ</b> &nbsp; ${escHtml(cfg.projName)}</div>
      <div><b>2. ระยะเวลาที่ปฏิบัติโครงการ</b> ระหว่างวันที่ ${cfg.sDate} ถึงวันที่ ${cfg.eDate}<br>&nbsp;&nbsp;&nbsp;&nbsp;สถานที่ปฏิบัติกิจกรรม &nbsp; ${escHtml(cfg.loc)}</div>
      <div><b>3. ผู้ปฏิบัติโครงการ</b>
        <div class="doc-section-indent">
          3.1 กรณีรายบุคคล &nbsp; ชื่อ-สกุล ${isGroup ? '............................' : escHtml(first.student_name)} &nbsp; รหัสประจำตัว ${isGroup ? '....................' : escHtml(first.student_id)}<br>
          ระดับ ${isGroup ? '................' : escHtml(first.level || '')} &nbsp; กศน.ตำบล/กลุ่ม ${escHtml(first.group_name || '-')} &nbsp; ภาคเรียนที่ ${escHtml(termText)}<br>
          3.2 กรณีรายกลุ่ม ให้แนบรายชื่อ-สกุล พร้อมลายมือชื่อ รหัสประจำตัว
        </div>
      </div>
      ${groupTable}
      <div><b>4. ผลการปฏิบัติโครงการ ประกอบด้วย</b>
        <div class="doc-section-indent">
          <b>4.1 การคิด/การวางแผน</b><br>${escHtml(first.k4_plan || '-').replace(/\n/g, '<br>')}<br>
          <b>4.2 การดำเนินงาน/ขั้นตอนการดำเนินงาน</b><br>${escHtml(first.activity_detail || first.detail || '-').replace(/\n/g, '<br>')}<br>
          <b>4.3 การเรียนรู้และประสบการณ์ที่ได้รับ</b><br>${escHtml(first.k4_learning || '-').replace(/\n/g, '<br>')}<br>
          <b>4.4 ปัญหาที่พบและการแก้ไข</b><br>${escHtml(first.k4_problem || 'ไม่พบปัญหาในการทำงาน')}
        </div>
      </div>
      <div><b>5. การนำไปใช้ในการพัฒนาคุณภาพชีวิต</b><div class="doc-section-indent">${escHtml(first.k4_apply || '-').replace(/\n/g, '<br>')}</div></div>
      <div class="sig-center" style="margin-left:38%;"><div>ลงชื่อ..................................................ผู้ดำเนินงาน/ประธานโครงการ</div><div>(${escHtml(first.student_name)})</div></div>
      <div style="page-break-inside:avoid; margin-top:18px;">
        <div><b>ขอรับรองว่า ได้ให้คำแนะนำ และให้คำปรึกษาตลอดระยะเวลาการดำเนินโครงการจริง</b></div>
        <div class="sig-center" style="margin-left:35%; margin-top:16px;">
          ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>(${escHtml(cfg.tName)})<br><br>
          ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>(..................................................)<br><br>
          ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>(..................................................)
        </div>
      </div>
    </div>`;
}

// ==================== KPCH 4 Submissions Management ====================
function getFilteredSubs() {
  const kw = (document.getElementById('filterKeyword')?.value || '').trim().toLowerCase();
  const st = document.getElementById('filterStatus')?.value || 'ALL';
  const tc = document.getElementById('filterTeacher')?.value || 'ALL';
  const tm = document.getElementById('filterTerm')?.value || 'ALL';
  const lv = document.getElementById('filterLevel')?.value || 'ALL';
  return DASHBOARD_DATA.submissions.filter(s => {
    if (!matchSubStatus(s.status, st)) return false;
    if (tc !== 'ALL' && s.teacher_id !== tc) return false;
    if (tm !== 'ALL' && s.term_year !== tm) return false;
    if (lv !== 'ALL' && s.level !== lv) return false;
    if (kw) {
      const hay = `${s.id} ${s.student_id} ${s.student_name} ${s.activity_name} ${s.category} ${s.group_name}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

function renderSubmissionsTable() {
  const list = getFilteredSubs();
  const tbody = document.getElementById('subsTableBody');
  const mbox = document.getElementById('subsMobileList');
  const batchBar = document.getElementById('subBatchButtons');
  const role = CURRENT_USER ? CURRENT_USER.role : '';
  const isAdmin = role === 'ADMIN';
  if (batchBar) {
    let btns = '';
    if (role === 'TEACHER' || isAdmin) {
      btns += `<button type="button" class="btn btn-success btn-sm rounded-3" onclick="batchApproveSubsUI()"><i class="bi bi-check2-all me-1"></i>อนุมัติที่เลือก</button>
               <button type="button" class="btn btn-danger btn-sm rounded-3" onclick="batchRejectSubsUI()"><i class="bi bi-x-circle me-1"></i>ไม่อนุมัติที่เลือก</button>`;
    }
    if (role === 'REGISTRAR' || isAdmin) {
      btns += `<button type="button" class="btn btn-success btn-sm rounded-3" onclick="batchCompleteRegistrarUI()"><i class="bi bi-award me-1"></i>บันทึกทะเบียนที่เลือก</button>
               <button type="button" class="btn btn-outline-success btn-sm rounded-3" onclick="exportRegistrarCSV()"><i class="bi bi-file-earmark-spreadsheet me-1"></i>Export CSV</button>`;
    }
    btns += `<button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="printBatchKPCH4()"><i class="bi bi-eye me-1"></i>ตรวจ/แก้ไข/พิมพ์ กพช. 4</button>
             <button type="button" class="btn btn-primary btn-sm rounded-3" onclick="openDoc57ModalSelected()"><i class="bi bi-file-earmark-check me-1"></i>บันทึกข้อความ กพช. 4-6</button>`;
    batchBar.innerHTML = btns;
  }
  if (!list.length) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">ไม่พบรายการหลักฐาน กพช. 4 ตามเงื่อนไข</td></tr>';
    if (mbox) mbox.innerHTML = '<div class="cute-card p-4 text-center text-muted">ไม่พบรายการหลักฐาน กพช. 4</div>';
    updateSubSelectedCount();
    return;
  }
  if (tbody) {
    tbody.innerHTML = list.map(s => `
      <tr>
        <td><input type="checkbox" class="form-check-input chk-sub" value="${escHtml(s.id)}" onchange="updateSubSelectedCount()"></td>
        <td><div class="fw-bold">${escHtml(s.student_id)}</div><div>${escHtml(s.student_name)}</div><div class="text-muted" style="font-size:0.74rem;">${escHtml(s.id)}</div></td>
        <td><div class="fw-semibold">${escHtml(s.activity_name)}</div><div class="text-muted" style="font-size:0.75rem;">${escHtml(s.category)}</div></td>
        <td class="text-center fw-bold">${escHtml(s.hours)}</td>
        <td><div>${escHtml(s.teacher_name || '-')}</div><div class="text-muted" style="font-size:0.75rem;">ภาค ${escHtml(s.term_year || '-')}</div></td>
        <td>${statusBadgeSub(s.status)}</td>
        <td class="text-end text-nowrap">
          ${isAdmin ? `<button type="button" class="btn btn-warning btn-sm rounded-3 me-1" onclick="openAdminEditModal('sub', '${escHtml(s.id)}')" title="Admin แก้ไข"><i class="bi bi-pencil-square"></i> แก้ไข</button>` : ''}
          <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="openDetailModal('${escHtml(s.id)}')"><i class="bi bi-eye me-1"></i>ดู / จัดการ</button>
        </td>
      </tr>
    `).join('');
  }
  if (mbox) {
    mbox.innerHTML = list.map(s => `
      <div class="mobile-item-card">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
          <div class="form-check"><input type="checkbox" class="form-check-input chk-sub-m" value="${escHtml(s.id)}" onchange="syncMobileCheckSub('${escHtml(s.id)}', this.checked)"><span class="fw-bold small">${escHtml(s.student_id)}</span></div>
          ${statusBadgeSub(s.status)}
        </div>
        <div class="fw-semibold">${escHtml(s.student_name)}</div>
        <div class="small text-primary mb-1">${escHtml(s.activity_name)} (${escHtml(s.hours)} ชม.)</div>
        <div class="d-flex justify-content-between align-items-center gap-1 mt-2">
          <span class="text-muted" style="font-size:0.74rem;">${escHtml(s.term_year || '-')} • ${escHtml(s.teacher_name || '-')}</span>
          <div class="d-flex gap-1">
            ${isAdmin ? `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="openAdminEditModal('sub', '${escHtml(s.id)}')">แก้ไข</button>` : ''}
            <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="openDetailModal('${escHtml(s.id)}')">ดู / จัดการ</button>
          </div>
        </div>
      </div>
    `).join('');
  }
  updateSubSelectedCount();
}

function syncMobileCheckSub(id, checked) {
  document.querySelectorAll(`.chk-sub[value="${CSS.escape(id)}"]`).forEach(c => { c.checked = checked; });
  updateSubSelectedCount();
}

function toggleSelectAllSubs(checked) {
  document.querySelectorAll('.chk-sub, .chk-sub-m').forEach(c => { c.checked = checked; });
  updateSubSelectedCount();
}

function getSelectedSubIds() {
  const desktop = Array.from(document.querySelectorAll('.chk-sub:checked')).map(c => c.value);
  const mobile = Array.from(document.querySelectorAll('.chk-sub-m:checked')).map(c => c.value);
  return [...new Set([...desktop, ...mobile])];
}

function getSelectedSubItems() {
  const ids = getSelectedSubIds();
  return DASHBOARD_DATA.submissions.filter(s => ids.includes(s.id));
}

function updateSubSelectedCount() {
  const n = getSelectedSubIds().length;
  const badge = document.getElementById('subSelectedCount');
  if (badge) badge.textContent = `เลือก ${n} รายการ`;
}

function openDetailModal(id) {
  const it = DASHBOARD_DATA.submissions.find(s => s.id === id);
  if (!it) return;
  const role = CURRENT_USER ? CURRENT_USER.role : '';
  const isAdmin = role === 'ADMIN';
  const canApprove = role === 'TEACHER' || isAdmin;
  const canRegistrar = role === 'REGISTRAR' || isAdmin;
  const isWaiting = it.status === 'WAIT_TEACHER' || it.status === 'PENDING_TEACHER';
  const isWaitReg = it.status === 'APPROVED_FOR_REGISTRAR' || it.status === 'PENDING_REGISTRAR';
  const imgsHtml = (it.images || []).length
    ? (it.images || []).map(u => `<a href="${escHtml(getDriveDirectImgUrl(u))}" target="_blank" rel="noopener noreferrer"><img src="${escHtml(getDriveDirectImgUrl(u))}" class="thumb-preview" alt="photo"></a>`).join('')
    : '<span class="text-muted small">ไม่มีภาพถ่ายแนบ</span>';

  document.getElementById('detailSubBody').innerHTML = `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <span class="badge bg-light text-dark border fs-6">${escHtml(it.id)}</span>
      ${statusBadgeSub(it.status)}
    </div>
    <div class="row g-2 small mb-3">
      <div class="col-md-6"><strong>รหัสนักศึกษา:</strong> ${escHtml(it.student_id)}</div>
      <div class="col-md-6"><strong>ชื่อ-นามสกุล:</strong> ${escHtml(it.student_name)}</div>
      <div class="col-md-6"><strong>ระดับการศึกษา:</strong> ${escHtml(it.level)}</div>
      <div class="col-md-6"><strong>ภาคเรียน / สถานที่เรียน:</strong> ${escHtml(it.term_year || '-')} (${escHtml(it.group_name || '-')})</div>
      <div class="col-md-6"><strong>ครูที่ปรึกษา:</strong> ${escHtml(it.teacher_name || '-')}</div>
      <div class="col-md-6"><strong>ประเภท / ชั่วโมง:</strong> ${escHtml(it.category)} (${escHtml(it.hours)} ชม.)</div>
      <div class="col-12"><strong>ชื่อกิจกรรม:</strong> ${escHtml(it.activity_name)}</div>
      <div class="col-md-6"><strong>วันที่ปฏิบัติ:</strong> ${escHtml(formatDateRangeThai(it.start_date, it.end_date))}</div>
      <div class="col-md-6"><strong>สถานที่:</strong> ${escHtml(it.location)}</div>
    </div>
    <div class="mb-2"><div class="small fw-bold mb-1">1. การวางแผนและการเตรียมการ</div><div class="detail-text-box">${escHtml(it.k4_plan || '-')}</div></div>
    <div class="mb-2"><div class="small fw-bold mb-1">2. ขั้นตอนการดำเนินงาน / ผลที่เกิดขึ้นจริง</div><div class="detail-text-box">${escHtml(it.detail || '-')}</div></div>
    <div class="mb-2"><div class="small fw-bold mb-1">3. สิ่งที่ได้เรียนรู้</div><div class="detail-text-box">${escHtml(it.k4_learning || '-')}</div></div>
    <div class="row g-2 mb-2">
      <div class="col-md-6"><div class="small fw-bold mb-1">4. ปัญหาและแนวทางแก้ไข</div><div class="detail-text-box">${escHtml(it.k4_problem || '-')}</div></div>
      <div class="col-md-6"><div class="small fw-bold mb-1">5. การนำไปประยุกต์ใช้</div><div class="detail-text-box">${escHtml(it.k4_apply || '-')}</div></div>
    </div>
    <div class="mb-2"><div class="small fw-bold mb-1">ภาพถ่ายประกอบกิจกรรม</div><div class="d-flex flex-wrap gap-2">${imgsHtml}</div></div>
    ${it.teacher_comment ? `<div class="alert alert-light border small mt-2 mb-0"><strong>ความเห็นครู:</strong> ${escHtml(it.teacher_comment)}</div>` : ''}
  `;
  let footer = `
    <button type="button" class="btn btn-outline-primary btn-sm rounded-3" onclick="printSingleKPCH4('${escHtml(it.id)}')"><i class="bi bi-eye me-1"></i>ตรวจสอบ / พิมพ์ (กพช. 4)</button>
    <button type="button" class="btn btn-outline-info btn-sm rounded-3" onclick="openDoc57ModalSingle('${escHtml(it.id)}')"><i class="bi bi-file-earmark-check me-1"></i>บันทึก กพช. 4-6</button>
  `;
  if (isAdmin) {
    footer += `<button type="button" class="btn btn-warning btn-sm rounded-3" onclick="bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).hide(); openAdminEditModal('sub', '${escHtml(it.id)}')"><i class="bi bi-pencil-square me-1"></i>แก้ไขทั้งหมด (Admin)</button>`;
  } else if (role === 'TEACHER') {
    footer += `<button type="button" class="btn btn-outline-warning btn-sm rounded-3" onclick="staffPromptFixStudentId('sub', '${escHtml(it.id)}')"><i class="bi bi-pencil me-1"></i>แก้รหัส นศ.</button>`;
  }
  if (canApprove && isWaiting) {
    footer += `<button type="button" class="btn btn-success btn-sm rounded-3" onclick="processSubSingle('${escHtml(it.id)}', 'APPROVE')"><i class="bi bi-check-lg me-1"></i>อนุมัติ</button>
               <button type="button" class="btn btn-danger btn-sm rounded-3" onclick="processSubSingle('${escHtml(it.id)}', 'REJECT')"><i class="bi bi-x-lg me-1"></i>ไม่ผ่าน</button>`;
  }
  if (canRegistrar && isWaitReg) {
    footer += `<button type="button" class="btn btn-success btn-sm rounded-3" onclick="completeRegistrarSingle('${escHtml(it.id)}')"><i class="bi bi-award me-1"></i>บันทึกชั่วโมงลงทะเบียน</button>`;
  }
  if (isAdmin) {
    footer += `<button type="button" class="btn btn-outline-danger btn-sm rounded-3" onclick="softDeleteSubUI('${escHtml(it.id)}')"><i class="bi bi-trash3 me-1"></i>ย้ายลงถังขยะ</button>`;
  }
  document.getElementById('detailSubFooter').innerHTML = footer;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).show();
}

async function staffPromptFixStudentId(itemType, id) {
  const item = itemType === '12'
    ? DASHBOARD_DATA.requests12.find(x => x.id === id)
    : DASHBOARD_DATA.submissions.find(x => x.id === id);
  if (!item) return;
  const { value: newSid, isConfirmed } = await Swal.fire({
    title: 'แก้ไขรหัสนักศึกษา (เจ้าหน้าที่)',
    html: `<div class="small text-muted mb-2">ผู้ยื่น: <strong>${escHtml(item.student_name)}</strong> (${escHtml(item.id)})</div>`,
    input: 'text',
    inputValue: item.student_id || '',
    inputAttributes: { maxlength: 10, inputmode: 'numeric', placeholder: 'กรอกรหัสนักศึกษา 10 หลัก' },
    showCancelButton: true,
    confirmButtonText: 'บันทึกการเปลี่ยนรหัส',
    cancelButtonText: 'ยกเลิก',
    inputValidator: v => (!/^6\d{9}$/.test(String(v || '').trim()) ? 'กรุณากรอกรหัสนักศึกษา 10 หลัก (ขึ้นต้นด้วย 6)' : null)
  });
  if (!isConfirmed) return;
  const res = await callApi('staffUpdateStudentId', {
    token: CURRENT_TOKEN,
    payload: { item_type: itemType, id, new_student_id: String(newSid).trim() }
  }, true, 'กำลังอัปเดตรหัสนักศึกษา...');
  if (!res.success) return Swal.fire('แก้ไขไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById(itemType === '12' ? 'detail12Modal' : 'detailModal')).hide();
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', `อัปเดตรหัสนักศึกษาเป็น ${escHtml(newSid)} และซิงค์ข้อมูลที่เชื่อมโยงแล้ว`, 'success');
}

// ==================== Submissions Actions, Print & Doc 5-7 ====================
function printSingleKPCH4(id) {
  const it = DASHBOARD_DATA.submissions.find(s => s.id === id);
  if (!it) return;
  printHtmlDocument(buildKPCH4StandaloneWithPhotos(it, false, 0), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 4 (${it.student_name})`,
    filename: `KPCH4_${it.student_id}`
  });
}

function printBatchKPCH4() {
  const items = getSelectedSubItems();
  if (!items.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกรายการ กพช. 4 อย่างน้อย 1 รายการ', 'warning');
  printHtmlDocument(items.map((it, idx) => buildKPCH4StandaloneWithPhotos(it, false, idx)).join(''), {
    title: `ตรวจสอบและแก้ไขก่อนพิมพ์ กพช. 4 (${items.length} ชุด)`,
    filename: `KPCH4_Batch_${items.length}`
  });
}

async function processSubSingle(id, decision) {
  const { value: reason, isConfirmed } = await Swal.fire({
    title: decision === 'APPROVE' ? 'อนุมัติหลักฐาน กพช. 4' : 'ไม่ผ่าน / ส่งแก้ไข',
    input: 'text',
    inputLabel: decision === 'APPROVE' ? 'ความเห็นเพิ่มเติม (ถ้ามี)' : 'ระบุเหตุผล / สิ่งที่ต้องแก้ไข',
    showCancelButton: true,
    confirmButtonText: 'ยืนยัน',
    cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  if (decision === 'REJECT' && !String(reason || '').trim()) return Swal.fire('กรุณาระบุเหตุผล', 'กรุณาระบุเหตุผลในการตีกลับ/ส่งแก้ไข', 'warning');
  const res = await callApi('processApproval', { token: CURRENT_TOKEN, req_id: id, decision, reason: reason || '' }, true, 'กำลังบันทึกผลการตรวจ...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).hide();
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกผลการตรวจสอบเรียบร้อยแล้ว', 'success');
}

async function batchApproveSubsUI() {
  const ids = getSelectedSubIds();
  if (!ids.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกรายการที่ต้องการอนุมัติ', 'warning');
  const ok = await Swal.fire({ title: `อนุมัติหลักฐาน ${ids.length} รายการ?`, icon: 'question', showCancelButton: true, confirmButtonText: 'อนุมัติทั้งหมด', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('batchApproveSubmissions', { token: CURRENT_TOKEN, req_ids: ids }, true, 'กำลังอนุมัติ...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', `อนุมัติเรียบร้อย ${res.count || res.updated || ids.length} รายการ`, 'success');
}

async function batchRejectSubsUI() {
  const ids = getSelectedSubIds();
  if (!ids.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกรายการที่ต้องการส่งกลับแก้ไข', 'warning');
  const { value: reason, isConfirmed } = await Swal.fire({
    title: `ไม่ผ่าน ${ids.length} รายการ`,
    input: 'text',
    inputLabel: 'ระบุเหตุผล',
    showCancelButton: true,
    confirmButtonText: 'ยืนยัน',
    cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  if (!String(reason || '').trim()) return Swal.fire('กรุณาระบุเหตุผล', '', 'warning');
  const res = await callApi('batchRejectSubmissions', { token: CURRENT_TOKEN, req_ids: ids, reason: reason.trim() }, true, 'กำลังบันทึก...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกผลเรียบร้อยแล้ว', 'success');
}

async function completeRegistrarSingle(id) {
  const ok = await Swal.fire({ title: 'ยืนยันบันทึกชั่วโมงลงทะเบียน?', icon: 'question', showCancelButton: true, confirmButtonText: 'บันทึกทะเบียน', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('markRegistrarCompleted', { token: CURRENT_TOKEN, req_ids: [id] }, true, 'กำลังบันทึกทะเบียน...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).hide();
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกชั่วโมง กพช. ลงทะเบียนเรียบร้อยแล้ว', 'success');
}

async function batchCompleteRegistrarUI() {
  const ids = getSelectedSubIds();
  if (!ids.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกรายการที่ต้องการบันทึกทะเบียน', 'warning');
  const ok = await Swal.fire({ title: `บันทึกทะเบียน ${ids.length} รายการ?`, icon: 'question', showCancelButton: true, confirmButtonText: 'บันทึกทั้งหมด', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('markRegistrarCompleted', { token: CURRENT_TOKEN, req_ids: ids }, true, 'กำลังบันทึกทะเบียน...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', `บันทึกทะเบียนเรียบร้อย ${res.count || res.updated || ids.length} รายการ`, 'success');
}

function exportRegistrarCSV() {
  const items = getSelectedSubItems();
  const list = items.length ? items : getFilteredSubs();
  if (!list.length) return Swal.fire('ไม่มีข้อมูล', 'ไม่พบรายการสำหรับส่งออก CSV', 'info');
  const headers = ['ID', 'StudentID', 'StudentName', 'Level', 'Term', 'Category', 'ActivityName', 'Hours', 'Teacher', 'Status'];
  const rows = list.map(s => [
    s.id, s.student_id, s.student_name, s.level, s.term_year, s.category, s.activity_name, s.hours, s.teacher_name, s.status
  ].map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(','));
  const csv = '\ufeff' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `KPCH_Export_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ==================== Doc 5-7 (Memo KPCH 4-6) ====================
function openDoc57ModalSelected() {
  const items = getSelectedSubItems();
  if (!items.length) return Swal.fire('กรุณาเลือกรายการ', 'ติ๊กเลือกรายการ กพช. 4 อย่างน้อย 1 รายการ', 'warning');
  openDoc57ModalWithItems(items);
}

function openDoc57ModalSingle(id) {
  const it = DASHBOARD_DATA.submissions.find(s => s.id === id);
  if (!it) return;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).hide();
  openDoc57ModalWithItems([it]);
}

function openDoc57ModalWithItems(items) {
  DOC57_ITEMS = items || [];
  if (!DOC57_ITEMS.length) return;
  const first = DOC57_ITEMS[0];
  const gdocBar = document.getElementById('d57_gdoc_bar');
  const hasTpl = Boolean(DOC_TEMPLATES_READY.has_memo46 || DOC_TEMPLATES_READY.memo46 || (DASHBOARD_DATA.doc_templates_admin && DASHBOARD_DATA.doc_templates_admin.memo46_url));
  if (gdocBar) gdocBar.style.display = hasTpl ? 'block' : 'none';
  document.getElementById('d57_count').innerText = DOC57_ITEMS.length;
  document.getElementById('d57_doc_no').value = SYSTEM_CONFIG.doc_no_prefix || 'ศธ 07058.02/';
  document.getElementById('d57_doc_date').value = formatThaiDate(new Date().toISOString().slice(0, 10));
  document.getElementById('d57_project_name').value = first.activity_name || '';
  document.getElementById('d57_location').value = first.location || `${SCHOOL_NAME} จังหวัดปทุมธานี`;
  document.getElementById('d57_pass_count').value = DOC57_ITEMS.length;
  document.getElementById('d57_fail_count').value = 0;
  document.getElementById('d57_hours').value = first.hours || SYSTEM_CONFIG.default_hours || 25;
  document.getElementById('d57_teacher_name').value = first.teacher_name || (CURRENT_USER?.full_name || '');
  document.getElementById('d57_teacher_pos').value = SYSTEM_CONFIG.default_advisor_pos || 'ครูประจำกลุ่ม / บรรณารักษ์';
  document.getElementById('d57_registrar').value = REGISTRAR_NAME || '';
  document.getElementById('d57_director').value = DIRECTOR_NAME;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('doc57Modal')).show();
}

function buildDoc57Html(items, uniqueImgs, forWord = false) {
  const first = items[0];
  const docNo = document.getElementById('d57_doc_no').value.trim();
  const docDate = document.getElementById('d57_doc_date').value.trim();
  const projName = document.getElementById('d57_project_name').value.trim();
  const loc = document.getElementById('d57_location').value.trim();
  const passCount = document.getElementById('d57_pass_count').value;
  const failCount = document.getElementById('d57_fail_count').value;
  const hours = document.getElementById('d57_hours').value;
  const tName = document.getElementById('d57_teacher_name').value.trim();
  const tPos = document.getElementById('d57_teacher_pos').value.trim();
  const filler = document.getElementById('d57_filler').value.trim();
  const checker = document.getElementById('d57_checker').value.trim();
  const regName = document.getElementById('d57_registrar').value.trim();
  const director = document.getElementById('d57_director').value.trim();
  const sDate = formatThaiDateWithLabel(first.start_date || first.activity_date);
  const eDate = formatThaiDateWithLabel(first.end_date || first.activity_end_date);
  const garudaSrc = forWord ? 'cid:garuda_img' : GARUDA_URL;

  const memoHtml = `
    <div class="memo-page" style="color:#000000;">
      <div class="memo-header"><img src="${garudaSrc}" class="memo-garuda" onerror="this.style.display='none'"><div class="memo-title">บันทึกข้อความ</div></div>
      <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; ${escHtml(SCHOOL_NAME)} &nbsp;&nbsp;&nbsp; <b>โทร.</b> ${escHtml(SYSTEM_CONFIG.school_phone || '02 524 0645')}</div>
      <div class="memo-field" style="display:flex; justify-content:space-between;"><span><b>ที่</b> &nbsp; ${escHtml(docNo)}</span><span><b>วันที่</b> &nbsp; ${escHtml(docDate)} &nbsp;&nbsp;&nbsp;&nbsp;</span></div>
      <div class="memo-field"><b>เรื่อง</b> &nbsp; รายงานผลสำเร็จโครงการกิจกรรมพัฒนาคุณภาพชีวิตและขออนุมัติชั่วโมงกิจกรรม</div>
      <div class="memo-divider"></div>
      <div class="memo-field" style="margin-bottom:8px;"><b>เรียน</b> &nbsp; ผู้อำนวยการ${escHtml(SCHOOL_NAME)}</div>
      <div class="memo-indent">ตามที่นักศึกษา ${escHtml(SCHOOL_NAME)} ระดับประถมศึกษา มัธยมศึกษาตอนต้น และมัธยมศึกษาตอนปลาย จำนวน ${items.length} คน ได้เสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต โครงการ/กิจกรรม ${escHtml(projName)} ระหว่างวันที่ ${sDate} ถึงวันที่ ${eDate} สถานที่ปฏิบัติกิจกรรม ${escHtml(loc)} โดยได้รับอนุมัติชั่วโมงกิจกรรม จำนวน ${escHtml(hours)} ชั่วโมง นั้น</div>
      <div class="memo-indent">ในการนี้ การปฏิบัติกิจกรรมตามโครงการได้เสร็จสิ้นเรียบร้อยแล้ว มีนักศึกษาเข้าร่วมโครงการและปฏิบัติกิจกรรมดังกล่าวโดยผ่านกิจกรรมจำนวน ${escHtml(passCount)} คน และไม่ผ่านกิจกรรมจำนวน ${escHtml(failCount)} คน และข้าพเจ้าได้ตรวจสอบเอกสารแล้ว มีความครบถ้วนถูกต้อง ทั้งนี้ได้แนบภาพถ่ายและใบลงชื่อมาด้วยแล้ว</div>
      <div class="memo-indent">จึงเรียนมาเพื่อโปรดทราบ และอนุมัติชั่วโมงกิจกรรม</div>
      <div class="sig-center" style="margin-left:38%;">ลงชื่อ..................................................<br>(${escHtml(tName)})<br>ตำแหน่ง ${escHtml(tPos)}</div>
      <div style="margin-left:35%; margin-top:14px; line-height:1.4;">&#9744; ทราบ<br>&#9744; อนุมัติ<br>&#9744; มอบงานทะเบียนบันทึกผลลงในระบบกิจกรรมพัฒนาคุณภาพชีวิต (กพช.)</div>
      <div class="sig-center" style="margin-left:38%; margin-top:24px;">(${escHtml(director)})<br>ผู้อำนวยการ${escHtml(SCHOOL_NAME)}</div>
      <div style="margin-top:20px;"><b>สำหรับงานทะเบียน</b><br>&nbsp;&nbsp;&nbsp;&nbsp;บันทึกผลลงในระบบเมื่อวันที่........เดือน............พ.ศ. ............<br><br><div style="margin-left:18%;">(..................................................)<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;เจ้าหน้าที่งานทะเบียน</div></div>
    </div>`;

  const k4Html = buildKPCH4Html(items, { projName, sDate, eDate, loc, tName }, forWord);
  const k5Html = buildKPCH5Html(first, false, uniqueImgs, director, forWord);
  const k6Html = items.map((s, idx) => `
    <div class="${idx === items.length - 1 ? '' : 'memo-page'}" style="color:#000000;">
      <div class="kpch-box-tag">กพช. 6</div>
      <div class="doc-title-center">ใบแจ้งผลกิจกรรมพัฒนาคุณภาพชีวิต<br>(สำหรับสถานศึกษา)</div>
      <div style="margin-top:14px; line-height:1.6;">
        ชื่อสถานศึกษา &nbsp; <b>${escHtml(SCHOOL_NAME)}</b><br>
        รหัสประจำตัวนักศึกษา &nbsp; <b>${escHtml(s.student_id)}</b> &nbsp;&nbsp; ชื่อ-สกุล &nbsp; <b>${escHtml(s.student_name)}</b><br>
        ระดับการศึกษา &nbsp; <b>${escHtml(s.level || '')}</b> &nbsp;&nbsp; ศูนย์การเรียนรู้ระดับตำบล &nbsp; <b>${escHtml(s.group_name || '-')}</b><br>
        ครูผู้รับผิดชอบ &nbsp; <b>${escHtml(tName)}</b>
      </div>
      <table class="doc-table" style="margin-top:12px;">
        <thead><tr><th>โครงการ/กิจกรรม</th><th style="width:90px;">ผ่าน</th><th style="width:120px;">จำนวนชั่วโมง</th></tr></thead>
        <tbody>
          <tr><td>1. ${escHtml(s.activity_name || projName)}</td><td style="text-align:center;">&#10004;</td><td style="text-align:center;">${escHtml(s.hours || hours)}</td></tr>
          <tr><td>2. ............................................................................</td><td></td><td></td></tr>
          <tr><td>3. ............................................................................</td><td></td><td></td></tr>
          <tr><td>4. ............................................................................</td><td></td><td></td></tr>
          <tr><td>5. ............................................................................</td><td></td><td></td></tr>
          <tr><td>6. ............................................................................</td><td></td><td></td></tr>
          <tr><td style="text-align:center; font-weight:bold;">รวม</td><td></td><td style="text-align:center; font-weight:bold;">${escHtml(s.hours || hours)}</td></tr>
        </tbody>
      </table>
      <div style="margin-top:16px;">อนุมัติการผ่านกิจกรรม เมื่อวันที่............เดือน..................พ.ศ. ............</div>
      <div class="sig-row-2" style="margin-top:28px;">
        <div class="sig-col">ลงชื่อ..........................................ผู้กรอก<br>(${escHtml(filler || '..........................................')})<br>ตำแหน่ง..........................................</div>
        <div class="sig-col">ลงชื่อ..........................................ผู้ทาน<br>(${escHtml(checker || '..........................................')})<br>ตำแหน่ง..........................................</div>
      </div>
      <div class="sig-center" style="margin-top:26px;">ลงชื่อ..........................................นายทะเบียน<br>(${escHtml(regName || '..........................................')})</div>
    </div>
  `).join('');

  return memoHtml + k4Html + k5Html + k6Html;
}

async function executeOutputDoc57(mode) {
  const targetIds = DOC57_ITEMS.map(x => x.req_id || x.id).filter(Boolean);
  if (!targetIds.length) return;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('doc57Modal')).hide();
  const res = await callApi('getSubmissionsBatchForPrint', { token: CURRENT_TOKEN, req_ids: targetIds }, true, `กำลังจัดชุด กพช. 4-6 (${targetIds.length} รายการ)...`);
  if (!res.success) return Swal.fire('ผิดพลาด', res.message || 'ไม่สามารถดึงข้อมูลสำหรับพิมพ์ได้', 'error');
  const batchData = Array.isArray(res.data) ? res.data : [];
  if (!batchData.length) return Swal.fire('ไม่พบข้อมูล', 'ไม่สามารถดึงข้อมูลสำหรับพิมพ์ได้', 'warning');
  const items = batchData.map(b => normSub(b.item));
  const uniqueImgs = Array.from(new Set(batchData.flatMap(b => b.imagesBase64 || [])));
  const html = buildDoc57Html(items, uniqueImgs, mode === 'word');
  if (mode === 'word') {
    markPrintedClient('46', targetIds);
    const imgs = [{ cid: 'garuda_img', url: GARUDA_URL }];
    uniqueImgs.forEach((b, pIdx) => imgs.push({ cid: `photo_k5_${pIdx}`, url: b }));
    await downloadWordMhtml('Memo_KPCH4_6', html, imgs);
  } else {
    printHtmlDocument(html, {
      title: 'ตรวจสอบและแก้ไขก่อนพิมพ์ บันทึกข้อความ + กพช. 4-6',
      filename: 'Memo_KPCH4_6',
      onPrint: () => markPrintedClient('46', targetIds)
    });
  }
}

// ==================== Admin Panels & CRUD ====================
function switchAdminTab(tab) {
  ACTIVE_ADMIN_TAB = tab;
  document.querySelectorAll('[data-admin-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tab);
  });
  const viewMap = {
    subs: 'dashSubsView',
    req12: 'dashReq12View',
    locations: 'adminLocationsView',
    categories: 'adminCategoriesView',
    users: 'adminUsersView',
    settings: 'adminSettingsView',
    ann: 'adminAnnView',
    maint: 'adminMaintView',
    logs: 'adminLogsView',
    trash: 'adminTrashView'
  };
  showOnlyDashView(viewMap[tab] || 'dashSubsView');
  const titles = {
    subs: ['ผู้ดูแลระบบ : หลักฐาน กพช. 4', 'จัดการและแก้ไขหลักฐานผลการทำกิจกรรมทั้งหมด'],
    req12: ['ผู้ดูแลระบบ : คำขอ กพช. 1-2', 'จัดการและแก้ไขคำขอทำกิจกรรมล่วงหน้าทั้งหมด'],
    locations: ['จัดการสถานที่เรียน / ศกร.ตำบล', 'เพิ่ม แก้ไข หรือเปิด-ปิดตัวเลือกสถานที่เรียนสำหรับทุกเครื่อง'],
    categories: ['จัดการประเภทกิจกรรม กพช.', 'เพิ่ม แก้ไข โครงการเริ่มต้น และชั่วโมงกิจกรรม'],
    users: ['จัดการผู้ใช้งาน & ดูรหัสผ่าน', 'เพิ่ม/แก้ไขบัญชีครูที่ปรึกษา งานทะเบียน และผู้ดูแลระบบ พร้อมดูรหัสผ่าน'],
    settings: ['ตั้งค่าระบบ & ค่าเริ่มต้นเอกสาร', 'แก้ไขข้อความและค่ามาตรฐานทั้งหมดของระบบให้ตรงกันทุกเครื่อง'],
    ann: ['ประกาศ & ตั้งค่าฟอร์ม Google Docs', 'จัดการประกาศหน้าเว็บและเชื่อมต่อแม่แบบ Google Docs'],
    maint: ['เปิด-ปิดโหมดปรับปรุงระบบ', 'ควบคุมการเข้าถึงระบบแบบเรียลไทม์'],
    logs: ['ประวัติการใช้งานระบบ (Logs)', 'ตรวจสอบกิจกรรมและรายการแก้ไขล่าสุด'],
    trash: ['ถังขยะและกู้คืนข้อมูล', 'กู้คืนรายการที่ลบหรือลบถาวร']
  };
  const info = titles[tab] || titles.subs;
  document.getElementById('desktopPageTitle').textContent = info[0];
  document.getElementById('desktopPageSubtitle').textContent = info[1];
  renderAdminPanels();
}

function toggleUserPassView(uid) {
  const el = document.getElementById('upass_' + uid);
  if (!el) return;
  const shown = el.dataset.shown === '1';
  el.textContent = shown ? '••••••••' : (el.dataset.plain || '');
  el.dataset.shown = shown ? '0' : '1';
}

function copyUserPass(pwd) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pwd);
  Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'คัดลอกรหัสผ่านแล้ว', showConfirmButton: false, timer: 1300 });
}

function renderAdminPanels() {
  const locBody = document.getElementById('locationsTableBody');
  if (locBody) {
    locBody.innerHTML = (DASHBOARD_DATA.locations || []).map(l => {
      const active = l.status ? l.status === 'ACTIVE' : l.is_active !== false;
      return `<tr>
        <td class="fw-semibold">${escHtml(l.loc_name)}</td>
        <td class="text-muted">${escHtml(l.location_address || '-')}</td>
        <td>${active ? '<span class="badge bg-success">เปิดใช้</span>' : '<span class="badge bg-secondary">ปิด</span>'}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="openLocationModal('${escHtml(l.loc_id)}')">แก้ไข</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" onclick="toggleLocationUI('${escHtml(l.loc_id)}', ${!active})">สลับสถานะ</button>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteLocationUI('${escHtml(l.loc_id)}')">ลบ</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="4" class="text-center text-muted py-3">ยังไม่มีข้อมูลสถานที่เรียน</td></tr>';
  }

  const catBody = document.getElementById('catTableBody');
  if (catBody) {
    catBody.innerHTML = (DASHBOARD_DATA.categories || []).map(c => {
      const cid = c.cat_id || c.id || '';
      const cname = c.cat_name || c.name || '';
      const active = c.status ? c.status === 'ACTIVE' : c.is_active !== false;
      return `<tr>
        <td class="fw-semibold">${escHtml(cname)}</td>
        <td>${escHtml(c.default_project || '-')}</td>
        <td class="text-center">${escHtml(c.default_hours || 25)}</td>
        <td>${active ? '<span class="badge bg-success">เปิดใช้</span>' : '<span class="badge bg-secondary">ปิด</span>'}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="openCategoryModal('${escHtml(cid)}')">แก้ไข</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" onclick="toggleCategoryUI('${escHtml(cid)}', ${!active})">สลับสถานะ</button>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteCategoryUI('${escHtml(cid)}')">ลบ</button>
        </td>
      </tr>`;
    }).join('');
  }

  const uBody = document.getElementById('usersTableBody');
  if (uBody) {
    uBody.innerHTML = (DASHBOARD_DATA.users || []).map(u => {
      const active = u.status ? u.status === 'ACTIVE' : u.is_active !== false;
      const hasPlain = !!(u.password_plain);
      const passCell = hasPlain
        ? `<div class="d-flex align-items-center gap-1">
             <code id="upass_${escHtml(u.user_id)}" data-plain="${escHtml(u.password_plain)}" data-shown="0" class="text-dark">••••••••</code>
             <button type="button" class="btn btn-light btn-sm py-0 px-1 border" onclick="toggleUserPassView('${escHtml(u.user_id)}')" title="ดู/ซ่อนรหัสผ่าน"><i class="bi bi-eye"></i></button>
             <button type="button" class="btn btn-light btn-sm py-0 px-1 border" onclick="copyUserPass('${escHtml(u.password_plain)}')" title="คัดลอกรหัสผ่าน"><i class="bi bi-clipboard"></i></button>
           </div>`
        : '<span class="text-muted" style="font-size:0.75rem;">รหัสเก่า (กดแก้ไขเพื่อตั้งใหม่)</span>';
      return `<tr>
        <td class="fw-semibold">${escHtml(u.username)}</td>
        <td>${passCell}</td>
        <td>${escHtml(u.full_name)}</td>
        <td><span class="badge bg-indigo-soft">${escHtml(u.role)}</span></td>
        <td>${escHtml(u.group_name || '-')}</td>
        <td>${active ? '<span class="badge bg-success">ใช้งาน</span>' : '<span class="badge bg-secondary">ปิด</span>'}</td>
        <td class="text-end"><button type="button" class="btn btn-outline-primary btn-sm" onclick="openUserModal('${escHtml(u.user_id)}')">แก้ไข</button></td>
      </tr>`;
    }).join('');
  }

  const cfg = DASHBOARD_DATA.system_config || SYSTEM_CONFIG;
  const setValIfNotFocused = (id, val) => {
    const el = document.getElementById(id);
    if (el && !el.matches(':focus')) el.value = val == null ? '' : val;
  };
  setValIfNotFocused('cfg_site_title', cfg.site_title);
  setValIfNotFocused('cfg_site_subtitle', cfg.site_subtitle);
  setValIfNotFocused('cfg_school_phone', cfg.school_phone);
  setValIfNotFocused('cfg_school_name', cfg.school_name);
  setValIfNotFocused('cfg_doc_no_prefix', cfg.doc_no_prefix);
  setValIfNotFocused('cfg_default_term', cfg.default_term);
  setValIfNotFocused('cfg_default_hours', cfg.default_hours);
  setValIfNotFocused('cfg_terms_list', (cfg.terms_list || []).join(', '));
  setValIfNotFocused('cfg_levels_list', (cfg.levels_list || []).join(', '));
  setValIfNotFocused('cfg_roles_list', (cfg.roles_list || []).join(', '));
  setValIfNotFocused('cfg_director_name', cfg.director_name);
  setValIfNotFocused('cfg_registrar_name', cfg.registrar_name);
  setValIfNotFocused('cfg_default_advisor_pos', cfg.default_advisor_pos);
  setValIfNotFocused('cfg_comm_1_name', cfg.comm_1_name);
  setValIfNotFocused('cfg_comm_2_name', cfg.comm_2_name);
  setValIfNotFocused('cfg_comm_3_name', cfg.comm_3_name);
  setValIfNotFocused('cfg_default_material', cfg.default_material);
  setValIfNotFocused('cfg_default_labor', cfg.default_labor);
  setValIfNotFocused('cfg_default_teacher_opinion', cfg.default_teacher_opinion);
  const qWrap = document.getElementById('cfg_eval_questions_wrap');
  if (qWrap && !qWrap.querySelector(':focus')) {
    const qs = cfg.eval_questions || EVAL_QUESTIONS_12;
    qWrap.innerHTML = qs.map((q, i) => `
      <div class="col-md-6">
        <div class="input-group input-group-sm">
          <span class="input-group-text fw-bold">${i + 1}</span>
          <input type="text" id="cfg_eval_q_${i}" class="form-control" value="${escHtml(q)}">
        </div>
      </div>
    `).join('');
  }

  const annInput = document.getElementById('annEditInput');
  if (annInput && !annInput.matches(':focus')) {
    annInput.value = extractAnnouncementText(DASHBOARD_DATA.announcement) || document.getElementById('annDashText')?.textContent || '';
  }
  const tpl = DASHBOARD_DATA.doc_templates_admin;
  if (tpl) {
    setValIfNotFocused('tpl_memo56_url', tpl.memo56_url || '');
    setValIfNotFocused('tpl_memo46_url', tpl.memo46_url || '');
    const s56 = document.getElementById('tpl_memo56_status');
    const s46 = document.getElementById('tpl_memo46_status');
    if (s56) s56.innerHTML = tpl.memo56_id ? `<span class="text-success">เชื่อมต่อแล้ว: ${escHtml(tpl.memo56_name || tpl.memo56_id)}</span>` : '<span class="text-muted">ยังไม่ได้เชื่อมต่อ</span>';
    if (s46) s46.innerHTML = tpl.memo46_id ? `<span class="text-success">เชื่อมต่อแล้ว: ${escHtml(tpl.memo46_name || tpl.memo46_id)}</span>` : '<span class="text-muted">ยังไม่ได้เชื่อมต่อ</span>';
  }

  const m = DASHBOARD_DATA.maintenance;
  if (m) {
    document.getElementById('maint_enabled').checked = !!m.enabled;
    setValIfNotFocused('maint_title', m.title || '');
    setValIfNotFocused('maint_message', m.message || '');
    setValIfNotFocused('maint_eta', m.eta || '');
    document.getElementById('maint_last_updated').textContent = m.updated_at ? `${m.updated_at} (${m.updated_by || '-'})` : '-';
  }

  const lBody = document.getElementById('logsTableBody');
  if (lBody) {
    lBody.innerHTML = (DASHBOARD_DATA.logs || []).slice(0, 120).map(l => `
      <tr>
        <td class="text-nowrap">${escHtml(l.timestamp || l.created_at || '-')}</td>
        <td>${escHtml(l.actor || l.actor_name || '-')}</td>
        <td><span class="badge bg-light text-dark border">${escHtml(l.action || '-')}</span></td>
        <td>${escHtml(l.detail || l.remark || '-')}</td>
      </tr>
    `).join('');
  }

  const t12 = document.getElementById('trash12TableBody');
  if (t12) {
    t12.innerHTML = (DASHBOARD_DATA.trash12 || []).map(x => `
      <tr>
        <td>${escHtml(x.id)}</td><td>${escHtml(x.student_id)} ${escHtml(x.student_name)}</td><td>${escHtml(x.activity_name)}</td><td>${escHtml(x.deleted_by || '-')}</td>
        <td class="text-end text-nowrap"><button type="button" class="btn btn-outline-success btn-sm" onclick="restoreTrashUI('12', '${escHtml(x.id)}')">กู้คืน</button> <button type="button" class="btn btn-outline-danger btn-sm" onclick="permDeleteTrashUI('12', '${escHtml(x.id)}')">ลบถาวร</button></td>
      </tr>
    `).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">ถังขยะว่างเปล่า</td></tr>';
  }
  const tSub = document.getElementById('trashSubsTableBody');
  if (tSub) {
    tSub.innerHTML = (DASHBOARD_DATA.trashSubs || []).map(x => `
      <tr>
        <td>${escHtml(x.id)}</td><td>${escHtml(x.student_id)} ${escHtml(x.student_name)}</td><td>${escHtml(x.activity_name)}</td><td>${escHtml(x.deleted_by || '-')}</td>
        <td class="text-end text-nowrap"><button type="button" class="btn btn-outline-success btn-sm" onclick="restoreTrashUI('SUB', '${escHtml(x.id)}')">กู้คืน</button> <button type="button" class="btn btn-outline-danger btn-sm" onclick="permDeleteTrashUI('SUB', '${escHtml(x.id)}')">ลบถาวร</button></td>
      </tr>
    `).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">ถังขยะว่างเปล่า</td></tr>';
  }
}

// Locations CRUD
function openLocationModal(locId = '') {
  const loc = (DASHBOARD_DATA.locations || []).find(l => l.loc_id === locId);
  document.getElementById('locationModalTitle').textContent = loc ? 'แก้ไขสถานที่เรียน' : 'เพิ่มสถานที่เรียนใหม่';
  document.getElementById('loc_id').value = loc ? loc.loc_id : '';
  document.getElementById('loc_name').value = loc ? loc.loc_name : '';
  document.getElementById('loc_address').value = loc ? (loc.location_address || '') : '';
  document.getElementById('loc_active').checked = loc ? (loc.status ? loc.status === 'ACTIVE' : loc.is_active !== false) : true;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('locationModal')).show();
}

async function handleSaveLocation(e) {
  e.preventDefault();
  const location_data = {
    loc_id: document.getElementById('loc_id').value,
    loc_name: document.getElementById('loc_name').value.trim(),
    location_address: document.getElementById('loc_address').value.trim(),
    status: document.getElementById('loc_active').checked ? 'ACTIVE' : 'INACTIVE'
  };
  const res = await callApi('saveLocationAdmin', { token: CURRENT_TOKEN, location_data }, true, 'กำลังบันทึกสถานที่เรียน...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('locationModal')).hide();
  await loadDashboardData(true);
  await loadPublicData();
  Swal.fire('สำเร็จ', 'บันทึกสถานที่เรียนและซิงค์ทุกเครื่องแล้ว', 'success');
}

async function toggleLocationUI(id, active) {
  const loc = (DASHBOARD_DATA.locations || []).find(l => l.loc_id === id);
  if (!loc) return;
  const res = await callApi('saveLocationAdmin', {
    token: CURRENT_TOKEN,
    location_data: { loc_id: id, loc_name: loc.loc_name, location_address: loc.location_address || '', status: active ? 'ACTIVE' : 'INACTIVE' }
  }, true);
  if (res.success) { await loadDashboardData(true); await loadPublicData(); }
}

async function deleteLocationUI(id) {
  const ok = await Swal.fire({ title: 'ยืนยันลบสถานที่เรียน?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ลบ', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('deleteLocationAdmin', { token: CURRENT_TOKEN, loc_id: id }, true);
  if (res.success) { await loadDashboardData(true); await loadPublicData(); }
}

// Categories CRUD
function openCategoryModal(catId = '') {
  const c = (DASHBOARD_DATA.categories || []).find(x => (x.cat_id || x.id) === catId);
  document.getElementById('categoryModalTitle').textContent = c ? 'แก้ไขประเภทกิจกรรม' : 'เพิ่มประเภทกิจกรรมใหม่';
  document.getElementById('cat_id').value = c ? (c.cat_id || c.id) : '';
  document.getElementById('cat_name').value = c ? (c.cat_name || c.name || '') : '';
  document.getElementById('cat_default_project').value = c ? (c.default_project || '') : '';
  document.getElementById('cat_default_hours').value = c ? (c.default_hours || 25) : 25;
  document.getElementById('cat_default_rationale').value = c ? (c.default_rationale || '') : '';
  document.getElementById('cat_active').checked = c ? (c.status ? c.status === 'ACTIVE' : c.is_active !== false) : true;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('categoryModal')).show();
}

async function handleSaveCategory(e) {
  e.preventDefault();
  const category_data = {
    cat_id: document.getElementById('cat_id').value,
    cat_name: document.getElementById('cat_name').value.trim(),
    default_project: document.getElementById('cat_default_project').value.trim(),
    default_hours: Number(document.getElementById('cat_default_hours').value || 25),
    default_rationale: document.getElementById('cat_default_rationale').value.trim(),
    status: document.getElementById('cat_active').checked ? 'ACTIVE' : 'INACTIVE'
  };
  const res = await callApi('saveCategoryAdmin', { token: CURRENT_TOKEN, category_data }, true, 'กำลังบันทึกประเภทกิจกรรม...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('categoryModal')).hide();
  await loadDashboardData(true);
  await loadPublicData();
  Swal.fire('สำเร็จ', 'บันทึกประเภทกิจกรรมแล้ว', 'success');
}

async function toggleCategoryUI(id, active) {
  const cat = (DASHBOARD_DATA.categories || []).find(c => (c.cat_id || c.id) === id);
  if (!cat) return;
  const res = await callApi('saveCategoryAdmin', {
    token: CURRENT_TOKEN,
    category_data: {
      cat_id: id, cat_name: cat.cat_name || cat.name,
      default_project: cat.default_project || '', default_hours: cat.default_hours || 25,
      default_rationale: cat.default_rationale || '', status: active ? 'ACTIVE' : 'INACTIVE'
    }
  }, true);
  if (res.success) { await loadDashboardData(true); await loadPublicData(); }
}

async function deleteCategoryUI(id) {
  const ok = await Swal.fire({ title: 'ยืนยันลบประเภทกิจกรรม?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ลบ', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('deleteCategoryAdmin', { token: CURRENT_TOKEN, cat_id: id }, true);
  if (res.success) { await loadDashboardData(true); await loadPublicData(); }
}

// Users CRUD
function openUserModal(userId = '') {
  const u = (DASHBOARD_DATA.users || []).find(x => x.user_id === userId);
  document.getElementById('userModalTitle').textContent = u ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่';
  document.getElementById('u_id').value = u ? u.user_id : '';
  document.getElementById('u_username').value = u ? u.username : '';
  document.getElementById('u_password').value = '';
  const hintEl = document.getElementById('u_current_pass_hint');
  if (hintEl) {
    hintEl.textContent = (u && u.password_plain) ? 'รหัสผ่านปัจจุบัน: ' + u.password_plain : (u ? 'ยังไม่พบรหัสเดิม (ตั้งรหัสใหม่ด้านบนได้ทันที)' : '');
  }
  document.getElementById('u_fullname').value = u ? u.full_name : '';
  document.getElementById('u_role').value = u ? u.role : 'TEACHER';
  setStudyGroupValue('u', u ? (u.group_name || '') : '');
  document.getElementById('u_active').checked = u ? (u.status ? u.status === 'ACTIVE' : u.is_active !== false) : true;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).show();
}

async function handleSaveUser(e) {
  e.preventDefault();
  const payload = {
    user_id: document.getElementById('u_id').value,
    username: document.getElementById('u_username').value.trim(),
    new_password: document.getElementById('u_password').value,
    full_name: document.getElementById('u_fullname').value.trim(),
    role: document.getElementById('u_role').value,
    group_name: getStudyGroupValue('u'),
    status: document.getElementById('u_active').checked ? 'ACTIVE' : 'INACTIVE'
  };
  const res = await callApi('saveUserAdmin', { token: CURRENT_TOKEN, user_data: payload }, true, 'กำลังบันทึกผู้ใช้...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).hide();
  await loadDashboardData(true);
  await loadPublicData();
  Swal.fire('สำเร็จ', 'บันทึกข้อมูลผู้ใช้งานแล้ว', 'success');
}

// System Config Save
async function saveSystemConfigUI() {
  const evalQs = [];
  for (let i = 0; i < 10; i++) {
    evalQs.push((document.getElementById(`cfg_eval_q_${i}`)?.value || '').trim());
  }
  const config = {
    site_title: document.getElementById('cfg_site_title').value.trim(),
    site_subtitle: document.getElementById('cfg_site_subtitle').value.trim(),
    school_phone: document.getElementById('cfg_school_phone').value.trim(),
    school_name: document.getElementById('cfg_school_name').value.trim(),
    doc_no_prefix: document.getElementById('cfg_doc_no_prefix').value.trim(),
    default_term: document.getElementById('cfg_default_term').value.trim(),
    default_hours: Number(document.getElementById('cfg_default_hours').value || 25),
    terms_list: document.getElementById('cfg_terms_list').value,
    levels_list: document.getElementById('cfg_levels_list').value,
    roles_list: document.getElementById('cfg_roles_list').value,
    director_name: document.getElementById('cfg_director_name').value.trim(),
    registrar_name: document.getElementById('cfg_registrar_name').value.trim(),
    default_advisor_pos: document.getElementById('cfg_default_advisor_pos').value.trim(),
    comm_1_name: document.getElementById('cfg_comm_1_name').value.trim(),
    comm_2_name: document.getElementById('cfg_comm_2_name').value.trim(),
    comm_3_name: document.getElementById('cfg_comm_3_name').value.trim(),
    default_material: document.getElementById('cfg_default_material').value.trim(),
    default_labor: document.getElementById('cfg_default_labor').value.trim(),
    default_teacher_opinion: document.getElementById('cfg_default_teacher_opinion').value.trim(),
    eval_questions: evalQs,
    print_layout_config: SYSTEM_CONFIG.print_layout_config
  };
  const res = await callApi('saveSystemConfig', { token: CURRENT_TOKEN, config }, true, 'กำลังบันทึกและซิงค์ทุกเครื่อง...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  await loadPublicData();
  Swal.fire('สำเร็จ', 'บันทึกการตั้งค่าและซิงค์ไปยังทุกเครื่องเรียบร้อยแล้ว', 'success');
}

// Admin Full Edit Any Record
function openAdminEditModal(type, id) {
  const item = type === '12'
    ? DASHBOARD_DATA.requests12.find(x => x.id === id)
    : DASHBOARD_DATA.submissions.find(x => x.id === id);
  if (!item) return;

  populateSelectOptions();
  document.getElementById('ae_type').value = type;
  document.getElementById('ae_id').value = item.id;
  document.getElementById('ae_student_id').value = item.student_id || '';
  document.getElementById('ae_student_name').value = item.student_name || '';
  document.getElementById('ae_level').value = item.level || '';
  document.getElementById('ae_teacher_id').value = item.teacher_id || '';
  setStudyGroupValue('ae', item.group_name || '');
  const termSel = document.getElementById('ae_term');
  const itemTerm = formatTermText(item.term || item.term_year || '');
  if (termSel && itemTerm && itemTerm !== '..../........' && !Array.from(termSel.options).some(o => o.value === itemTerm)) {
    const opt = document.createElement('option');
    opt.value = itemTerm; opt.textContent = itemTerm;
    termSel.appendChild(opt);
  }
  if (termSel && itemTerm && itemTerm !== '..../........') termSel.value = itemTerm;

  document.getElementById('ae_category').value = item.category || '';
  document.getElementById('ae_hours').value = item.hours || '';
  document.getElementById('ae_role_note').value = item.role_note || '';
  document.getElementById('ae_activity_name').value = item.activity_name || '';
  document.getElementById('ae_start_date').value = formatDateInput(item.start_date);
  document.getElementById('ae_end_date').value = formatDateInput(item.end_date);
  setLocationValue('ae', item.location || '');
  document.getElementById('ae_teacher_comment').value = item.teacher_comment || '';

  const stSel = document.getElementById('ae_status');
  const is12 = type === '12';
  stSel.innerHTML = is12
    ? `<option value="WAIT_TEACHER_12">รอครูที่ปรึกษาอนุมัติ (WAIT_TEACHER_12)</option>
       <option value="APPROVED_12">อนุมัติแล้ว (APPROVED_12)</option>
       <option value="REJECTED_12">ไม่อนุมัติ / ส่งแก้ไข (REJECTED_12)</option>`
    : `<option value="WAIT_TEACHER">รอครูตรวจหลักฐาน (WAIT_TEACHER)</option>
       <option value="APPROVED_FOR_REGISTRAR">ครูอนุมัติแล้ว / รอทะเบียน (APPROVED_FOR_REGISTRAR)</option>
       <option value="COMPLETED">บันทึกชั่วโมงแล้ว (COMPLETED)</option>
       <option value="REJECTED">ไม่ผ่าน / ส่งแก้ไข (REJECTED)</option>`;
  stSel.value = item.status || (is12 ? 'WAIT_TEACHER_12' : 'WAIT_TEACHER');

  document.getElementById('ae_role_wrap').style.display = is12 ? 'block' : 'none';
  document.getElementById('ae_12_wrap').style.display = is12 ? 'block' : 'none';
  document.getElementById('ae_k4_wrap').style.display = is12 ? 'none' : 'block';

  if (is12) {
    document.getElementById('ae_plan_detail').value = item.plan_detail || '';
    document.getElementById('ae_expected_outcome').value = item.expected_outcome || '';
  } else {
    document.getElementById('ae_k4_plan').value = item.k4_plan || '';
    document.getElementById('ae_detail').value = item.detail || '';
    document.getElementById('ae_k4_learning').value = item.k4_learning || '';
    document.getElementById('ae_k4_problem').value = item.k4_problem || '';
    document.getElementById('ae_k4_apply').value = item.k4_apply || '';
    SELECTED_ADMIN_EDIT_IMAGES = [];
    document.getElementById('ae_images').value = '';
    document.getElementById('ae_imagePreviewBox').innerHTML = (item.images || []).map(u => `<img src="${escHtml(getDriveDirectImgUrl(u))}" class="thumb-preview" alt="existing">`).join('');
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById('adminEditModal')).show();
}

async function saveAdminEdit(e) {
  e.preventDefault();
  const type = document.getElementById('ae_type').value;
  const newSid = document.getElementById('ae_student_id').value.trim();
  if (!/^6\d{9}$/.test(newSid)) return Swal.fire('รหัสนักศึกษาไม่ถูกต้อง', 'กรุณากรอกรหัสนักศึกษา 10 หลัก (ขึ้นต้นด้วยเลข 6)', 'warning');

  const payload = {
    item_type: type,
    id: document.getElementById('ae_id').value,
    student_id: newSid,
    student_name: document.getElementById('ae_student_name').value.trim(),
    level: document.getElementById('ae_level').value,
    teacher_id: document.getElementById('ae_teacher_id').value,
    group_name: getStudyGroupValue('ae'),
    term: document.getElementById('ae_term').value,
    category: document.getElementById('ae_category').value,
    hours: Number(document.getElementById('ae_hours').value || 0),
    role_note: document.getElementById('ae_role_note').value.trim(),
    activity_name: document.getElementById('ae_activity_name').value.trim(),
    start_date: document.getElementById('ae_start_date').value,
    end_date: document.getElementById('ae_end_date').value,
    location: getLocationValue('ae'),
    status: document.getElementById('ae_status').value,
    teacher_comment: document.getElementById('ae_teacher_comment').value.trim()
  };

  if (type === '12') {
    payload.plan_detail = document.getElementById('ae_plan_detail').value.trim();
    payload.expected_outcome = document.getElementById('ae_expected_outcome').value.trim();
  } else {
    payload.k4_plan = document.getElementById('ae_k4_plan').value.trim();
    payload.activity_detail = document.getElementById('ae_detail').value.trim();
    payload.k4_learning = document.getElementById('ae_k4_learning').value.trim();
    payload.k4_problem = document.getElementById('ae_k4_problem').value.trim();
    payload.k4_apply = document.getElementById('ae_k4_apply').value.trim();
    if (SELECTED_ADMIN_EDIT_IMAGES.length) {
      payload.images = SELECTED_ADMIN_EDIT_IMAGES.map(x => ({ base64Data: x.base64Data, mimeType: x.mimeType }));
    }
  }

  const res = await callApi('adminUpdateRecord', { token: CURRENT_TOKEN, payload }, true, 'กำลังบันทึกการแก้ไข...');
  if (!res.success) return Swal.fire('บันทึกไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('adminEditModal')).hide();
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกการแก้ไขข้อมูลเรียบร้อยแล้ว', 'success');
}

async function saveAnnouncementUI() {
  const text = document.getElementById('annEditInput').value.trim();
  const res = await callApi('saveAnnouncement', {
    token: CURRENT_TOKEN,
    announcement: { visible: !!text, badge: '', content: text }
  }, true, 'กำลังบันทึกประกาศ...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  await loadPublicData();
  Swal.fire('สำเร็จ', 'อัปเดตข้อความประกาศเรียบร้อยแล้ว', 'success');
}

async function saveDocTemplatesUI() {
  const templates = {
    memo56_url: document.getElementById('tpl_memo56_url').value.trim(),
    memo46_url: document.getElementById('tpl_memo46_url').value.trim()
  };
  const res = await callApi('saveDocTemplates', { token: CURRENT_TOKEN, templates }, true, 'กำลังตรวจสอบสิทธิ์ Google Docs...');
  if (!res.success) return Swal.fire('เชื่อมต่อไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'บันทึกและตรวจสอบสิทธิ์ Google Docs เรียบร้อยแล้ว', 'success');
}

async function saveMaintenanceUI() {
  const maintenance = {
    enabled: document.getElementById('maint_enabled').checked,
    title: document.getElementById('maint_title').value.trim(),
    message: document.getElementById('maint_message').value.trim(),
    eta: document.getElementById('maint_eta').value.trim()
  };
  const res = await callApi('saveMaintenance', { token: CURRENT_TOKEN, maintenance }, true, 'กำลังบันทึกโหมดปรับปรุงระบบ...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', maintenance.enabled ? 'เปิดโหมดปิดปรับปรุงระบบแล้ว' : 'ปิดโหมดปรับปรุงและเปิดระบบให้ใช้งานแล้ว', 'success');
}

async function softDelete12UI(id) {
  const ok = await Swal.fire({ title: 'ย้ายคำขอ กพช. 1-2 ลงถังขยะ?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ย้ายลงถังขยะ', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('deleteApprovals12', { token: CURRENT_TOKEN, req12_ids: [id] }, true);
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detail12Modal')).hide();
  await loadDashboardData(true);
}

async function softDeleteSubUI(id) {
  const ok = await Swal.fire({ title: 'ย้ายหลักฐาน กพช. 4 ลงถังขยะ?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ย้ายลงถังขยะ', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('deleteSubmissions', { token: CURRENT_TOKEN, req_ids: [id] }, true);
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  bootstrap.Modal.getOrCreateInstance(document.getElementById('detailModal')).hide();
  await loadDashboardData(true);
}

async function restoreTrashUI(type, id) {
  const res = await callApi('restoreTrash', { token: CURRENT_TOKEN, trash_type: type === '12' ? '12' : 'SUB', item_id: id }, true, 'กำลังกู้คืนข้อมูล...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
  Swal.fire('สำเร็จ', 'กู้คืนข้อมูลเรียบร้อยแล้ว', 'success');
}

async function permDeleteTrashUI(type, id) {
  const ok = await Swal.fire({ title: 'ลบข้อมูลถาวร?', text: 'ไม่สามารถกู้คืนได้อีก', icon: 'error', showCancelButton: true, confirmButtonText: 'ลบถาวร', cancelButtonText: 'ยกเลิก' });
  if (!ok.isConfirmed) return;
  const res = await callApi('purgeTrash', { token: CURRENT_TOKEN, trash_type: type === '12' ? '12' : 'SUB', item_id: id }, true, 'กำลังลบถาวร...');
  if (!res.success) return Swal.fire('ไม่สำเร็จ', res.message || '', 'error');
  await loadDashboardData(true);
}

// ==================== App Bootstrap ====================
async function initApp() {
  renderNavbar();
  renderEvalQuestionsTable();
  const hrsEl = document.getElementById('p12_hours');
  if (hrsEl) hrsEl.addEventListener('input', () => { hrsEl.dataset.touched = '1'; });
  startMaintenanceSync();
  await loadPublicData();
  if (CURRENT_TOKEN) {
    const res = await callApi('getDashboard', { token: CURRENT_TOKEN }, false);
    if (res && res.success) {
      CURRENT_USER = res.user;
      if (res.registrar_name) REGISTRAR_NAME = res.registrar_name;
      await enterDashboardMode();
    } else {
      CURRENT_TOKEN = '';
      localStorage.removeItem('kpch_token');
      renderNavbar();
    }
  }
}

document.addEventListener('DOMContentLoaded', initApp);
```

---

### 2. ไฟล์ใหม่ `print-editor.js` (วางในโฟลเดอร์เดียวกับ `index.html`)

```javascript
/* ==================== print-editor.js ==================== */
(function () {
  const STORAGE_KEY_LAYOUT = 'kpch_locked_print_layout_v1';

  const PRINT_LAYOUT_DEFAULT = {
    marginTop: 1.5,
    marginRight: 1.5,
    marginBottom: 1.5,
    marginLeft: 2.0,
    fontSize: 16,
    lineHeight: 1.35,
    paraSpacing: 6,
    indentSize: 2.5,
    garudaSize: 1.5,
    tablePad: 4,
    fontFamily: "'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif",
    updatedAt: '',
    updatedBy: ''
  };

  let lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let activePrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let currentOriginalHtml = '';
  let currentPreviewTitle = 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์';
  let currentDocFilename = 'kpch-document';
  let currentOnPrintCallback = null;
  let previewModalInstance = null;

  window.__isPrintingFromPreview = false;

  window.getActivePrintLayout = function () {
    return { ...activePrintLayout };
  };

  function applyPrintLayoutStyles(layout) {
    const cfg = { ...PRINT_LAYOUT_DEFAULT, ...(layout || {}) };
    const root = document.documentElement;
    root.style.setProperty('--p-margin-top', cfg.marginTop + 'cm');
    root.style.setProperty('--p-margin-right', cfg.marginRight + 'cm');
    root.style.setProperty('--p-margin-bottom', cfg.marginBottom + 'cm');
    root.style.setProperty('--p-margin-left', cfg.marginLeft + 'cm');
    root.style.setProperty('--p-font-size', cfg.fontSize + 'pt');
    root.style.setProperty('--p-line-height', String(cfg.lineHeight));
    root.style.setProperty('--p-para-spacing', cfg.paraSpacing + 'px');
    root.style.setProperty('--p-indent-size', cfg.indentSize + 'cm');
    root.style.setProperty('--p-garuda-size', cfg.garudaSize + 'cm');
    root.style.setProperty('--p-table-pad-y', cfg.tablePad + 'px');
    root.style.setProperty('--p-table-pad-x', Math.max(4, Math.round(cfg.tablePad * 1.75)) + 'px');
    root.style.setProperty('--p-font-family', cfg.fontFamily || PRINT_LAYOUT_DEFAULT.fontFamily);

    let styleTag = document.getElementById('dynamicPrintLayoutStyle');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'dynamicPrintLayoutStyle';
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = `
      @page {
        size: A4 portrait;
        margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm;
      }
    `;
  }

  function syncToolbarInputsFromLayout(layout) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('pp_m_top', layout.marginTop);
    setVal('pp_m_bottom', layout.marginBottom);
    setVal('pp_m_left', layout.marginLeft);
    setVal('pp_m_right', layout.marginRight);
    setVal('pp_font_size', layout.fontSize);
    setVal('pp_line_height', layout.lineHeight);
    setVal('pp_para_spacing', layout.paraSpacing);
    setVal('pp_indent_size', layout.indentSize);
    setVal('pp_garuda_size', layout.garudaSize);
    setVal('pp_table_pad', layout.tablePad);
  }

  function readLayoutFromToolbarInputs() {
    const num = (id, fallback) => {
      const el = document.getElementById(id);
      const v = el ? parseFloat(el.value) : NaN;
      return isNaN(v) ? fallback : v;
    };
    return {
      ...activePrintLayout,
      marginTop: num('pp_m_top', PRINT_LAYOUT_DEFAULT.marginTop),
      marginBottom: num('pp_m_bottom', PRINT_LAYOUT_DEFAULT.marginBottom),
      marginLeft: num('pp_m_left', PRINT_LAYOUT_DEFAULT.marginLeft),
      marginRight: num('pp_m_right', PRINT_LAYOUT_DEFAULT.marginRight),
      fontSize: num('pp_font_size', PRINT_LAYOUT_DEFAULT.fontSize),
      lineHeight: num('pp_line_height', PRINT_LAYOUT_DEFAULT.lineHeight),
      paraSpacing: num('pp_para_spacing', PRINT_LAYOUT_DEFAULT.paraSpacing),
      indentSize: num('pp_indent_size', PRINT_LAYOUT_DEFAULT.indentSize),
      garudaSize: num('pp_garuda_size', PRINT_LAYOUT_DEFAULT.garudaSize),
      tablePad: num('pp_table_pad', PRINT_LAYOUT_DEFAULT.tablePad)
    };
  }

  window.loadSavedPrintLayout = function (remoteConfigObj) {
    let loaded = null;
    if (remoteConfigObj && typeof remoteConfigObj === 'object') {
      loaded = remoteConfigObj;
    } else if (window.SYSTEM_CONFIG && window.SYSTEM_CONFIG.print_layout_config) {
      try {
        loaded = typeof window.SYSTEM_CONFIG.print_layout_config === 'string'
          ? JSON.parse(window.SYSTEM_CONFIG.print_layout_config)
          : window.SYSTEM_CONFIG.print_layout_config;
      } catch (e) { loaded = null; }
    }

    if (!loaded) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_LAYOUT);
        if (raw) loaded = JSON.parse(raw);
      } catch (e) { loaded = null; }
    }

    lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...(loaded || {}) };
    activePrintLayout = { ...lockedPrintLayout };

    try {
      localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
    } catch (e) {}

    applyPrintLayoutStyles(lockedPrintLayout);
    updateLayoutBadge(true);
    return lockedPrintLayout;
  };

  function updateLayoutBadge(isLockedMatch) {
    const badge = document.getElementById('ppLayoutLockBadge');
    if (!badge) return;
    if (isLockedMatch) {
      const info = lockedPrintLayout.updatedAt ? ` (บันทึกล่าสุด ${lockedPrintLayout.updatedAt})` : '';
      badge.className = 'badge bg-success bg-opacity-75';
      badge.textContent = 'ใช้รูปแบบมาตรฐานกลาง' + info;
    } else {
      badge.className = 'badge bg-warning text-dark';
      badge.textContent = 'ปรับแต่งชั่วคราว (ยังไม่บันทึกเป็นค่ามาตรฐาน)';
    }
  }

  function isCurrentUserAdmin() {
    if (typeof window.getKPCHCurrentUser === 'function') {
      const u = window.getKPCHCurrentUser();
      if (u && u.role === 'ADMIN') return true;
    }
    const adminNav = document.getElementById('sidebarAdminNav');
    if (adminNav && adminNav.style.display !== 'none') return true;
    return false;
  }

  function updateAdminSaveButtonVisibility() {
    const btn = document.getElementById('btnSaveAdminPrintLayout');
    if (!btn) return;
    btn.style.display = isCurrentUserAdmin() ? 'inline-block' : 'none';
  }

  window.openPrintPreviewModal = function (htmlContent, options) {
    const opts = options || {};
    currentOriginalHtml = htmlContent || '';
    currentPreviewTitle = opts.title || 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์ (โหมดแก้ไขเสมือน Word)';
    currentDocFilename = opts.filename || 'kpch-document';
    currentOnPrintCallback = typeof opts.onPrint === 'function' ? opts.onPrint : null;

    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(activePrintLayout);
    applyPrintLayoutStyles(activePrintLayout);

    const titleEl = document.getElementById('ppModalTitle');
    if (titleEl) titleEl.textContent = currentPreviewTitle;

    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.innerHTML = currentOriginalHtml;
    }

    const zoomEl = document.getElementById('ppZoomSelect');
    if (zoomEl) {
      zoomEl.value = '1';
      window.adjustPreviewZoom('1');
    }

    updateAdminSaveButtonVisibility();

    const modalEl = document.getElementById('printPreviewModal');
    if (modalEl && window.bootstrap) {
      previewModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      previewModalInstance.show();
    }
  };

  window.openPrintLayoutSettingsPreview = function () {
    const gUrl = window.GARUDA_URL || 'garuda.png';
    const sampleHtml = `
      <div class="memo-page">
        <div class="memo-header">
          <img src="${gUrl}" class="memo-garuda" alt="ครุฑ" onerror="this.style.visibility='hidden'">
          <div class="memo-title">บันทึกข้อความ</div>
        </div>
        <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง</div>
        <div class="memo-field"><b>ที่</b> &nbsp; ศธ 07058.02/ ............ &nbsp;&nbsp;&nbsp; <b>วันที่</b> &nbsp; ........................................</div>
        <div class="memo-field"><b>เรื่อง</b> &nbsp; ตัวอย่างการจัดหน้ารูปแบบมาตรฐานทุกเครื่อง</div>
        <div class="memo-divider"></div>
        <div class="memo-field"><b>เรียน</b> &nbsp; ผู้อำนวยการศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง</div>
        <div class="memo-indent">
          ปรับระยะขอบบน-ล่าง-ซ้าย-ขวา ขนาดตัวอักษร ระยะห่างบรรทัด ย่อหน้า และขนาดตราครุฑจากแถบด้านบน แล้วกดปุ่ม <b>"บันทึกฟอร์มมาตรฐานทุกเครื่อง"</b> เพื่อให้เครื่องครูทุกเครื่องดึงระยะเดียวกันไปพิมพ์โดยไม่ขยับ
        </div>
        <table class="doc-table">
          <thead>
            <tr><th width="10%">ที่</th><th width="30%">รหัสนักศึกษา</th><th>ชื่อ - นามสกุล</th><th width="20%">ชั่วโมง</th></tr>
          </thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td style="text-align:center;">6900000001</td><td>ตัวอย่าง นักศึกษาคนที่ 1</td><td style="text-align:center;">25</td></tr>
          </tbody>
        </table>
      </div>
    `;
    window.openPrintPreviewModal(sampleHtml, {
      title: 'ตั้งค่ารูปแบบหน้ากระดาษและระยะขอบมาตรฐาน (สำหรับ Admin)',
      filename: 'KPCH_Layout_Sample'
    });
  };

  window.onLayoutInputChanged = function () {
    activePrintLayout = readLayoutFromToolbarInputs();
    applyPrintLayoutStyles(activePrintLayout);
    updateLayoutBadge(false);
  };

  window.resetPreviewToStandard = function () {
    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(lockedPrintLayout);
    applyPrintLayoutStyles(lockedPrintLayout);
    const editable = document.getElementById('printPreviewEditable');
    if (editable && currentOriginalHtml) {
      editable.innerHTML = currentOriginalHtml;
    }
    updateLayoutBadge(true);
  };

  window.saveAdminPrintLayout = async function () {
    if (!isCurrentUserAdmin()) {
      Swal.fire('เฉพาะผู้ดูแลระบบ', 'สิทธิ์การบันทึกฟอร์มมาตรฐานกลางสงวนไว้สำหรับ Admin เท่านั้น', 'warning');
      return;
    }
    const newLayout = readLayoutFromToolbarInputs();
    const u = typeof window.getKPCHCurrentUser === 'function' ? window.getKPCHCurrentUser() : null;
    newLayout.updatedAt = new Date().toLocaleString('th-TH');
    newLayout.updatedBy = u ? (u.full_name || u.username || 'ADMIN') : 'ADMIN';

    lockedPrintLayout = { ...newLayout };
    activePrintLayout = { ...newLayout };

    try {
      localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
    } catch (e) {}

    applyPrintLayoutStyles(lockedPrintLayout);

    if (typeof window.saveGlobalPrintLayoutToServer === 'function') {
      try {
        const res = await window.saveGlobalPrintLayoutToServer(lockedPrintLayout);
        if (res && res.print_layout_config) {
          lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...res.print_layout_config };
          activePrintLayout = { ...lockedPrintLayout };
          localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
        }
      } catch (err) {
        Swal.fire('ซิงค์เซิร์ฟเวอร์ไม่สำเร็จ', err.message || 'กรุณาตรวจสอบการเชื่อมต่อ', 'error');
        return;
      }
    }

    updateLayoutBadge(true);
    Swal.fire({
      icon: 'success',
      title: 'บันทึกรูปแบบฟอร์มมาตรฐานทุกเครื่องแล้ว',
      text: 'ครูและทุกเครื่องจะใช้ระยะขอบ ฟอนต์ และเลย์เอาต์เดียวกันทั้งหมดจนกว่าแอดมินจะบันทึกใหม่',
      timer: 2600,
      showConfirmButton: false
    });
  };

  window.execWordCmd = function (cmd, value) {
    const editable = document.getElementById('printPreviewEditable');
    if (editable) editable.focus();
    document.execCommand(cmd, false, value || null);
  };

  window.execWordFontFamily = function (fontName) {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    document.execCommand('fontName', false, fontName);
  };

  window.applySelectionFontSize = function (ptVal) {
    if (!ptVal) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      Swal.fire('กรุณาคลุมดำข้อความ', 'ลากคลุมข้อความที่ต้องการปรับขนาดก่อนเลือกขนาดตัวอักษร', 'info');
      document.getElementById('ppSelFontSize').value = '';
      return;
    }
    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.style.fontSize = ptVal;
    try {
      span.appendChild(range.extractContents());
      range.insertNode(span);
      sel.removeAllRanges();
    } catch (e) {
      console.error(e);
    }
    document.getElementById('ppSelFontSize').value = '';
  };

  window.applySelectionLineHeight = function (lhVal) {
    if (!lhVal) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      let node = sel.anchorNode;
      while (node && node.id !== 'printPreviewEditable') {
        if (node.nodeType === 1 && /^(P|DIV|TD|TH|LI|H[1-6])$/.test(node.tagName)) {
          node.style.lineHeight = lhVal;
          break;
        }
        node = node.parentNode;
      }
    }
    document.getElementById('ppSelLineHeight').value = '';
  };

  window.insertPageBreakAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const brDiv = document.createElement('div');
    brDiv.className = 'word-manual-break';
    brDiv.style.pageBreakBefore = 'always';
    brDiv.innerHTML = '&nbsp;';
    range.collapse(false);
    range.insertNode(brDiv);
    range.setStartAfter(brDiv);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  };

  window.adjustPreviewZoom = function (scale) {
    const wrap = document.getElementById('printPreviewZoomWrap');
    if (!wrap) return;
    const s = parseFloat(scale) || 1;
    wrap.style.transform = `scale(${s})`;
  };

  window.printFromPreviewModal = function () {
    const editable = document.getElementById('printPreviewEditable');
    const printContainer = document.getElementById('printOnlyContainer');
    if (!editable || !printContainer) return;

    applyPrintLayoutStyles(activePrintLayout);
    printContainer.innerHTML = editable.innerHTML;

    if (typeof currentOnPrintCallback === 'function') {
      try { currentOnPrintCallback(); } catch (e) {}
    }

    const imgs = Array.from(printContainer.querySelectorAll('img'));
    const waits = imgs.map(img => new Promise(resolve => {
      if (img.complete) return resolve();
      img.onload = resolve;
      img.onerror = resolve;
      setTimeout(resolve, 2500);
    }));

    Promise.all(waits).then(() => {
      window.__isPrintingFromPreview = true;
      setTimeout(() => {
        try {
          window.print();
        } finally {
          setTimeout(() => {
            window.__isPrintingFromPreview = false;
          }, 400);
        }
      }, 150);
    });
  };

  window.exportWordFromPreviewModal = async function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    if (typeof currentOnPrintCallback === 'function') {
      try { currentOnPrintCallback(); } catch (e) {}
    }
    const cfg = activePrintLayout;
    const clone = editable.cloneNode(true);
    const imgList = [];
    const imgs = Array.from(clone.querySelectorAll('img'));
    imgs.forEach((img, idx) => {
      const src = img.getAttribute('src');
      if (src) {
        const cid = `preview_img_${idx}`;
        imgList.push({ cid, url: src });
        img.setAttribute('src', `cid:${cid}`);
      }
    });

    if (typeof window.downloadWordMhtml === 'function') {
      await window.downloadWordMhtml(currentDocFilename, clone.innerHTML, imgList);
      return;
    }

    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <style>
          @page { size: A4; margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm; }
          body, p, td, th, div { font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif; font-size: ${cfg.fontSize}pt; line-height: ${cfg.lineHeight}; color: #000000; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #000000; padding: ${cfg.tablePad}px ${Math.max(4, Math.round(cfg.tablePad * 1.75))}px; }
          .memo-indent { text-indent: ${cfg.indentSize}cm; text-align: justify; }
          .memo-garuda { width: ${cfg.garudaSize}cm; height: auto; }
          .memo-divider { border-top: 1.5px solid #000000; margin: 6px 0 10px 0; }
          .page-break-before, .word-manual-break { page-break-before: always; }
          .memo-page { page-break-after: always; }
        </style>
      </head>
      <body>${editable.innerHTML}</body>
      </html>
    `;
    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentDocFilename + '.doc';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const _nativePrint = window.print.bind(window);
  window.print = function () {
    if (window.__isPrintingFromPreview) {
      return _nativePrint();
    }
    const container = document.getElementById('printOnlyContainer');
    if (container && container.innerHTML && container.innerHTML.trim() !== '') {
      window.openPrintPreviewModal(container.innerHTML, {
        title: 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์ (โหมดแก้ไขเสมือน Word)'
      });
      return;
    }
    return _nativePrint();
  };

  window.refreshAppEverything = async function (btnEl) {
    const icon = btnEl ? btnEl.querySelector('i') : null;
    if (icon) icon.classList.add('spin-refreshing');
    if (btnEl) btnEl.disabled = true;

    try {
      if (typeof window.loadPublicData === 'function') {
        await window.loadPublicData();
      }
      if (typeof window.loadDashboardData === 'function' && typeof window.getKPCHCurrentUser === 'function' && window.getKPCHCurrentUser()) {
        await window.loadDashboardData(true);
      }
      if (typeof window.checkSystemStatusNow === 'function') {
        await window.checkSystemStatusNow(false);
      }
      window.loadSavedPrintLayout();

      if (window.Swal) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'รีเฟรชข้อมูลและรูปแบบฟอร์มล่าสุดแล้ว',
          showConfirmButton: false,
          timer: 1800
        });
      }
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      if (icon) icon.classList.remove('spin-refreshing');
      if (btnEl) btnEl.disabled = false;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.loadSavedPrintLayout();
  });
})();
