/* ============================================================
   فلوسي — تطبيق ويب مستقل (PWA)
   دخل ومصروف، وكام فاضل معاك.
   كل البيانات بتتحفظ على الموبايل نفسه في localStorage.
   ============================================================ */
'use strict';

const ENTRIES_KEY = 'money.entries.v1';
const SKIP_KEY = 'money.jobskips.v1';
const INSTALL_KEY = 'money.install.hidden.v1';
/* مفاتيح دفتر عملائي — نفس الدومين، فالشغل اللي اتدفع بيظهر هنا لوحده */
const JOBS_KEY = 'jobs.v1';

const CATEGORIES = [
  { id: 'food', label: 'أكل', icon: 'food', color: '#b8712f' },
  { id: 'transport', label: 'مواصلات', icon: 'bus', color: '#47609b' },
  { id: 'home', label: 'البيت', icon: 'home', color: '#3f8172' },
  { id: 'work', label: 'شغل', icon: 'brief', color: '#856422' },
  { id: 'bills', label: 'فواتير', icon: 'receipt', color: '#7a5c8f' },
  { id: 'other', label: 'تاني', icon: 'dots', color: '#6d625f' }
];
const CAT_BY_ID = {};
CATEGORIES.forEach((cat) => { CAT_BY_ID[cat.id] = cat; });

/* ---------- أيقونات ---------- */

const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICON = {
  plus: SVG_OPEN + '<path d="M12 5v14M5 12h14"/></svg>',
  minus: SVG_OPEN + '<path d="M5 12h14"/></svg>',
  check: SVG_OPEN + '<path d="M5 12.5 10 17.5 19.5 7"/></svg>',
  alert: SVG_OPEN + '<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
  back: SVG_OPEN + '<path d="M9 5l7 7-7 7"/></svg>',
  prev: SVG_OPEN + '<path d="M14.5 5 7.5 12l7 7"/></svg>',
  next: SVG_OPEN + '<path d="M9.5 5 16.5 12l-7 7"/></svg>',
  pencil: SVG_OPEN + '<path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/></svg>',
  calendar: SVG_OPEN + '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  download: SVG_OPEN + '<path d="M12 4v10M8 10.5l4 4 4-4M5 19.5h14"/></svg>',
  arrowIn: SVG_OPEN + '<path d="M12 4v10"/><path d="M8 10.5 12 14.5 16 10.5"/><path d="M5 19.5h14"/></svg>',
  arrowOut: SVG_OPEN + '<path d="M12 20V10"/><path d="M8 13.5 12 9.5 16 13.5"/><path d="M5 4.5h14"/></svg>',
  wallet: SVG_OPEN + '<path d="M4 8.2A2.7 2.7 0 0 1 6.7 5.5H19A1.5 1.5 0 0 1 20.5 7v10A1.5 1.5 0 0 1 19 18.5H6.7A2.7 2.7 0 0 1 4 15.8V8.2Z"/><path d="M4 9h12.5"/><circle cx="16.4" cy="12" r="1.15"/></svg>',
  install: SVG_OPEN + '<path d="M12 4v9M8.5 9.5 12 13l3.5-3.5"/><path d="M5 15.5v2.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2.5"/></svg>',
  backspace: SVG_OPEN + '<path d="M9 6h10.5A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-6-6 6-6Z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>',
  chart: SVG_OPEN + '<path d="M4 19.5h16"/><path d="M7 16V11M12 16V6.5M17 16v-3"/></svg>',
  food: SVG_OPEN + '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/></svg>',
  bus: SVG_OPEN + '<rect x="4" y="4.5" width="16" height="12" rx="3"/><path d="M4 11h16"/><circle cx="8" cy="18.5" r="1.3"/><circle cx="16" cy="18.5" r="1.3"/></svg>',
  home: SVG_OPEN + '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"/><path d="M9.5 20.5v-6h5v6"/></svg>',
  brief: SVG_OPEN + '<rect x="3.2" y="7.4" width="17.6" height="12.2" rx="2.6"/><path d="M9 7.4V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2v1.2"/><path d="M3.2 12.4h17.6"/></svg>',
  receipt: SVG_OPEN + '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17Z"/><path d="M9 8.5h6M9 12.5h4"/></svg>',
  dots: SVG_OPEN + '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/></svg>'
};

/* ---------- تواريخ ---------- */

const pad2 = (n) => (n < 10 ? '0' + n : String(n));

function dateStr(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function today() {
  return dateStr(new Date());
}

function afterDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateStr(d);
}

function daysFromToday(iso) {
  if (!iso) return 0;
  const base = new Date(today() + 'T00:00:00').getTime();
  const value = new Date(iso + 'T00:00:00').getTime();
  if (Number.isNaN(value)) return 0;
  return Math.round((value - base) / 86400000);
}

function currentMonth() {
  return today().slice(0, 7);
}

function monthOf(iso) {
  return String(iso || '').slice(0, 7);
}

const MONTH_FMT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
const DAY_FMT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const DAY_FMT_Y = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const HEAD_FMT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

function monthLabel(key) {
  const d = new Date(key + '-01T00:00:00');
  if (Number.isNaN(d.getTime())) return key;
  return MONTH_FMT.format(d);
}

function dayLabel(iso) {
  const diff = daysFromToday(iso);
  if (diff === 0) return 'النهاردة';
  if (diff === -1) return 'امبارح';
  if (diff === 1) return 'بكرة';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.getFullYear() === new Date().getFullYear() ? DAY_FMT.format(d) : DAY_FMT_Y.format(d);
}

function shiftMonth(key, delta) {
  const parts = String(key).split('-');
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  if (!y || !m) return currentMonth();
  const d = new Date(y, m - 1 + delta, 1);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
}

/* ---------- فلوس ---------- */

function money(value) {
  const n = Math.round(Number(value) || 0);
  return n.toLocaleString('en-US');
}

function signedMoney(value) {
  const n = Math.round(Number(value) || 0);
  return (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('en-US');
}

function parseAmount(value) {
  const raw = String(value == null ? '' : value).replace(/[^\d]/g, '');
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function catOf(id) {
  return CAT_BY_ID[id] || CAT_BY_ID.other;
}

function countLabel(n) {
  if (n === 0) return 'مفيش حركة';
  if (n === 1) return 'حركة واحدة';
  if (n === 2) return 'حركتين';
  if (n <= 10) return n + ' حركات';
  return n + ' حركة';
}

/* ---------- نصوص ---------- */

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function text(value, max) {
  const s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max) : s;
}

function newId() {
  return 'e-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

/* ---------- التخزين على الجهاز ---------- */

let storageOk = true;

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (error) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    storageOk = true;
    return true;
  } catch (error) {
    storageOk = false;
    return false;
  }
}

function cleanEntry(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  const kind = row.kind === 'in' ? 'in' : 'out';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(row.date)) ? String(row.date) : today();
  return {
    id: text(row.id, 60) || 'e-restored-' + Date.now().toString(36) + '-' + index,
    kind: kind,
    amount: Math.max(0, Math.round(Number(row.amount) || 0)),
    source: kind === 'in' ? text(row.source, 80) : '',
    category: kind === 'out' ? (CAT_BY_ID[row.category] ? row.category : 'other') : '',
    date: date,
    note: text(row.note, 200),
    auto: row.auto === true,
    jobId: text(row.jobId, 60),
    created: Number(row.created) || Date.now()
  };
}

function loadEntries() {
  const raw = readStore(ENTRIES_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(cleanEntry).filter((entry) => entry.amount > 0);
}

function loadSkips() {
  const raw = readStore(SKIP_KEY, []);
  return Array.isArray(raw) ? raw.filter((id) => typeof id === 'string') : [];
}

/* ---------- الحالة ---------- */

let entries = loadEntries();
let skipped = loadSkips();
let tab = 'month';
let month = currentMonth();
let form = null;
let dirty = false;
let cancelAsk = false;
let confirmDelete = false;
let errorText = '';
let toast = '';
let showBackup = false;
let restoreText = '';
let restoreStep = 0;
let restoreNote = '';
let installEvent = null;
let installDismissed = readStore(INSTALL_KEY, false) === true;

const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

/* ---------- حسابات ---------- */

function inMonth(key) {
  return entries.filter((entry) => monthOf(entry.date) === key);
}

function totalOf(list, kind) {
  return list.reduce((sum, entry) => (entry.kind === kind ? sum + entry.amount : sum), 0);
}

function netOf(list) {
  return totalOf(list, 'in') - totalOf(list, 'out');
}

function balanceAll() {
  return netOf(entries);
}

function categoryTotals(list) {
  const map = {};
  list.forEach((entry) => {
    if (entry.kind !== 'out') return;
    const id = CAT_BY_ID[entry.category] ? entry.category : 'other';
    map[id] = (map[id] || 0) + entry.amount;
  });
  return CATEGORIES
    .map((cat) => ({ cat: cat, total: map[cat.id] || 0 }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
}

function entrySort(a, b) {
  if (a.date !== b.date) return b.date.localeCompare(a.date);
  return (b.created || 0) - (a.created || 0);
}

/* ---------- الشغل من دفتر عملائي ---------- */

function syncJobs() {
  const raw = readStore(JOBS_KEY, null);
  if (!Array.isArray(raw)) return;
  const jobs = raw.filter((job) => job && typeof job === 'object' && job.id);
  const byId = {};
  jobs.forEach((job) => { byId[job.id] = job; });

  let changed = false;

  /* الشغلانة اتشالت أو رجعت «لسه مدفعش»: بنشيل الحركة اللي جت لوحدها */
  const keep = [];
  entries.forEach((entry) => {
    if (entry.jobId && entry.auto) {
      const job = byId[entry.jobId];
      if (!job || job.status !== 'paid') { changed = true; return; }
    }
    keep.push(entry);
  });
  entries = keep;

  const seen = {};
  entries.forEach((entry) => { if (entry.jobId) seen[entry.jobId] = true; });

  entries = entries.map((entry) => {
    if (!entry.jobId || !entry.auto) return entry;
    const job = byId[entry.jobId];
    if (!job || job.status !== 'paid') return entry;
    const amount = parseAmount(job.price);
    const date = job.paidAt || job.agreed || today();
    const source = text(job.client, 80);
    const note = text(job.title, 200);
    if (!amount) return entry;
    if (entry.amount === amount && entry.date === date && entry.source === source && entry.note === note) return entry;
    changed = true;
    return Object.assign({}, entry, { amount: amount, date: date, source: source, note: note });
  });

  jobs.forEach((job) => {
    if (job.status !== 'paid' || !job.id) return;
    if (seen[job.id] || skipped.indexOf(job.id) !== -1) return;
    const amount = parseAmount(job.price);
    if (!amount) return;
    entries.push({
      id: newId(),
      kind: 'in',
      amount: amount,
      source: text(job.client, 80),
      category: '',
      date: job.paidAt || job.agreed || today(),
      note: text(job.title, 200),
      auto: true,
      jobId: job.id,
      created: Date.now()
    });
    changed = true;
  });

  if (changed) writeStore(ENTRIES_KEY, entries);
}

/* ---------- الشاشة الرئيسية ---------- */

function headerHTML() {
  return '<header class="fl-head">'
    + '<div><h1 class="fl-title">فلوسي</h1><p class="fl-date">' + esc(HEAD_FMT.format(new Date())) + '</p></div>'
    + '</header>';
}

function installHTML() {
  if (standalone || installDismissed || !installEvent) return '';
  return '<div class="fl-install">'
    + '<div><b>ثبّت فلوسي على شاشتك</b><p>يفتح زي التطبيق من غير شريط المتصفح، ويشتغل من غير نت.</p></div>'
    + '<button type="button" class="fl-install-btn" data-action="install">تثبيت</button>'
    + '<button type="button" class="fl-install-x" data-action="install-hide" aria-label="مش دلوقتي">&times;</button>'
    + '</div>';
}

function tabsHTML() {
  const tabs = [
    { id: 'month', label: 'الشهر' },
    { id: 'backup', label: 'النسخة' }
  ];
  return '<nav class="fl-tabs" role="tablist" aria-label="أقسام التطبيق">'
    + tabs.map((item) => '<button type="button" class="fl-tab" role="tab" data-action="tab" data-tab="' + item.id + '" aria-selected="' + (tab === item.id ? 'true' : 'false') + '">' + item.label + '</button>').join('')
    + '</nav>';
}

function monthSwitchHTML() {
  const isNow = month === currentMonth();
  return '<div class="fl-month">'
    + '<button type="button" class="fl-month-btn" data-action="month-prev" aria-label="الشهر اللي فات">' + ICON.next + '</button>'
    + '<div class="fl-month-mid">'
    + '<span class="fl-month-name">' + esc(monthLabel(month)) + '</span>'
    + (isNow
      ? '<span class="fl-month-flag">الشهر ده</span>'
      : '<button type="button" class="fl-month-now" data-action="month-now">ارجع للشهر ده</button>')
    + '</div>'
    + '<button type="button" class="fl-month-btn" data-action="month-next"' + (isNow ? ' disabled aria-disabled="true"' : '') + ' aria-label="الشهر اللي جاي">' + ICON.prev + '</button>'
    + '</div>';
}

function heroHTML() {
  const list = inMonth(month);
  const balance = balanceAll();
  const income = totalOf(list, 'in');
  const outcome = totalOf(list, 'out');
  const left = income - outcome;
  return '<section class="fl-hero">'
    + '<span class="fl-hero-l">اللي معاك دلوقتي (من اللي مسجل)</span>'
    + '<div class="fl-hero-line"><span class="fl-hero-n' + (balance < 0 ? ' is-minus' : '') + '">' + signedMoney(balance) + '</span><span class="fl-hero-cur">جنيه</span></div>'
    + '<div class="fl-hero-grid">'
    + '<div class="fl-hero-cell is-in"><b>' + money(income) + '</b><span>دخل الشهر</span></div>'
    + '<div class="fl-hero-cell is-out"><b>' + money(outcome) + '</b><span>صرفت</span></div>'
    + '<div class="fl-hero-cell"><b>' + signedMoney(left) + '</b><span>فاضل من الشهر</span></div>'
    + '</div>'
    + '</section>';
}

function categoryHTML() {
  const list = inMonth(month);
  const rows = categoryTotals(list);
  const total = totalOf(list, 'out');
  if (!rows.length || !total) return '';
  const top = rows[0];
  const pct = Math.round((top.total / total) * 100);
  return '<section class="fl-block">'
    + '<div class="fl-blockhead"><h2 class="fl-blocktitle">أكتر حاجة صرفت فيها</h2><span class="fl-blockmeta">' + esc(monthLabel(month)) + '</span></div>'
    + '<div class="fl-top"><span class="fl-top-name">' + esc(top.cat.label) + '</span><span class="fl-top-amt">' + money(top.total) + ' جنيه · ' + pct + '%</span></div>'
    + '<div class="fl-bars">'
    + rows.map((row) => '<div class="fl-cbar">'
      + '<span class="fl-cbar-l">' + esc(row.cat.label) + '</span>'
      + '<span class="fl-cbar-t"><i style="width:' + Math.max(4, Math.round((row.total / top.total) * 100)) + '%;background:' + row.cat.color + '"></i></span>'
      + '<span class="fl-cbar-n">' + money(row.total) + '</span>'
      + '</div>').join('')
    + '</div>'
    + '</section>';
}

function entryRowHTML(entry) {
  const isIn = entry.kind === 'in';
  const cat = isIn ? null : catOf(entry.category);
  const title = isIn ? (entry.source || 'دخل من غير مصدر') : cat.label;
  const sub = entry.note || (isIn ? '' : '');
  const icon = isIn ? ICON.arrowIn : ICON[cat.icon] || ICON.dots;
  return '<button type="button" class="fl-row" data-action="edit" data-id="' + esc(entry.id) + '">'
    + '<span class="fl-ico ' + (isIn ? 'is-in' : 'is-out') + '">' + icon + '</span>'
    + '<span class="fl-row-b">'
    + '<span class="fl-row-t"><b>' + esc(title) + '</b>'
    + (entry.auto ? '<span class="fl-tag">من الشغل</span>' : '')
    + '</span>'
    + (sub ? '<small>' + esc(sub) + '</small>' : '')
    + '</span>'
    + '<span class="fl-amt ' + (isIn ? 'is-in' : 'is-out') + '">' + (isIn ? '+' : '-') + money(entry.amount) + '</span>'
    + '</button>';
}

function movementsHTML() {
  const list = inMonth(month).sort(entrySort);
  if (!list.length) {
    if (!entries.length) {
      return '<section class="fl-view">'
        + emptyHTML('لسه مفيش حاجة مسجلة', 'ابدأ من تحت: «دخل» لما تقبض، و«مصروف» لما تصرف. كل حاجة بتتحفظ على الموبايل لوحدها.', '')
        + '</section>';
    }
    return '<section class="fl-view">'
      + emptyHTML('مفيش حركة في الشهر ده', 'الشهر ده مفيهوش دخل ولا مصروف مسجل. جرّب شهر تاني من فوق.', '')
      + '</section>';
  }

  const groups = [];
  const index = {};
  list.forEach((entry) => {
    if (!index[entry.date]) {
      index[entry.date] = { date: entry.date, items: [] };
      groups.push(index[entry.date]);
    }
    index[entry.date].items.push(entry);
  });

  return '<section class="fl-view">'
    + '<div class="fl-viewhead"><h2 class="fl-viewtitle">الحركات</h2><span class="fl-viewmeta">' + esc(countLabel(list.length)) + '</span></div>'
    + groups.map((group) => '<div class="fl-day"><span>' + esc(dayLabel(group.date)) + '</span></div>'
      + '<div class="fl-list">' + group.items.map(entryRowHTML).join('') + '</div>').join('')
    + '</section>';
}

function emptyHTML(title, line, extra) {
  return '<div class="fl-empty">'
    + '<span class="fl-empty-icon">' + ICON.wallet + '</span>'
    + '<b>' + esc(title) + '</b>'
    + '<p>' + esc(line) + '</p>'
    + extra
    + '</div>';
}

function monthViewHTML() {
  return monthSwitchHTML() + heroHTML() + categoryHTML() + movementsHTML();
}

function backupViewHTML() {
  const dump = backupText();
  return '<section class="fl-view">'
    + '<div class="fl-viewhead"><h2 class="fl-viewtitle">نسخة احتياطية</h2><span class="fl-viewmeta">' + esc(countLabel(entries.length)) + '</span></div>'
    + '<p class="fl-note">خد نسخة من وقت للتاني، وابعت النص لنفسك على واتساب. النسخة فيها كل الدخل والمصروف. لو غيّرت الموبايل ارجعها من هنا.</p>'
    + '<div class="fl-form-actions">'
    + '<button type="button" class="fl-secondary" data-action="backup-toggle">' + (showBackup ? 'اقفل النسخة' : 'اعمل نسخة احتياطية') + '</button>'
    + '</div>'

    + (showBackup ? '<div class="fl-backup">'
      + '<p class="fl-label">انسخ النص ده كله</p>'
      + '<pre class="fl-pre" dir="ltr">' + esc(dump) + '</pre>'
      + '<div class="fl-form-actions">'
      + '<button type="button" class="fl-secondary" data-action="backup-copy">انسخ النسخة</button>'
      + '<button type="button" class="fl-secondary" data-action="backup-download">نزّل ملف</button>'
      + '<button type="button" class="fl-secondary" data-action="backup-share">ابعت النسخة</button>'
      + '</div>'
      + '<p class="fl-label">استرجاع من نسخة</p>'
      + '<label class="fl-file"><input type="file" data-file="restore" accept=".json,.txt,application/json,text/plain"><span>' + ICON.download + 'اختار ملف النسخة</span></label>'
      + '<textarea class="fl-input" data-field="restore" rows="4" dir="ltr" placeholder="الصق هنا النسخة اللي نسختها">' + esc(restoreText) + '</textarea>'
      + '<div class="fl-form-actions"><button type="button" class="fl-secondary" data-action="restore">' + (restoreStep === 1 ? 'متأكد؟ دوس تاني' : 'استرجع') + '</button></div>'
      + (restoreNote ? '<p class="fl-note is-warn">' + esc(restoreNote) + '</p>' : '')
      + '</div>' : '')

    + '<div class="fl-block">'
    + '<p class="fl-blocktitle">إزاي تثبت التطبيق على الشاشة</p>'
    + '<p class="fl-note">من كروم على الأندرويد: التلات نقط اللي فوق ← «التثبيت وإنشاء اختصار» ← «تثبيت الصفحة كتطبيق». الأيقونة هتظهر على الشاشة، والتطبيق هيفتح لوحده من غير شريط المتصفح.</p>'
    + '<p class="fl-note">بعد أول فتحة، التطبيق يشتغل من غير نت، وكل حاجة بتتحفظ على الموبايل ده.</p>'
    + '</div>'

    + '<div class="fl-steps">'
    + '<p class="fl-fieldset-title">إزاي تستخدمه</p>'
    + [
      'دوس «دخل» لما تقبض فلوس، واكتب المبلغ ومنين جت.',
      'دوس «مصروف» لما تصرف، واختار صرفت في إيه.',
      'الشاشة الأولى بتوريك اللي معاك، ودخل الشهر، وصرفت كام، وفاضل كام.',
      'من فوق تقدر ترجع لأي شهر فات وتشوف كان إيه.',
      'الشغلانة اللي بتعلّمها «اتدفع» في دفتر عملائي بتيجي هنا لوحدها.',
      'خد نسخة احتياطية كل فترة، وابعتها لنفسك على واتساب.'
    ].map((step, index) => '<div class="fl-step"><span class="fl-step-n">' + (index + 1) + '</span><span class="fl-step-text">' + esc(step) + '</span></div>').join('')
    + '</div>'
    + '</section>';
}

function barHTML() {
  return '<div class="fl-bar"><div class="fl-bar-in">'
    + '<button type="button" class="fl-bar-btn is-in" data-action="add-in">' + ICON.arrowIn + 'دخل</button>'
    + '<button type="button" class="fl-bar-btn is-out" data-action="add-out">' + ICON.arrowOut + 'مصروف</button>'
    + '</div></div>';
}

function mainHTML() {
  const warning = storageOk ? '' : '<div class="fl-warn">' + ICON.alert
    + '<div><b>البيانات مش بتتحفظ على الموبايل</b><p>مفيش مساحة للتخزين. اعمل نسخة احتياطية من تاب النسخة بعد أي إضافة، وامسح مساحة على الموبايل.</p></div></div>';

  const view = tab === 'month' ? monthViewHTML() : backupViewHTML();

  return headerHTML() + installHTML() + warning + tabsHTML() + view
    + '<p class="fl-foot">محفوظ على الموبايل ده. البيانات على الجهاز، مش على حساب. لو غيّرت الموبايل استرجعها من النسخة الاحتياطية.</p>';
}

/* ---------- فورم الدخل والمصروف ---------- */

function keypadHTML() {
  const keys = [
    { v: '1' }, { v: '2' }, { v: '3' },
    { v: '4' }, { v: '5' }, { v: '6' },
    { v: '7' }, { v: '8' }, { v: '9' },
    { v: '000' }, { v: '0' }, { v: 'del', icon: true }
  ];
  return '<div class="fl-keypad">' + keys.map((key) => '<button type="button" class="fl-key' + (key.icon || key.v === '000' ? ' is-fn' : '') + '" data-action="key" data-value="' + key.v + '"' + (key.icon ? ' aria-label="امسح رقم"' : '') + '>'
    + (key.icon ? ICON.backspace : key.v) + '</button>').join('') + '</div>';
}

function formHTML() {
  const isIn = form.kind === 'in';
  const amountText = form.amount ? money(Number(form.amount)) : '0';
  const sources = [];
  entries.forEach((entry) => {
    if (entry.kind !== 'in' || !entry.source) return;
    if (sources.indexOf(entry.source) === -1) sources.push(entry.source);
  });
  const recent = sources.slice(-40).reverse();

  const dateChips = [
    { label: 'النهاردة', value: today() },
    { label: 'امبارح', value: afterDays(-1) }
  ];

  return '<div class="fl-form" id="fl-form">'
    + '<div class="fl-form-head">'
    + '<button type="button" class="fl-back" data-action="cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="fl-form-heading">'
    + '<h2 class="fl-form-title">' + (form.mode === 'edit' ? (isIn ? 'تعديل الدخل' : 'تعديل المصروف') : (isIn ? 'دخل جديد' : 'مصروف جديد')) + '</h2>'
    + '<p class="fl-form-sub">' + esc(isIn ? 'قبضت كام، ومنين' : 'صرفت كام، وفي إيه') + '</p>'
    + '</div></div>'

    + '<div class="fl-pad">'
    + '<div class="fl-amount"><span class="fl-amount-n' + (form.amount ? '' : ' is-empty') + '">' + esc(amountText) + '</span><span class="fl-amount-cur">جنيه</span></div>'
    + keypadHTML()
    + '</div>'

    + (form.auto ? '<p class="fl-sheet">' + ICON.brief + '<span>الحركة دي جاية لوحدها من تاب الشغل في دفتر عملائي. لو عدّلتها هتفضل زي ما عدّلتها.</span></p>' : '')

    + '<div class="fl-fieldset">'
    + (isIn
      ? fieldHTML('الدخل ده منين؟',
        '<input id="fl-source" class="fl-input" data-field="source" list="fl-sources" value="' + esc(form.source) + '" placeholder="اسم العميل أو الشغلانة" autocomplete="off">'
        + (recent.length ? '<datalist id="fl-sources">' + recent.map((name) => '<option value="' + esc(name) + '"></option>').join('') + '</datalist>' : ''), 'fl-source')
      : fieldHTML('صرفت في إيه؟',
        '<div class="fl-cats">' + CATEGORIES.map((cat) => '<button type="button" class="fl-chipbtn" data-action="cat" data-value="' + cat.id + '" aria-pressed="' + (form.category === cat.id ? 'true' : 'false') + '">' + ICON[cat.icon] + esc(cat.label) + '</button>').join('') + '</div>'))
    + '</div>'

    + '<div class="fl-fieldset">'
    + '<p class="fl-fieldset-title">التاريخ</p>'
    + fieldHTML('يوم الحركة',
      '<div class="fl-chips">' + dateChips.map((chip) => '<button type="button" class="fl-chipbtn" data-action="date" data-value="' + chip.value + '" aria-pressed="' + (form.date === chip.value ? 'true' : 'false') + '">' + chip.label + '</button>').join('') + '</div>'
      + '<input id="fl-date" class="fl-input fl-ltr" data-field="date" type="date" dir="ltr" value="' + esc(form.date) + '">', 'fl-date')
    + '</div>'

    + '<div class="fl-fieldset">'
    + fieldHTML('ملاحظة (لو حبيت)',
      '<input id="fl-note" class="fl-input" data-field="note" value="' + esc(form.note) + '" placeholder="' + (isIn ? 'مثال: ريل ٦٠ ثانية' : 'مثال: غدا مع الشباب') + '" autocomplete="off">', 'fl-note')
    + '</div>'

    + (errorText ? '<p class="fl-error">' + ICON.alert + esc(errorText) + '</p>' : '')

    + '<div class="fl-form-actions">'
    + '<button type="button" class="fl-primary" data-action="save">' + (form.mode === 'edit' ? 'حفظ التعديلات' : (isIn ? 'سجل الدخل' : 'سجل المصروف')) + '</button>'
    + '<button type="button" class="fl-secondary" data-action="cancel">' + (cancelAsk ? 'متأكد؟' : 'إلغاء') + '</button>'
    + '</div>'
    + (form.mode === 'edit' ? '<button type="button" class="fl-danger" data-action="delete">' + (confirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح الحركة') + '</button>' : '')
    + '</div>';
}

function fieldHTML(label, inner, htmlFor) {
  return '<div class="fl-field">'
    + (htmlFor ? '<label class="fl-label" for="' + htmlFor + '">' + esc(label) + '</label>' : '<span class="fl-label">' + esc(label) + '</span>')
    + inner
    + '</div>';
}

/* ---------- الرسم ---------- */

const app = document.getElementById('app');

function render() {
  const inForm = Boolean(form);
  app.innerHTML = '<div class="fl' + (!inForm && tab === 'month' ? ' has-bar' : '') + '">'
    + (toast ? '<div class="fl-toast" role="status">' + ICON.check + esc(toast) + '</div>' : '')
    + (inForm ? formHTML() : mainHTML())
    + '</div>'
    + (!inForm && tab === 'month' ? barHTML() : '');
}

function say(message) {
  toast = message;
  render();
  window.setTimeout(() => {
    if (toast !== message) return;
    toast = '';
    const node = document.querySelector('.fl-toast');
    if (node) node.remove();
  }, 2400);
}

/* ---------- الفورم ---------- */

function openForm(kind, entry) {
  const isEdit = Boolean(entry);
  form = {
    mode: isEdit ? 'edit' : 'new',
    kind: isEdit ? entry.kind : kind,
    id: isEdit ? entry.id : '',
    amount: isEdit ? String(entry.amount) : '',
    source: isEdit ? entry.source : '',
    category: isEdit ? entry.category : '',
    date: isEdit ? entry.date : today(),
    note: isEdit ? entry.note : '',
    auto: isEdit ? Boolean(entry.auto) : false,
    jobId: isEdit ? (entry.jobId || '') : '',
    created: isEdit ? entry.created : Date.now()
  };
  dirty = false;
  cancelAsk = false;
  confirmDelete = false;
  errorText = '';
  render();
  window.scrollTo(0, 0);
}

function patchForm(values) {
  if (!form) return;
  dirty = true;
  Object.keys(values).forEach((key) => { form[key] = values[key]; });
  render();
}

function closeForm() {
  form = null;
  dirty = false;
  cancelAsk = false;
  confirmDelete = false;
  errorText = '';
  render();
}

function cancelForm() {
  if (dirty && !cancelAsk) {
    cancelAsk = true;
    render();
    return;
  }
  closeForm();
}

function pressKey(value) {
  if (!form) return;
  let amount = form.amount || '';
  if (value === 'del') {
    amount = amount.slice(0, -1);
  } else if (value === '000') {
    if (!amount || amount === '0') amount = '';
    else if (amount.length <= 6) amount = amount + '000';
  } else {
    if (amount === '0') amount = '';
    if (amount.length < 9) amount = amount + value;
  }
  patchForm({ amount: amount });
}

function saveForm() {
  if (!form) return;
  const amount = parseAmount(form.amount);
  if (!amount) {
    errorText = 'اكتب المبلغ الأول من الأرقام اللي تحت';
    render();
    return;
  }
  if (form.kind === 'out' && !CAT_BY_ID[form.category]) {
    errorText = 'اختار المصروف ده في إيه';
    render();
    return;
  }

  const row = {
    id: form.id || newId(),
    kind: form.kind,
    amount: amount,
    source: form.kind === 'in' ? text(form.source, 80) : '',
    category: form.kind === 'out' ? form.category : '',
    date: form.date || today(),
    note: text(form.note, 200),
    auto: false,
    jobId: form.jobId || '',
    created: form.created || Date.now()
  };

  const isEdit = form.mode === 'edit';
  if (isEdit) {
    entries = entries.map((entry) => (entry.id === row.id ? row : entry));
  } else {
    entries = entries.concat([row]);
  }
  writeStore(ENTRIES_KEY, entries);
  month = monthOf(row.date);
  closeForm();
  say(isEdit ? 'التعديل اتحفظ' : (row.kind === 'in' ? 'الدخل اتسجل' : 'المصروف اتسجل'));
}

function deleteForm() {
  if (!form) return;
  if (!confirmDelete) {
    confirmDelete = true;
    render();
    return;
  }
  if (form.jobId) {
    skipped = skipped.concat([form.jobId]);
    writeStore(SKIP_KEY, skipped);
  }
  entries = entries.filter((entry) => entry.id !== form.id);
  writeStore(ENTRIES_KEY, entries);
  closeForm();
  say('الحركة اتمسحت');
}

/* ---------- النسخة الاحتياطية ---------- */

function backupPayload() {
  return { app: 'flousi', v: 1, savedAt: new Date().toISOString(), entries: entries, skipped: skipped };
}

function backupText() {
  return JSON.stringify(backupPayload());
}

async function copyBackup() {
  const value = backupText();
  try {
    await navigator.clipboard.writeText(value);
    say('النسخة اتنسخت');
  } catch (problem) {
    const pre = document.querySelector('.fl-pre');
    if (pre) {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    say('حدد النص وانسخه بإيدك');
  }
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify(backupPayload(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'flousi-backup-' + today() + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  say('الملف اتنزل');
}

async function shareBackup() {
  const payload = { title: 'نسخة فلوسي', text: backupText() };
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (problem) {
      if (problem && problem.name === 'AbortError') return;
    }
  }
  copyBackup();
}

function restoreBackup() {
  if (restoreStep === 0) {
    if (!restoreText.trim()) {
      restoreNote = 'الصق النص الأول';
      render();
      return;
    }
    restoreStep = 1;
    restoreNote = 'دوس تاني عشان يتم الاسترجاع. الحركات الحالية هتتغير.';
    render();
    return;
  }
  try {
    const parsed = JSON.parse(restoreText);
    let list = null;
    if (Array.isArray(parsed)) list = parsed;
    else if (parsed && Array.isArray(parsed.entries)) list = parsed.entries;
    if (!list) throw new Error('not a backup');
    entries = list.map(cleanEntry).filter((entry) => entry.amount > 0);
    skipped = parsed && Array.isArray(parsed.skipped) ? parsed.skipped.filter((id) => typeof id === 'string') : [];
    writeStore(ENTRIES_KEY, entries);
    writeStore(SKIP_KEY, skipped);
    restoreStep = 0;
    restoreText = '';
    restoreNote = 'تم الاسترجاع: ' + countLabel(entries.length);
    month = currentMonth();
    say('البيانات رجعت');
  } catch (problem) {
    restoreStep = 0;
    restoreNote = 'النص مش مفهوم. اتأكد إنك نسخت النسخة الاحتياطية كلها.';
    render();
  }
}

/* ---------- التثبيت ---------- */

async function installApp() {
  if (!installEvent) return;
  installEvent.prompt();
  try {
    await installEvent.userChoice;
  } catch (problem) {
    /* المستخدم قفل النافذة */
  }
  installEvent = null;
  render();
}

/* ---------- الأحداث ---------- */

document.addEventListener('click', (event) => {
  const target = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;
  const value = target.dataset.value;

  if (action === 'tab') { tab = target.dataset.tab; render(); return; }
  if (action === 'month-prev') { month = shiftMonth(month, -1); render(); return; }
  if (action === 'month-next') { month = shiftMonth(month, 1); render(); return; }
  if (action === 'month-now') { month = currentMonth(); render(); return; }
  if (action === 'add-in') { openForm('in', null); return; }
  if (action === 'add-out') { openForm('out', null); return; }
  if (action === 'edit') {
    const found = entries.filter((entry) => entry.id === target.dataset.id)[0];
    if (found) openForm(found.kind, found);
    return;
  }
  if (action === 'cancel') { cancelForm(); return; }
  if (action === 'save') { saveForm(); return; }
  if (action === 'delete') { deleteForm(); return; }
  if (action === 'key') { pressKey(value); return; }
  if (action === 'cat') { patchForm({ category: value }); return; }
  if (action === 'date') { patchForm({ date: value }); return; }
  if (action === 'backup-toggle') { showBackup = !showBackup; render(); return; }
  if (action === 'backup-copy') { copyBackup(); return; }
  if (action === 'backup-download') { downloadBackup(); return; }
  if (action === 'backup-share') { shareBackup(); return; }
  if (action === 'restore') { restoreBackup(); return; }
  if (action === 'install') { installApp(); return; }
  if (action === 'install-hide') {
    installDismissed = true;
    writeStore(INSTALL_KEY, true);
    render();
    return;
  }
});

document.addEventListener('input', (event) => {
  const field = event.target.dataset ? event.target.dataset.field : '';
  if (!field) return;
  const value = event.target.value;
  if (field === 'restore') {
    restoreText = value;
    restoreStep = 0;
    restoreNote = '';
    return;
  }
  if (!form) return;
  form[field] = value;
  dirty = true;
});

document.addEventListener('change', (event) => {
  const target = event.target;
  /* التاريخ بيتغير من غير كتابة، فبنرسم تاني عشان أزرار التاريخ تتبعه */
  if (target.dataset && target.dataset.field === 'date') {
    if (form) {
      form.date = target.value || today();
      dirty = true;
      render();
    }
    return;
  }
  if (!target.dataset || !target.dataset.file) return;
  const file = target.files && target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    restoreText = String(reader.result || '').slice(0, 400000);
    restoreStep = 0;
    restoreNote = 'الملف اتقرا. دوس استرجع.';
    render();
  };
  reader.onerror = () => {
    restoreNote = 'مش عارف أقرا الملف ده.';
    render();
  };
  reader.readAsText(file);
  target.value = '';
});

window.addEventListener('storage', (event) => {
  if (event.key === JOBS_KEY) {
    syncJobs();
    if (!form) render();
    return;
  }
  if (event.key !== ENTRIES_KEY) return;
  entries = loadEntries();
  if (!form) render();
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installEvent = event;
  render();
});

window.addEventListener('appinstalled', () => {
  installEvent = null;
  installDismissed = true;
  writeStore(INSTALL_KEY, true);
  say('التطبيق اتثبت');
});

/* ---------- البداية ---------- */

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

syncJobs();
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
