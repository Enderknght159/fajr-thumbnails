/* ثمبنيلات دروس الفجر — تطبيق المصمّم
   Offline-first. All data stays in the browser (localStorage). */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Constants                                                          */
  /* ------------------------------------------------------------------ */

  const SUBJECTS = [
    { key: 'tafsir', name: 'التفسير', book: 'كتاب تفسير آيات الأحكام' },
    { key: 'hadith', name: 'الحديث', book: 'كتاب طرح التثريب في شرح التقريب' },
    { key: 'fikh', name: 'الفقه', book: 'كتاب فتح المعين بشرح قرَّة العين' },
    { key: 'term', name: 'مصطلح الحديث', book: 'كتاب نزهة النظر في شرح نخبة الفكر' },
    { key: 'sufi', name: 'التصوف', book: 'كتاب التعرُّف لمذهب أهل التَّصوف' },
    { key: 'nahw', name: 'النحو', book: 'كتاب الإعراب عن قواعد الإعراب' },
  ];

  // Pixel-accurate positions measured from the master PSD (1920x1080).
  const LAYOUT = {
    tafsir: { date: { x: 576.96, y: 880.71 }, lesson: { x: 1384.84, y: 878.84, size: 48.72 } },
    term:   { date: { x: 576.96, y: 836.31 }, lesson: { x: 1392.39, y: 833.56, size: 47.472 } },
    fikh:   { date: { x: 576.96, y: 829.71 }, lesson: { x: 1376.96, y: 829.71, size: 52.512 } },
    hadith: { date: { x: 576.96, y: 840.71 }, lesson: { x: 1401.04, y: 838.88, size: 44.496 } },
    sufi:   { date: { x: 576.96, y: 850.71 }, lesson: { x: 1376.96, y: 850.71, size: 52.512 } },
    nahw:   { date: { x: 576.96, y: 850.71 }, lesson: { x: 1376.96, y: 850.71, size: 52.512 } },
  };

  const DATE_FONT_SIZE = 52.512;
  const FONT_FAMILY = '"Hacen Algeria HD"';
  const HAIRLINE_GAP = 30;
  const HAIRLINE_MIN = 56;
  const LS = {
    settings: 'fajr.settings.v1',
    schedule: 'fajr.schedule.v1',
    scheduleMeta: 'fajr.schedule-meta.v1',
    backup: 'fajr.schedule-backup.v1',
    subjects: 'fajr.subjects.v1',
  };
  const MAX_IMPORT_BYTES = 20 * 1024 * 1024;

  const REMOTE = {
    id: '1ri8oWplcFZR_-DQxa0idv3DOBlYcPS7-aP7HfpK2xkM',
    sheet: 'الورقة العلمية - درس الفجر',
    label: 'Google Sheets',
  };

  // Exact plate geometry for rebuilt/custom book titles.
  const PLATE = {
    tafsir: {
      pill: { x: 431, y: 517, w: 306, h: 110, r: 32, size: 64.368, baseline: 596.16 },
      label: { right: 1528, baseline: 609.38, size: 73.5 },
      title: { right: 1528, center: 717.5, size: 114.66, maxWidth: 1128 },
      topLine: { x1: 766, x2: 1248, y: 588 },
      bottomLine: { x1: 766, x2: 1189, y: 867 },
      datePill: { x: 431, y: 820, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 820, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 880.71 },
      lesson: { x: 1384.84, y: 878.84, size: 48.72 },
    },
    term: {
      pill: { x: 431, y: 514, w: 470, h: 116, r: 32, size: 67.104, baseline: 597.2 },
      label: { right: 1574, baseline: 610.97, size: 76.86 },
      title: { right: 1574, center: 709, size: 78.54, maxWidth: 1160 },
      topLine: { x1: 913, x2: 1282, y: 589 },
      bottomLine: { x1: 766, x2: 1189, y: 821 },
      datePill: { x: 431, y: 774, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 774, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 836.31 },
      lesson: { x: 1392.39, y: 833.56, size: 47.472 },
    },
    fikh: {
      pill: { x: 431, y: 517, w: 267, h: 110, r: 32, size: 64.368, baseline: 596.16 },
      label: { right: 1528, baseline: 609.38, size: 73.5 },
      title: { right: 1528, center: 695.5, size: 83.52, maxWidth: 1128 },
      topLine: { x1: 727, x2: 1248, y: 588 },
      bottomLine: { x1: 766, x2: 1189, y: 816 },
      datePill: { x: 431, y: 769, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 769, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 829.71 },
      lesson: { x: 1376.96, y: 829.71, size: 52.512 },
    },
    hadith: {
      pill: { x: 431, y: 517, w: 267, h: 110, r: 32, size: 64.368, baseline: 596.16 },
      label: { right: 1528, baseline: 609.38, size: 73.5 },
      title: { right: 1527, center: 710, size: 80.112, maxWidth: 1128 },
      topLine: { x1: 727, x2: 1248, y: 588 },
      bottomLine: { x1: 766, x2: 1189, y: 827 },
      datePill: { x: 431, y: 780, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 780, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 840.71 },
      lesson: { x: 1401.04, y: 838.88, size: 44.496 },
    },
    sufi: {
      pill: { x: 431, y: 517, w: 267, h: 110, r: 32, size: 64.368, baseline: 596.16 },
      label: { right: 1528, baseline: 609.38, size: 73.5 },
      title: { right: 1527, center: 706.5, size: 83.136, maxWidth: 1128 },
      topLine: { x1: 727, x2: 1248, y: 588 },
      bottomLine: { x1: 766, x2: 1189, y: 837 },
      datePill: { x: 431, y: 790, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 790, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 850.71 },
      lesson: { x: 1376.96, y: 850.71, size: 52.512 },
    },
    nahw: {
      pill: { x: 431, y: 508, w: 267, h: 110, r: 32, size: 64.368, baseline: 587.16 },
      label: { right: 1528, baseline: 600.38, size: 73.5 },
      title: { right: 1522, center: 703, size: 90.384, maxWidth: 1128 },
      topLine: { x1: 727, x2: 1248, y: 589 },
      bottomLine: { x1: 766, x2: 1189, y: 837 },
      datePill: { x: 431, y: 789, w: 292, h: 90, r: 32 },
      lessonPill: { x: 1188, y: 789, w: 396, h: 90, r: 32 },
      date: { x: 576.96, y: 850.71 },
      lesson: { x: 1376.96, y: 850.71, size: 52.512 },
    },
  };

  const SUBJECT_HEADERS = {
    tafsir: 'التفسير',
    hadith: 'الحديث',
    fikh: 'الفقه',
    term: 'مصطلح الحديث',
    sufi: 'التصوف',
    nahw: 'النحو',
  };

  /* ------------------------------------------------------------------ */
  /* State                                                              */
  /* ------------------------------------------------------------------ */

  const state = {
    date: todayISO(),
    uniform: '1',
    numbers: Object.fromEntries(SUBJECTS.map((s) => [s.key, '1'])),
    enabled: Object.fromEntries(SUBJECTS.map((s) => [s.key, true])),
    books: Object.fromEntries(SUBJECTS.map((s) => [s.key, ''])),
    customSubjects: [],
    schedule: [],
    scheduleMeta: { count: 0, source: '' },
    remoteEntries: null,
    remoteStatus: 'idle',
    view: 'preview',
    search: '',
    showEmptyDays: false,
    importPending: null,
    importMerge: false,
    undo: null,
    editingDate: null,
    templatePreviewTimer: null,
    assetsReady: false,
    lightboxItems: [],
    lightboxIndex: 0,
    savingTimer: null,
    previewTimer: null,
    localSaveTimer: null,
    daySaveTimer: null,
    userTouched: false,
  };

  const thumbs = {};
  const fullThumbs = {};
  let fullBase = null;
  let fullLoadPromise = null;
  const els = {};

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                      */
  /* ------------------------------------------------------------------ */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function pad2(n) { return String(n).padStart(2, '0'); }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function isoParts(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  }

  function formatDate(iso) {
    const p = isoParts(iso);
    return p ? `${p.d}-${p.m}-${p.y}` : '—';
  }

  function isolateLTR(text) {
    return `\u2066${text}\u2069`;
  }

  function dateFromISO(iso) {
    const p = isoParts(iso);
    return p ? new Date(p.y, p.m - 1, p.d) : null;
  }

  function weekdayName(iso) {
    const d = dateFromISO(iso);
    if (!d) return '';
    try {
      return new Intl.DateTimeFormat('ar', { weekday: 'long' }).format(d);
    } catch {
      return '';
    }
  }

  function longDate(iso) {
    const d = dateFromISO(iso);
    if (!d) return '';
    try {
      return new Intl.DateTimeFormat('ar-DZ', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch {
      return formatDate(iso);
    }
  }

  function clampNumber(value, min = 0, max = 9999) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.max(min, Math.min(max, Math.trunc(n)));
  }

  function parseDigits(value) {
    const arabic = '٠١٢٣٤٥٦٧٨٩';
    const persian = '۰۱۲۳۴۵۶۷۸۹';
    return String(value ?? '')
      .replace(/[٠-٩]/g, (c) => String(arabic.indexOf(c)))
      .replace(/[۰-۹]/g, (c) => String(persian.indexOf(c)))
      .replace(/[,\s]/g, '')
      .trim();
  }

  function normalizeHeader(value) {
    return String(value ?? '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeText(value) {
    return normalizeHeader(value).toLowerCase();
  }

  function normalizeBook(value) {
    return normalizeHeader(value)
      .replace(/^كتاب\s+/i, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function bookMatches(subject, book) {
    if (!subject || !subject.book || !book) return false;
    return normalizeBook(subject.book) === normalizeBook(book);
  }

  function subjectByKey(key) {
    return SUBJECTS.find((s) => s.key === key) || null;
  }

  function activeBook(subject) {
    if (!subject) return '';
    const bookLink = linkTarget(subject, 'book');
    if (bookLink) {
      const dayBook = state.books[bookLink.key];
      const live = dayBook && String(dayBook).trim();
      if (live) return live;
      return bookLink.book || subject.book;
    }
    const custom = state.books[subject.key];
    return custom && String(custom).trim() ? String(custom).trim() : subject.book;
  }

  function linkTarget(subject, field) {
    if (!subject || !subject.custom) return null;
    const key = field === 'book' ? subject.linkBook : subject.linkNumber;
    if (!key || key === subject.key) return null;
    const target = subjectByKey(key);
    return target && !target.custom ? target : null;
  }

  function subjectNumber(subject) {
    if (!subject) return '';
    const target = linkTarget(subject, 'number');
    const raw = target ? state.numbers[target.key] : state.numbers[subject.key];
    return raw === '' || raw == null ? '' : String(raw);
  }

  function subjectIsOn(subject) {
    if (!subject) return false;
    const number = subjectNumber(subject);
    if (number === '') return false;
    const target = linkTarget(subject, 'number');
    if (target) return !!state.enabled[target.key];
    return !!state.enabled[subject.key];
  }

  function entryLesson(entry, subject) {
    if (!entry || !entry.lessons || !subject) return null;
    const target = linkTarget(subject, 'number');
    const value = entry.lessons[target ? target.key : subject.key];
    return value == null || value === '' ? null : value;
  }

  function entryBook(entry, subject) {
    if (!entry || !subject) return '';
    const target = linkTarget(subject, 'book');
    const key = target ? target.key : subject.key;
    return entry.books && entry.books[key] ? String(entry.books[key]) : '';
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // A short gold hairline that never touches the elements it separates.
  function drawHairline(ctx, x1, x2, y) {
    const width = x2 - x1;
    if (!(width >= 8)) return;
    ctx.fillStyle = 'rgba(191,163,90,.60)';
    ctx.fillRect(x1, y, width, 4);
  }

  function safeLocalStorageGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function safeLocalStorageSet(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }

  function safeLocalStorageRemove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }

  function readJSON(key, fallback) {
    const raw = safeLocalStorageGet(key);
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch { return fallback; }
  }

  function writeJSON(key, value) {
    return safeLocalStorageSet(key, JSON.stringify(value));
  }

  function debounce(fn, wait) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  function blobToUint8(blob) {
    if (blob.arrayBuffer) return blob.arrayBuffer().then((b) => new Uint8Array(b));
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`تعذّر تحميل ${src}`));
      document.head.appendChild(script);
    });
  }

  function sanitizeFileName(name) {
    return String(name).replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim();
  }

  /* ------------------------------------------------------------------ */
  /* DOM cache                                                          */
  /* ------------------------------------------------------------------ */

  function cacheDOM() {
    const ids = {
      saveState: 'saveState',
      dateInput: 'dateInput',
      dayLabel: 'dayLabel',
      uniformNum: 'uniformNum',
      scheduleSync: 'scheduleSync',
      scheduleSyncText: 'scheduleSyncText',
      btnSyncAgain: 'btnSyncAgain',
      subjectList: 'subjectList',
      btnSelectAll: 'btnSelectAll',
      btnClearAll: 'btnClearAll',
      customTemplatesMeta: 'customTemplatesMeta',
      btnAddTemplate: 'btnAddTemplate',
      btnDownloadTemplate: 'btnDownloadTemplate',
      scheduleTitle: 'scheduleTitle',
      scheduleMeta: 'scheduleMeta',
      btnOpenSchedule: 'btnOpenSchedule',
      btnImport: 'btnImport',
      btnImportTop: 'btnImportTop',
      btnExportAll: 'btnExportAll',
      btnExportDay: 'btnExportDay',
      exportCount: 'exportCount',
      headDate: 'headDate',
      headCount: 'headCount',
      tabScheduleCount: 'tabScheduleCount',
      previewGrid: 'previewGrid',
      previewEmpty: 'previewEmpty',
      previewLoading: 'previewLoading',
      previewStatus: 'previewStatus',
      btnPreviewSelectAll: 'btnPreviewSelectAll',
      btnPreviewClear: 'btnPreviewClear',
      btnEmptySelectAll: 'btnEmptySelectAll',
      viewPreview: 'viewPreview',
      viewSchedule: 'viewSchedule',
      scheduleSearch: 'scheduleSearch',
      showEmptyDays: 'showEmptyDays',
      btnToday: 'btnToday',
      btnSyncRemote: 'btnSyncRemote',
      btnSyncRemoteSide: 'btnSyncRemoteSide',
      btnAddDay: 'btnAddDay',
      btnExportSelectedDay: 'btnExportSelectedDay',
      scheduleBody: 'scheduleBody',
      scheduleTable: 'scheduleTable',
      scheduleHeadRow: 'scheduleHeadRow',
      scheduleEmpty: 'scheduleEmpty',
      btnEmptyImport: 'btnEmptyImport',
      btnRestoreDefault: 'btnRestoreDefault',
      dayModal: 'dayModal',
      dayTitle: 'dayTitle',
      daySubtitle: 'daySubtitle',
      dayDate: 'dayDate',
      dayNo: 'dayNo',
      daySubjects: 'daySubjects',
      dayNote: 'dayNote',
      dayError: 'dayError',
      btnSaveDay: 'btnSaveDay',
      btnResetDay: 'btnResetDay',
      templateModal: 'templateModal',
      templateName: 'templateName',
      templateBook: 'templateBook',
      templateLinkNumber: 'templateLinkNumber',
      templateLinkBook: 'templateLinkBook',
      templatePreview: 'templatePreview',
      templateError: 'templateError',
      btnSaveTemplate: 'btnSaveTemplate',
      btnTemplateExcel: 'btnTemplateExcel',
      importModal: 'importModal',
      dropzone: 'dropzone',
      fileInput: 'fileInput',
      importResult: 'importResult',
      importResultIcon: 'importResultIcon',
      importFileName: 'importFileName',
      importFileMeta: 'importFileMeta',
      importStats: 'importStats',
      importPreview: 'importPreview',
      mergeSchedule: 'mergeSchedule',
      btnTemplate: 'btnTemplate',
      btnConfirmImport: 'btnConfirmImport',
      lightbox: 'lightbox',
      lightboxCanvas: 'lightboxCanvas',
      lightboxSubject: 'lightboxSubject',
      lightboxTitle: 'lightboxTitle',
      lightboxLesson: 'lightboxLesson',
      lightboxDate: 'lightboxDate',
      lightboxPrev: 'lightboxPrev',
      lightboxNext: 'lightboxNext',
      lightboxDownload: 'lightboxDownload',
      toasts: 'toasts',
      exportOverlay: 'exportOverlay',
      exportOverlayTitle: 'exportOverlayTitle',
      exportOverlayMeta: 'exportOverlayMeta',
      exportProgressBar: 'exportProgressBar',
    };
    for (const [name, id] of Object.entries(ids)) els[name] = document.getElementById(id);
    els.tabs = $$('.tab');
    els.sidebar = $('.sidebar');
  }

  /* ------------------------------------------------------------------ */
  /* Assets                                                             */
  /* ------------------------------------------------------------------ */

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`تعذّر تحميل ${src}`));
      img.src = src;
    });
  }

  async function initAssets() {
    try {
      if (document.fonts && document.fonts.load) {
        await Promise.allSettled([
          document.fonts.load(`400 52px ${FONT_FAMILY}`),
          document.fonts.load('400 16px "Hacen Algeria"'),
          document.fonts.load('700 16px "Hacen Algeria Bd"'),
        ]);
      }
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch { /* fonts are best-effort */ }

    // file:// uses the embedded data URLs (never tainted canvas).
    // HTTP(S) loads small preview plates first and the full plates in the background.
    const useEmbedded = location.protocol === 'file:';
    if (useEmbedded && !window.FAJR_THUMBS) {
      try {
        await loadScript('assets/js/thumbs-data.js');
      } catch { /* fall back to file paths below */ }
    }

    const builtIns = SUBJECTS.filter((s) => !s.custom);

    // Show the shell immediately; each visible card fills in as its plate arrives.
    state.assetsReady = true;
    renderPreview();

    let failures = 0;
    const previewJobs = builtIns.map((subject) => {
      const embedded = useEmbedded && window.FAJR_THUMBS && window.FAJR_THUMBS[subject.key];
      const source = embedded || (useEmbedded
        ? `assets/thumbs/${subject.key}.webp`
        : `assets/thumbs/preview/${subject.key}.webp`);
      return loadImage(source)
        .then((img) => {
          thumbs[subject.key] = img;
          if (useEmbedded) fullThumbs[subject.key] = img;
          schedulePreview();
        })
        .catch(() => { failures += 1; });
    });

    const baseEmbedded = useEmbedded && window.FAJR_THUMBS && window.FAJR_THUMBS.__base;
    const baseSource = baseEmbedded || (useEmbedded ? 'assets/bg.webp' : 'assets/bg-preview.webp');
    previewJobs.push(
      loadImage(baseSource)
        .then((img) => {
          thumbs.__base = img;
          if (useEmbedded) fullBase = img;
          schedulePreview();
        })
        .catch(() => { failures += 1; })
    );

    Promise.allSettled(previewJobs).then(() => {
      if (failures) {
        showToast('تعذّر تحميل بعض القوالب', 'أعد فتح الموقع أو تأكد من وجود مجلد assets.', 'error');
      }
      if (!useEmbedded) ensureFullAssets().catch(() => {});
    });
  }

  async function ensureFullAssets() {
    const builtIns = SUBJECTS.filter((s) => !s.custom);
    const missing = builtIns.filter((s) => !fullThumbs[s.key]);
    if (!missing.length && fullBase) return;
    if (fullLoadPromise) return fullLoadPromise;
    fullLoadPromise = (async () => {
      const useEmbedded = location.protocol === 'file:' && window.FAJR_THUMBS;
      if (useEmbedded) {
        for (const s of builtIns) if (thumbs[s.key]) fullThumbs[s.key] = thumbs[s.key];
        if (thumbs.__base) fullBase = thumbs.__base;
        return;
      }
      await Promise.allSettled(missing.map(async (s) => {
        try {
          fullThumbs[s.key] = await loadImage(`assets/thumbs/${s.key}.webp`);
        } catch { /* keep the preview fallback */ }
      }));
      if (!fullBase) {
        try { fullBase = await loadImage('assets/bg.webp'); } catch { /* ignore */ }
      }
    })();
    try {
      await fullLoadPromise;
    } finally {
      fullLoadPromise = null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Canvas rendering                                                   */
  /* ------------------------------------------------------------------ */

  function drawThumb(canvas, subject, lessonNumber, dateISO, scale = 0.5, bookTitle = '') {
    const shownBook = (bookTitle && String(bookTitle).trim()) || subject.book;
    const useStaticPlate = !subject.custom && thumbs[subject.key] && bookMatches(subject, shownBook);
    if (useStaticPlate) {
      const img = (scale >= 1 && fullThumbs[subject.key]) || thumbs[subject.key];
      const layout = LAYOUT[subject.key];
      if (!img || !layout) return;
      const ctx = canvas.getContext('2d');
      const w = 1920;
      const h = 1080;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `400 ${DATE_FONT_SIZE}px ${FONT_FAMILY}`;
      ctx.fillText(formatDate(dateISO), layout.date.x, layout.date.y);
      ctx.font = `400 ${layout.lesson.size}px ${FONT_FAMILY}`;
      ctx.fillText(`الدرس : (${lessonNumber})`, layout.lesson.x, layout.lesson.y);
      return;
    }
    drawGenericPlate(canvas, subject, lessonNumber, dateISO, shownBook, scale);
  }

  function drawGenericPlate(canvas, subject, lessonNumber, dateISO, bookTitle, scale = 0.5) {
    const base = PLATE[subject.key] || PLATE.tafsir;
    const plate = {
      pill: { ...base.pill },
      label: { ...base.label },
      title: { ...base.title },
      topLine: { ...base.topLine },
      bottomLine: { ...base.bottomLine },
      datePill: { ...base.datePill },
      lessonPill: { ...base.lessonPill },
      date: { ...base.date },
      lesson: { ...base.lesson },
    };
    const w = 1920;
    const h = 1080;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (thumbs.__base) {
      const baseImg = (scale >= 1 && fullBase) || thumbs.__base;
      ctx.drawImage(baseImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#efe7d5';
      ctx.fillRect(0, 0, w, h);
    }

    // Measure where the "درس مادّة" label starts so the hairline can stop
    // before it with a real safety gap (never under the text).
    ctx.font = `400 ${plate.label.size}px ${FONT_FAMILY}`;
    const labelText = 'درس مادّة';
    const labelLeft = plate.label.right - ctx.measureText(labelText).width;

    if (!PLATE[subject.key]) {
      ctx.font = `400 ${plate.pill.size}px ${FONT_FAMILY}`;
      const textWidth = ctx.measureText(subject.name).width;
      const maxPillW = Math.min(
        720,
        labelLeft - plate.pill.x - HAIRLINE_GAP * 2 - HAIRLINE_MIN
      );
      plate.pill.w = Math.max(267, textWidth + 110);
      if (plate.pill.w > maxPillW) {
        plate.pill.size *= Math.max(0.42, maxPillW / plate.pill.w);
        plate.pill.w = Math.max(220, maxPillW);
        // Keep the name vertically centred after the font shrink.
        plate.pill.baseline = plate.pill.y + plate.pill.h / 2 + plate.pill.size * 0.373;
      }
    }

    // Subject pill
    roundRectPath(ctx, plate.pill.x, plate.pill.y, plate.pill.w, plate.pill.h, plate.pill.r);
    ctx.fillStyle = '#BFA35A';
    ctx.fill();

    // Top hairline: pill edge → before the label, with an equal safety gap.
    drawHairline(
      ctx,
      plate.pill.x + plate.pill.w + HAIRLINE_GAP,
      labelLeft - HAIRLINE_GAP,
      plate.topLine.y
    );

    // Subject name
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `400 ${plate.pill.size}px ${FONT_FAMILY}`;
    ctx.fillText(
      subject.name,
      plate.pill.x + plate.pill.w / 2,
      plate.pill.baseline,
      Math.max(80, plate.pill.w - 34)
    );

    // "درس مادّة"
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F7C5A';
    ctx.font = `400 ${plate.label.size}px ${FONT_FAMILY}`;
    ctx.fillText(labelText, plate.label.right, plate.label.baseline);

    // Book title, centred on the plate and fitted to the safe width.
    ctx.font = `400 100px ${FONT_FAMILY}`;
    const measured100 = ctx.measureText(bookTitle || '').width || 1;
    let titleSize = Math.min(plate.title.size, (plate.title.maxWidth * 100) / measured100);
    titleSize = Math.max(36, titleSize);
    ctx.font = `400 ${titleSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F7C5A';
    const titleBaseline = plate.title.center + titleSize * 0.336;
    ctx.fillText(bookTitle || '', w / 2, titleBaseline, plate.title.maxWidth);

    // Gold date / lesson pills
    roundRectPath(ctx, plate.datePill.x, plate.datePill.y, plate.datePill.w, plate.datePill.h, plate.datePill.r);
    ctx.fillStyle = '#C9AC5F';
    ctx.fill();
    roundRectPath(ctx, plate.lessonPill.x, plate.lessonPill.y, plate.lessonPill.w, plate.lessonPill.h, plate.lessonPill.r);
    ctx.fill();

    // Hairline between the date and lesson pills, inset from both pills.
    drawHairline(
      ctx,
      plate.datePill.x + plate.datePill.w + HAIRLINE_GAP,
      plate.lessonPill.x - HAIRLINE_GAP,
      plate.bottomLine.y
    );

    // Date
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `400 ${DATE_FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.fillText(formatDate(dateISO), plate.date.x, plate.date.y);

    // Lesson
    ctx.font = `400 ${plate.lesson.size}px ${FONT_FAMILY}`;
    ctx.fillText(`الدرس : (${lessonNumber})`, plate.lesson.x, plate.lesson.y);
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('تعذّر إنشاء صورة PNG'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Subject state helpers                                              */
  /* ------------------------------------------------------------------ */

  function visibleSubjects() {
    return SUBJECTS
      .filter((s) => subjectIsOn(s))
      .map((s) => ({ subject: s, number: subjectNumber(s), book: activeBook(s) }));
  }

  function computeUniform() {
    const nums = SUBJECTS
      .filter((s) => subjectIsOn(s))
      .map((s) => subjectNumber(s));
    if (!nums.length) return '';
    return nums.every((n) => n === nums[0]) ? nums[0] : '';
  }

  function findEntry(iso) {
    if (!state.schedule || !state.schedule.length) return null;
    return state.schedule.find((e) => e.date === iso) || null;
  }

  function hasLessons(entry) {
    if (!entry || !entry.lessons) return false;
    return SUBJECTS.some((s) => {
      const v = entry.lessons[s.key];
      return v != null && v !== '' && Number.isFinite(Number(v));
    });
  }

  function applyScheduleEntry(entry, notify = false) {
    if (!entry) {
      els.scheduleSync.hidden = true;
      state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, '']));
      return false;
    }
    let visible = 0;
    for (const s of SUBJECTS) {
      state.books[s.key] = entry.books && entry.books[s.key] ? String(entry.books[s.key]) : '';
      // A template linked to another field always mirrors that field; never store its own copy.
      if (linkTarget(s, 'number')) continue;
      const raw = entry.lessons ? entry.lessons[s.key] : null;
      const n = raw == null || raw === '' ? null : Number(raw);
      if (n != null && Number.isFinite(n) && n >= 0) {
        state.numbers[s.key] = String(Math.trunc(n));
        state.enabled[s.key] = true;
        visible += 1;
      } else {
        state.numbers[s.key] = '';
        state.enabled[s.key] = false;
      }
    }
    state.uniform = computeUniform();
    els.scheduleSync.hidden = false;
    els.scheduleSyncText.textContent = entry.note
      ? entry.note
      : `أرقام يوم ${isolateLTR(formatDate(entry.date))} من الجدول الزمني`;
    if (notify && visible === 0) {
      showToast('لا يوجد درس مسجّل', entry.note || `لا توجد دروس في ${formatDate(entry.date)}.`, 'gold');
    }
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* UI: header / subjects / counters                                   */
  /* ------------------------------------------------------------------ */

  function setSaveState(mode) {
    if (!els.saveState) return;
    els.saveState.classList.toggle('is-saving', mode === 'saving');
    els.saveState.classList.toggle('is-error', mode === 'error');
    const label = els.saveState.querySelector('span:last-child');
    if (label) {
      label.textContent = mode === 'saving' ? 'جارٍ الحفظ…' : mode === 'error' ? 'تعذّر الحفظ' : 'محفوظ في المتصفح';
    }
  }

  function saveSettingsSoon() {
    setSaveState('saving');
    clearTimeout(state.savingTimer);
    state.savingTimer = setTimeout(() => {
      const ok = writeJSON(LS.settings, {
        date: state.date,
        uniform: state.uniform,
        numbers: state.numbers,
        enabled: state.enabled,
        books: state.books,
      });
      setSaveState(ok ? 'saved' : 'error');
      if (!ok) showToast('تعذّر الحفظ في المتصفح', 'قد تكون مساحة التخزين ممتلئة.', 'error');
    }, 220);
  }

  function markUserTouched() {
    state.userTouched = true;
  }

  function saveCurrentDayToScheduleSoon() {
    const targetDate = state.date;
    const snapshotNumbers = { ...state.numbers };
    const snapshotEnabled = { ...state.enabled };
    const snapshotBooks = { ...state.books };
    clearTimeout(state.localSaveTimer);
    state.localSaveTimer = setTimeout(() => {
      const entry = findEntry(targetDate);
      if (!entry) return;
      const lessons = {};
      const books = {};
      for (const s of SUBJECTS) {
        if (linkTarget(s, 'number')) {
          lessons[s.key] = null;
          books[s.key] = '';
          continue;
        }
        const enabled = !!snapshotEnabled[s.key];
        const n = snapshotNumbers[s.key];
        lessons[s.key] = enabled && n !== '' && n != null ? Number(n) : null;
        books[s.key] = snapshotBooks[s.key] ? String(snapshotBooks[s.key]) : '';
      }
      entry.lessons = lessons;
      entry.books = books;
      entry.origin = 'local';
      entry.updatedAt = new Date().toISOString();
      writeJSON(LS.schedule, state.schedule);
      renderScheduleSummary();
      if (state.view === 'schedule') renderScheduleTable();
    }, 650);
  }

  function renderHeader() {
    const visible = visibleSubjects().length;
    const entry = findEntry(state.date);
    const weekday = weekdayName(state.date);
    const long = longDate(state.date);
    els.dateInput.value = state.date;
    els.dayLabel.textContent = [weekday, long].filter(Boolean).join(' • ') + (entry && entry.dayNo ? ` • يوم ${entry.dayNo}` : '');
    els.headDate.querySelector('span').textContent = formatDate(state.date);
    els.headCount.textContent = String(visible);
    els.exportCount.textContent = String(visible);
    els.btnExportAll.disabled = visible === 0;
    els.previewStatus.textContent = visible ? `معاينة حية • ${visible} ثمبنيلات` : 'لا توجد مواد مختارة';
    els.tabScheduleCount.textContent = String(state.schedule.length);
    const uniformValue = state.uniform === '' ? '' : String(state.uniform);
    if (els.uniformNum.value !== uniformValue) els.uniformNum.value = uniformValue;
    els.uniformNum.placeholder = state.uniform === '' ? 'متعدد' : '—';
  }

  function renderSubjectList() {
    const frag = document.createDocumentFragment();
    for (const s of SUBJECTS) {
      const row = document.createElement('div');
      row.className = 'subject-row' + (s.custom ? ' is-custom' : '');
      row.dataset.key = s.key;

      const numberLink = linkTarget(s, 'number');
      const bookLink = linkTarget(s, 'book');

      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = numberLink ? !!state.enabled[numberLink.key] : !!state.enabled[s.key];
      check.disabled = !!numberLink;
      check.setAttribute('aria-label', `تضمين مادة ${s.name}`);
      if (numberLink) check.title = `مرتبط برقم درس ${numberLink.name}`;
      check.addEventListener('change', () => {
        markUserTouched();
        state.enabled[s.key] = check.checked;
        if (check.checked && (state.numbers[s.key] === '' || state.numbers[s.key] == null)) {
          state.numbers[s.key] = state.uniform || '1';
        }
        state.uniform = computeUniform();
        syncSubjectList();
        renderHeader();
        schedulePreview();
        saveSettingsSoon();
        saveCurrentDayToScheduleSoon();
      });

      const text = document.createElement('div');
      text.className = 'subject-row__text';
      const name = document.createElement('span');
      name.className = 'subject-row__name';
      name.textContent = s.name;
      const book = document.createElement('span');
      book.className = 'subject-row__book';
      book.textContent = activeBook(s);
      text.append(name, book);
      if (numberLink || bookLink) {
        const link = document.createElement('span');
        link.className = 'subject-row__link';
        const parts = [];
        if (numberLink) parts.push(`رقم: ${numberLink.name}`);
        if (bookLink) parts.push(`كتاب: ${bookLink.name}`);
        link.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-link"/></svg>';
        link.appendChild(document.createTextNode(parts.join(' • ')));
        link.title = 'مرتبط بالجدول — يتزامن تلقائيًا';
        text.appendChild(link);
      }

      const num = document.createElement('input');
      num.type = 'number';
      num.min = '0';
      num.max = '9999';
      num.inputMode = 'numeric';
      num.className = 'subject-row__num';
      num.value = subjectNumber(s) || '';
      num.disabled = !!numberLink;
      num.setAttribute('aria-label', `رقم درس ${s.name}`);
      if (numberLink) {
        num.title = `يأتي رقم الدرس من ${numberLink.name}`;
        num.setAttribute('aria-readonly', 'true');
      }
      num.addEventListener('input', () => {
        if (numberLink) return;
        const cleaned = num.value === '' ? '' : clampNumber(num.value, 0, 9999);
        if (cleaned === null && num.value !== '') return;
        markUserTouched();
        state.numbers[s.key] = cleaned === '' ? '' : String(cleaned);
        if (cleaned !== '') state.enabled[s.key] = true;
        state.uniform = computeUniform();
        syncSubjectList();
        renderHeader();
        schedulePreview();
        saveSettingsSoon();
        saveCurrentDayToScheduleSoon();
      });
      num.addEventListener('blur', () => {
        if (num.value === '' && state.enabled[s.key]) {
          // Keep it enabled but empty; the card will be hidden until a number is entered.
          schedulePreview();
        }
      });

      row.append(check, text, num);
      if (s.custom) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'subject-row__del';
        del.setAttribute('aria-label', `حذف قالب ${s.name}`);
        del.title = 'حذف القالب';
        del.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-trash"/></svg>';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCustomSubject(s.key);
        });
        row.appendChild(del);
      }
      frag.appendChild(row);
    }
    els.subjectList.replaceChildren(frag);
    syncSubjectList();
  }

  function syncSubjectList() {
    for (const row of $$('.subject-row', els.subjectList)) {
      const key = row.dataset.key;
      const subject = subjectByKey(key);
      const check = $('input[type="checkbox"]', row);
      const num = $('input[type="number"]', row);
      const bookEl = $('.subject-row__book', row);
      const numberLink = subject && linkTarget(subject, 'number');
      const on = subject ? subjectIsOn(subject) : false;
      row.classList.toggle('is-on', on);
      const checked = numberLink ? !!state.enabled[numberLink.key] : !!state.enabled[key];
      if (check.checked !== checked) check.checked = checked;
      if (check.disabled !== !!numberLink) check.disabled = !!numberLink;
      const value = subject ? subjectNumber(subject) : '';
      if (num.value !== value) num.value = value;
      num.placeholder = numberLink ? '' : '—';
      if (num.disabled !== !!numberLink) num.disabled = !!numberLink;
      if (subject && bookEl) bookEl.textContent = activeBook(subject);
    }
  }

  function renderScheduleSummary() {
    const meta = state.scheduleMeta || {};
    const count = state.schedule.length;
    const localCount = state.schedule.filter((e) => e.origin === 'local' || e.origin === 'import').length;
    els.scheduleTitle.textContent = count ? 'الجدول الزمني' : 'لا يوجد جدول بعد';
    els.scheduleMeta.replaceChildren();
    if (count) {
      const source = meta.source && meta.source.includes('مضمّن')
        ? 'نسخة مضمّنة'
        : meta.source && meta.source !== 'Google Sheets'
          ? meta.source
          : 'Google Sheets';
      els.scheduleMeta.appendChild(document.createTextNode(`${count} يومًا • ${source}`));
      if (meta.lastSync) {
        const time = new Date(meta.lastSync);
        if (!Number.isNaN(time.getTime())) {
          const hh = String(time.getHours()).padStart(2, '0');
          const mm = String(time.getMinutes()).padStart(2, '0');
          els.scheduleMeta.appendChild(document.createTextNode(` • ${hh}:${mm}`));
        }
      }
      if (localCount) {
        els.scheduleMeta.appendChild(document.createTextNode(` • ${localCount} تعديل محلي`));
      }
      if (state.remoteStatus === 'syncing') {
        els.scheduleMeta.appendChild(document.createTextNode(' • جارٍ المزامنة…'));
      } else if (state.remoteStatus === 'error') {
        els.scheduleMeta.appendChild(document.createTextNode(' • تعذّر الاتصال'));
      }
    } else {
      els.scheduleMeta.textContent = 'استورد ملف Excel أو استخدم الجدول المضمّن.';
    }
    els.btnExportDay.hidden = true;
    renderCustomTemplatesMeta();
  }

  function renderCustomTemplatesMeta() {
    if (!els.customTemplatesMeta) return;
    const customs = SUBJECTS.filter((s) => s.custom);
    const count = customs.length;
    const linked = customs.filter((s) => s.linkNumber || s.linkBook).length;
    els.customTemplatesMeta.textContent = count
      ? `${count} قالب مخصص${linked ? ` • ${linked} مرتبط بالجدول` : ''} • يظهر في المواد وفي قالب Excel`
      : 'أضف مادة جديدة واسم كتابها.';
  }

  /* ------------------------------------------------------------------ */
  /* Custom templates                                                   */
  /* ------------------------------------------------------------------ */

  function validLinkKey(raw, selfKey) {
    if (!raw || raw === selfKey) return '';
    const target = subjectByKey(String(raw));
    return target && !target.custom ? target.key : '';
  }

  function loadCustomSubjects() {
    const saved = readJSON(LS.subjects, []);
    if (!Array.isArray(saved)) return;
    for (const item of saved) {
      if (!item || !item.name) continue;
      const name = String(item.name).trim();
      const book = String(item.book || '').trim();
      const linkNumberKey = validLinkKey(item.linkNumber, item.key);
      const linkBookKey = validLinkKey(item.linkBook, item.key);
      if (!name || (!book && !linkBookKey)) continue;
      if (SUBJECTS.some((s) => normalizeText(s.name) === normalizeText(name))) continue;
      const key = item.key && !SUBJECTS.some((s) => s.key === item.key)
        ? item.key
        : `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const subject = {
        key,
        name,
        book: book || subjectByKey(linkBookKey).book,
        custom: true,
        linkNumber: linkNumberKey,
        linkBook: linkBookKey,
      };
      SUBJECTS.push(subject);
      SUBJECT_HEADERS[key] = name;
      state.customSubjects.push(subject);
      state.numbers[key] = state.numbers[key] ?? '1';
      state.enabled[key] = state.enabled[key] !== false;
      state.books[key] = state.books[key] ?? '';
    }
  }

  function saveCustomSubjects() {
    const list = SUBJECTS.filter((s) => s.custom).map((s) => ({
      key: s.key,
      name: s.name,
      book: s.book,
      linkNumber: s.linkNumber || '',
      linkBook: s.linkBook || '',
    }));
    writeJSON(LS.subjects, list);
  }

  function addCustomSubject(name, book, linkNumber = '', linkBook = '') {
    const cleanName = String(name || '').trim();
    const bookKey = validLinkKey(linkBook, '');
    const cleanBook = String(book || '').trim() || (bookKey ? subjectByKey(bookKey).book : '');
    if (!cleanName) return { error: 'اكتب اسم المادة أولًا.' };
    if (!cleanBook) return { error: 'اكتب اسم الكتاب أو اربطه بحقل من الجدول.' };
    if (SUBJECTS.some((s) => normalizeText(s.name) === normalizeText(cleanName))) {
      return { error: 'توجد مادة بهذا الاسم بالفعل. اختر اسمًا مختلفًا.' };
    }
    const key = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const subject = {
      key,
      name: cleanName,
      book: cleanBook,
      custom: true,
      linkNumber: validLinkKey(linkNumber, key),
      linkBook: bookKey,
    };
    SUBJECTS.push(subject);
    SUBJECT_HEADERS[key] = cleanName;
    state.customSubjects.push(subject);
    state.numbers[key] = state.uniform || '1';
    state.enabled[key] = true;
    state.books[key] = '';
    saveCustomSubjects();
    saveSettingsSoon();
    renderSubjectList();
    renderScheduleHeader();
    renderScheduleTable();
    renderCustomTemplatesMeta();
    renderHeader();
    schedulePreview();
    saveCurrentDayToScheduleSoon();
    return { subject };
  }

  function deleteCustomSubject(key) {
    const subject = subjectByKey(key);
    if (!subject || !subject.custom) return;
    if (!window.confirm(`حذف قالب «${subject.name}»؟ سيختفي من المواد ومن الجدول المحلي.`)) return;
    const index = SUBJECTS.findIndex((s) => s.key === key);
    if (index !== -1) SUBJECTS.splice(index, 1);
    delete SUBJECT_HEADERS[key];
    delete state.numbers[key];
    delete state.enabled[key];
    delete state.books[key];
    for (const entry of state.schedule) {
      if (entry.lessons) delete entry.lessons[key];
      if (entry.books) delete entry.books[key];
    }
    saveCustomSubjects();
    state.customSubjects = SUBJECTS.filter((s) => s.custom);
    writeJSON(LS.schedule, state.schedule);
    saveSettingsSoon();
    renderSubjectList();
    renderScheduleHeader();
    renderScheduleTable();
    renderCustomTemplatesMeta();
    renderHeader();
    schedulePreview();
    showToast('تم حذف القالب', subject.name, 'gold');
  }

  function fillTemplateLinkOptions() {
    const builtIns = SUBJECTS.filter((s) => !s.custom);
    if (els.templateLinkNumber) {
      const current = els.templateLinkNumber.value;
      const first = els.templateLinkNumber.options[0];
      els.templateLinkNumber.replaceChildren(first);
      for (const s of builtIns) {
        const opt = document.createElement('option');
        opt.value = s.key;
        opt.textContent = `${s.name} — رقم الدرس`;
        els.templateLinkNumber.appendChild(opt);
      }
      els.templateLinkNumber.value = builtIns.some((s) => s.key === current) ? current : '';
    }
    if (els.templateLinkBook) {
      const current = els.templateLinkBook.value;
      const first = els.templateLinkBook.options[0];
      els.templateLinkBook.replaceChildren(first);
      for (const s of builtIns) {
        const opt = document.createElement('option');
        opt.value = s.key;
        opt.textContent = `${s.name} — اسم الكتاب`;
        els.templateLinkBook.appendChild(opt);
      }
      els.templateLinkBook.value = builtIns.some((s) => s.key === current) ? current : '';
    }
  }

  function openTemplateModal() {
    els.templateName.value = '';
    els.templateBook.value = '';
    fillTemplateLinkOptions();
    if (els.templateLinkNumber) els.templateLinkNumber.value = '';
    if (els.templateLinkBook) els.templateLinkBook.value = '';
    els.templateError.hidden = true;
    els.templateModal.hidden = false;
    document.body.style.overflow = 'hidden';
    renderTemplatePreview();
    setTimeout(() => els.templateName.focus(), 60);
  }

  function closeTemplateModal() {
    els.templateModal.hidden = true;
    if (els.lightbox.hidden && els.importModal.hidden && els.dayModal.hidden) document.body.style.overflow = '';
  }

  function renderTemplatePreview() {
    if (!els.templatePreview) return;
    const name = els.templateName.value.trim() || 'اسم المادة';
    const fixedBook = els.templateBook.value.trim() || 'اسم الكتاب';
    const linkNumber = els.templateLinkNumber ? els.templateLinkNumber.value : '';
    const linkBook = els.templateLinkBook ? els.templateLinkBook.value : '';
    const draft = { name, book: fixedBook, custom: true, linkNumber, linkBook };
    const number = subjectNumber(draft) || state.uniform || '1';
    drawGenericPlate(els.templatePreview, draft, number, state.date, activeBook(draft), 0.5);
  }

  function scheduleTemplatePreview() {
    clearTimeout(state.templatePreviewTimer);
    state.templatePreviewTimer = setTimeout(renderTemplatePreview, 90);
  }

  function saveTemplateFromModal(downloadAfter = false) {
    const result = addCustomSubject(
      els.templateName.value,
      els.templateBook.value,
      els.templateLinkNumber ? els.templateLinkNumber.value : '',
      els.templateLinkBook ? els.templateLinkBook.value : ''
    );
    if (result.error) {
      els.templateError.textContent = result.error;
      els.templateError.hidden = false;
      return false;
    }
    els.templateError.hidden = true;
    closeTemplateModal();
    const subject = result.subject;
    const links = [];
    if (subject.linkNumber) links.push(`رقم من ${subjectByKey(subject.linkNumber).name}`);
    if (subject.linkBook) links.push(`كتاب من ${subjectByKey(subject.linkBook).name}`);
    showToast('تمت إضافة القالب', `${subject.name} — ${subject.book}${links.length ? ` • ${links.join(' • ')}` : ''}`, 'success', {
      label: 'تحميل قالب Excel',
      onClick: () => downloadTemplate(),
    });
    if (downloadAfter) downloadTemplate();
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Local day editor                                                   */
  /* ------------------------------------------------------------------ */

  function openDayEditor(dateISO = null, isNew = false) {
    const date = dateISO || todayISO();
    const existing = findEntry(date);
    state.editingDate = date;
    els.dayTitle.textContent = existing ? `تعديل يوم ${isolateLTR(formatDate(date))}` : 'إضافة يوم محلي';
    els.daySubtitle.textContent = existing
      ? 'عدّل أرقام الدروس أو أسماء الكتب. الحقول المرتبطة بالجدول للعرض فقط. الحفظ محلي فقط.'
      : 'أضف يومًا إلى جدولك المحلي. الحقول المرتبطة بالجدول للعرض فقط. الحفظ محلي فقط.';
    els.dayDate.value = date;
    els.dayDate.disabled = !isNew;
    els.dayNo.value = existing && existing.dayNo != null ? String(existing.dayNo) : '';
    els.dayNote.value = existing && existing.note ? existing.note : '';
    els.dayError.hidden = true;
    els.daySubjects.replaceChildren();
    for (const s of SUBJECTS) {
      const row = document.createElement('div');
      row.className = 'day-subject-row';
      row.dataset.key = s.key;
      const numberLink = linkTarget(s, 'number');
      const bookLink = linkTarget(s, 'book');
      const name = document.createElement('span');
      name.className = 'day-subject-row__name';
      name.textContent = s.name;
      const num = document.createElement('input');
      num.type = 'number';
      num.min = '0';
      num.max = '9999';
      num.inputMode = 'numeric';
      num.dataset.role = 'number';
      num.placeholder = '—';
      const linkedNum = numberLink && existing && existing.lessons
        ? existing.lessons[numberLink.key]
        : existing && existing.lessons ? existing.lessons[s.key] : null;
      num.value = linkedNum != null && linkedNum !== '' ? String(linkedNum) : '';
      if (numberLink) {
        num.disabled = true;
        num.title = `مرتبط برقم درس ${numberLink.name}`;
        num.setAttribute('aria-readonly', 'true');
      }
      const book = document.createElement('input');
      book.type = 'text';
      book.dataset.role = 'book';
      book.maxLength = 140;
      book.placeholder = bookLink ? bookLink.book : s.book;
      const linkedBook = bookLink && existing && existing.books
        ? existing.books[bookLink.key]
        : existing && existing.books ? existing.books[s.key] : '';
      book.value = linkedBook && String(linkedBook).trim()
        ? String(linkedBook)
        : bookLink ? bookLink.book : s.book;
      if (bookLink) {
        book.disabled = true;
        book.title = `مرتبط بكتاب ${bookLink.name}`;
        book.setAttribute('aria-readonly', 'true');
      }
      row.append(name, num, book);
      els.daySubjects.appendChild(row);
    }
    els.btnResetDay.hidden = !existing || existing.origin === 'google';
    els.dayModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => (isNew ? els.dayDate : els.daySubjects.querySelector('input') || els.dayDate).focus(), 60);
  }

  function closeDayModal() {
    els.dayModal.hidden = true;
    if (els.lightbox.hidden && els.importModal.hidden && els.templateModal.hidden) document.body.style.overflow = '';
  }

  function saveDayEditor() {
    const date = els.dayDate.value;
    if (!isoParts(date)) {
      els.dayError.textContent = 'اختر تاريخًا صالحًا.';
      els.dayError.hidden = false;
      return;
    }
    const existing = findEntry(date);
    if (els.dayDate.disabled && state.editingDate && state.editingDate !== date) {
      els.dayError.textContent = 'لا يمكن تغيير تاريخ يوم موجود.';
      els.dayError.hidden = false;
      return;
    }
    const lessons = {};
    const books = {};
    for (const row of $$('.day-subject-row', els.daySubjects)) {
      const key = row.dataset.key;
      const subject = subjectByKey(key);
      const num = $('input[data-role="number"]', row);
      const book = $('input[data-role="book"]', row);
      if (subject && linkTarget(subject, 'number')) {
        lessons[key] = null;
        books[key] = '';
        continue;
      }
      const n = num.value === '' ? null : clampNumber(num.value, 0, 9999);
      lessons[key] = n === null || n === undefined ? null : n;
      books[key] = subject && linkTarget(subject, 'book') ? '' : book.value.trim();
    }
    const note = els.dayNote.value.trim();
    const dayNoValue = els.dayNo.value === '' ? null : clampNumber(els.dayNo.value, 0, 9999);
    let entry = existing;
    if (!entry) {
      entry = { date, dayName: weekdayName(date), dayNo: dayNoValue, lessons, books, note, origin: 'local' };
      state.schedule.push(entry);
    } else {
      entry.dayNo = dayNoValue;
      entry.lessons = lessons;
      entry.books = books;
      entry.note = note;
      entry.origin = 'local';
      entry.updatedAt = new Date().toISOString();
    }
    entry.dayName = entry.dayName || weekdayName(date);
    state.schedule.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    state.scheduleMeta = {
      ...state.scheduleMeta,
      count: state.schedule.length,
      from: state.schedule[0].date,
      to: state.schedule[state.schedule.length - 1].date,
    };
    writeJSON(LS.schedule, state.schedule);
    writeJSON(LS.scheduleMeta, state.scheduleMeta);
    closeDayModal();
    selectDate(date, { sync: true, switchToPreview: false });
    renderScheduleTable();
    renderScheduleSummary();
    showToast('تم الحفظ محليًا', `${isolateLTR(formatDate(date))} — لن يُرفع إلى Google Sheets.`, 'success');
  }

  async function resetDayFromRemote() {
    const date = state.editingDate || els.dayDate.value;
    if (!isoParts(date)) return;
    let remote = state.remoteEntries ? state.remoteEntries.find((e) => e.date === date) : null;
    if (!state.remoteEntries) {
      await syncRemote({ silent: true });
      remote = state.remoteEntries ? state.remoteEntries.find((e) => e.date === date) : null;
    }
    if (!state.remoteEntries) {
      showToast('تعذّر الوصول إلى Google Sheets', 'لم يتم حذف أو تعديل أي شيء.', 'error');
      return;
    }
    if (remote) {
      const index = state.schedule.findIndex((e) => e.date === date);
      const entry = { ...remote, origin: 'google' };
      if (index === -1) state.schedule.push(entry);
      else state.schedule[index] = entry;
    } else {
      state.schedule = state.schedule.filter((e) => e.date !== date);
    }
    state.schedule.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    state.scheduleMeta = {
      ...state.scheduleMeta,
      count: state.schedule.length,
      from: state.schedule[0] ? state.schedule[0].date : null,
      to: state.schedule[state.schedule.length - 1] ? state.schedule[state.schedule.length - 1].date : null,
    };
    writeJSON(LS.schedule, state.schedule);
    writeJSON(LS.scheduleMeta, state.scheduleMeta);
    closeDayModal();
    renderScheduleSummary();
    renderScheduleTable();
    selectDate(date, { sync: true });
    showToast(remote ? 'تمت الاستعادة من Google Sheets' : 'تم حذف اليوم المحلي', isolateLTR(formatDate(date)), 'success');
  }

  /* ------------------------------------------------------------------ */
  /* UI: preview                                                        */
  /* ------------------------------------------------------------------ */

  function schedulePreview() {
    clearTimeout(state.previewTimer);
    state.previewTimer = setTimeout(() => renderPreview(), 90);
  }

  function renderPreview() {
    if (!state.assetsReady) {
      els.previewLoading.hidden = false;
      els.previewGrid.hidden = true;
      els.previewEmpty.hidden = true;
      els.previewStatus.textContent = 'جارٍ تحميل القوالب…';
      return;
    }
    els.previewLoading.hidden = true;
    const items = visibleSubjects();
    els.previewGrid.replaceChildren();
    els.previewEmpty.hidden = items.length !== 0;
    els.previewGrid.hidden = items.length === 0;

    const frag = document.createDocumentFragment();
    items.forEach((item, index) => {
      const { subject, number, book: bookTitle } = item;
      const card = document.createElement('article');
      card.className = 'thumb-card';
      card.dataset.key = subject.key;
      card.dataset.index = String(index);

      const isCustom = !!subject.custom;
      const staticMatch = !isCustom && bookMatches(subject, bookTitle);
      const ready = staticMatch ? !!thumbs[subject.key] : !!thumbs.__base;

      const media = document.createElement('div');
      media.className = 'thumb-card__media';
      let canvas = null;
      if (ready) {
        canvas = document.createElement('canvas');
        canvas.width = 960;
        canvas.height = 540;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', `معاينة ثمبنيل ${subject.name} بتاريخ ${formatDate(state.date)} — الدرس ${number}`);
        media.appendChild(canvas);

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'thumb-card__open';
        openBtn.setAttribute('aria-label', `عرض ثمبنيل ${subject.name} بالحجم الكامل`);
        openBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-eye"/></svg>';
        openBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openLightbox(index);
        });
        media.appendChild(openBtn);
      } else {
        media.classList.add('is-loading');
        const skeleton = document.createElement('div');
        skeleton.className = 'thumb-skeleton';
        skeleton.innerHTML = '<div class="spinner" aria-hidden="true"></div><span>جارٍ تحميل القالب…</span>';
        media.appendChild(skeleton);
      }

      const body = document.createElement('div');
      body.className = 'thumb-card__body';
      const textWrap = document.createElement('div');
      textWrap.className = 'thumb-card__text';
      const subjectLine = document.createElement('div');
      subjectLine.className = 'thumb-card__subject';
      const dot = document.createElement('span');
      dot.className = 'dot';
      subjectLine.append(dot, document.createTextNode(subject.name));
      const book = document.createElement('div');
      book.className = 'thumb-card__book';
      book.textContent = bookTitle;
      textWrap.append(subjectLine, book);

      const side = document.createElement('div');
      side.className = 'thumb-card__side';
      const badge = document.createElement('span');
      badge.className = 'lesson-badge';
      badge.append(document.createTextNode('الدرس '));
      const strong = document.createElement('strong');
      strong.textContent = number;
      badge.appendChild(strong);
      const dl = document.createElement('button');
      dl.type = 'button';
      dl.className = 'dl-btn';
      dl.setAttribute('aria-label', `تحميل ثمبنيل ${subject.name}`);
      dl.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-download"/></svg>';
      if (ready) {
        dl.addEventListener('click', (e) => {
          e.stopPropagation();
          exportItems([item], state.date);
        });
      } else {
        dl.disabled = true;
      }
      side.append(badge, dl);

      body.append(textWrap, side);
      card.append(media, body);
      if (ready) {
        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          openLightbox(index);
        });
      }
      frag.appendChild(card);

      // Draw after the card is in the document for correct sizing.
      if (ready && canvas) {
        requestAnimationFrame(() => drawThumb(canvas, subject, number, state.date, 0.5, bookTitle));
      }
    });

    els.previewGrid.appendChild(frag);
  }

  function renderAll() {
    renderHeader();
    syncSubjectList();
    renderPreview();
    renderScheduleSummary();
    updateScheduleSelection();
  }

  /* ------------------------------------------------------------------ */
  /* UI: schedule table                                                 */
  /* ------------------------------------------------------------------ */

  function filteredSchedule() {
    const q = normalizeText(state.search);
    let base = state.schedule;
    if (!q && !state.showEmptyDays) {
      base = base.filter((entry) => hasLessons(entry) || !!entry.note);
    }
    if (!q) return base;
    return base.filter((entry) => {
      const hay = [
        entry.date,
        formatDate(entry.date),
        entry.dayName || '',
        weekdayName(entry.date),
        entry.note || '',
        String(entry.dayNo ?? ''),
        ...SUBJECTS.map((s) => entryLesson(entry, s) ?? ''),
        ...SUBJECTS.map((s) => entryBook(entry, s)),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function renderScheduleHeader() {
    if (!els.scheduleHeadRow) return;
    els.scheduleHeadRow.replaceChildren();
    const add = (label, srOnly = false) => {
      const th = document.createElement('th');
      th.scope = 'col';
      if (srOnly) {
        const span = document.createElement('span');
        span.className = 'sr-only';
        span.textContent = label;
        th.appendChild(span);
      } else {
        th.textContent = label;
      }
      els.scheduleHeadRow.appendChild(th);
    };
    add('التاريخ');
    add('اليوم');
    for (const s of SUBJECTS) add(s.name);
    add('إجراءات', true);
  }

  function renderScheduleTable() {
    if (!els.scheduleBody) return;
    const rows = filteredSchedule();
    els.scheduleBody.replaceChildren();
    els.scheduleEmpty.hidden = state.schedule.length !== 0;
    els.scheduleTable.hidden = state.schedule.length === 0;
    els.tabScheduleCount.textContent = String(state.schedule.length);

    if (!rows.length) {
      if (state.schedule.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = SUBJECTS.length + 3;
        td.style.padding = '28px';
        td.style.color = 'var(--muted)';
        td.textContent = 'لا توجد نتائج مطابقة للبحث.';
        tr.appendChild(td);
        els.scheduleBody.appendChild(tr);
      }
      updateScheduleSelection();
      return;
    }

    const frag = document.createDocumentFragment();
    for (const entry of rows) {
      const tr = document.createElement('tr');
      tr.dataset.date = entry.date;

      const tdDate = document.createElement('td');
      const dateCell = document.createElement('div');
      dateCell.className = 'date-cell';
      const dateMain = document.createElement('span');
      dateMain.className = 'date-main';
      dateMain.textContent = formatDate(entry.date);
      const dateSub = document.createElement('span');
      dateSub.className = 'date-sub';
      if (entry.note) {
        const note = document.createElement('span');
        note.className = 'note';
        note.title = entry.note;
        note.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-warn"/></svg>';
        const txt = document.createElement('span');
        txt.textContent = entry.note.length > 34 ? entry.note.slice(0, 34) + '…' : entry.note;
        note.appendChild(txt);
        dateSub.appendChild(note);
      } else {
        dateSub.textContent = entry.dayNo ? `يوم ${entry.dayNo}` : weekdayName(entry.date);
      }
      if (entry.origin === 'local' || entry.origin === 'import') {
        const local = document.createElement('span');
        local.className = 'local-tag';
        local.textContent = 'محلي';
        dateSub.appendChild(document.createTextNode(' '));
        dateSub.appendChild(local);
      }
      dateCell.append(dateMain, dateSub);
      tdDate.appendChild(dateCell);

      const tdDay = document.createElement('td');
      tdDay.textContent = entry.dayName || weekdayName(entry.date);

      tr.append(tdDate, tdDay);

      for (const s of SUBJECTS) {
        const td = document.createElement('td');
        const value = entryLesson(entry, s);
        const bookTitle = entryBook(entry, s);
        if (bookTitle) td.title = bookTitle;
        if (value == null || value === '') {
          const dash = document.createElement('span');
          dash.className = 'cell-empty';
          dash.textContent = '—';
          td.appendChild(dash);
        } else {
          const chip = document.createElement('span');
          chip.className = 'cell-num';
          chip.textContent = String(value);
          td.appendChild(chip);
        }
        tr.appendChild(td);
      }

      const tdActions = document.createElement('td');
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'row-action';
      editBtn.setAttribute('aria-label', `تعديل يوم ${formatDate(entry.date)}`);
      editBtn.title = 'تعديل محلي';
      editBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-edit"/></svg>';
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDayEditor(entry.date, false);
      });
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'row-action';
      viewBtn.setAttribute('aria-label', `عرض ثمبنيلات ${formatDate(entry.date)}`);
      viewBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-eye"/></svg>';
      viewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectDate(entry.date, { sync: true, switchToPreview: true, notify: true });
      });
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'row-action';
      dlBtn.setAttribute('aria-label', `تصدير ثمبنيلات ${formatDate(entry.date)}`);
      dlBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-download"/></svg>';
      dlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectDate(entry.date, { sync: true });
        exportScheduleEntry(entry);
      });
      actions.append(editBtn, viewBtn);
      // download action is appended below
      actions.appendChild(dlBtn);
      tdActions.appendChild(actions);
      tr.appendChild(tdActions);

      tr.addEventListener('click', () => {
        selectDate(entry.date, { sync: true, notify: false });
      });
      frag.appendChild(tr);
    }
    els.scheduleBody.appendChild(frag);
    updateScheduleSelection();
  }

  function updateScheduleSelection() {
    if (!els.scheduleBody) return;
    for (const tr of $$('tr[data-date]', els.scheduleBody)) {
      tr.classList.toggle('is-selected', tr.dataset.date === state.date);
    }
  }

  function scrollToScheduleRow(iso) {
    const row = els.scheduleBody && $(`tr[data-date="${iso}"]`, els.scheduleBody);
    if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------ */
  /* Date / selection                                                   */
  /* ------------------------------------------------------------------ */

  function selectDate(iso, { sync = false, switchToPreview = false, notify = false } = {}) {
    if (!isoParts(iso)) return;
    state.date = iso;
    els.dateInput.value = iso;
    const entry = findEntry(iso);
    if (sync) {
      if (entry && (hasLessons(entry) || entry.note)) {
        applyScheduleEntry(entry, notify);
      } else if (entry) {
        els.scheduleSync.hidden = false;
        els.scheduleSyncText.textContent = entry.note || `لا توجد دروس مسجّلة في ${isolateLTR(formatDate(iso))} — يمكنك الإدخال يدويًا`;
        state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, entry.books && entry.books[s.key] ? String(entry.books[s.key]) : '']));
        if (notify) showToast('لا توجد دروس مسجّلة', entry.note || 'أدخل أرقام الدروس يدويًا لهذا اليوم.', 'gold');
      } else {
        els.scheduleSync.hidden = true;
        state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, '']));
      }
    }
    renderAll();
    saveSettingsSoon();
    if (switchToPreview) switchView('preview');
  }

  /* ------------------------------------------------------------------ */
  /* View switching                                                     */
  /* ------------------------------------------------------------------ */

  function switchView(view) {
    state.view = view;
    const preview = view === 'preview';
    els.viewPreview.hidden = !preview;
    els.viewSchedule.hidden = preview;
    for (const tab of els.tabs) {
      const active = tab.dataset.view === view;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    }
    if (!preview) renderScheduleTable();
  }

  /* ------------------------------------------------------------------ */
  /* Lightbox                                                           */
  /* ------------------------------------------------------------------ */

  function openLightbox(index) {
    const items = visibleSubjects();
    if (!items.length) return;
    state.lightboxItems = items;
    state.lightboxIndex = Math.max(0, Math.min(index, items.length - 1));
    els.lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightbox();
    ensureFullAssets().then(() => { if (!els.lightbox.hidden) renderLightbox(); }).catch(() => {});
    els.lightboxDownload.focus();
  }

  function renderLightbox() {
    const items = state.lightboxItems;
    const item = items[state.lightboxIndex];
    if (!item) return;
    const { subject, number, book: bookTitle } = item;
    drawThumb(els.lightboxCanvas, subject, number, state.date, 1, bookTitle);
    els.lightboxSubject.textContent = subject.name;
    els.lightboxTitle.textContent = bookTitle;
    els.lightboxLesson.replaceChildren(document.createTextNode('الدرس '));
    const strong = document.createElement('strong');
    strong.textContent = number;
    els.lightboxLesson.appendChild(strong);
    els.lightboxDate.textContent = `${formatDate(state.date)} · ${weekdayName(state.date)}`;
    els.lightboxPrev.disabled = items.length <= 1;
    els.lightboxNext.disabled = items.length <= 1;
  }

  function moveLightbox(delta) {
    const items = state.lightboxItems;
    if (!items.length) return;
    state.lightboxIndex = (state.lightboxIndex + delta + items.length) % items.length;
    renderLightbox();
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    if (els.importModal.hidden && els.templateModal.hidden && els.dayModal.hidden) document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------------ */
  /* Toasts                                                             */
  /* ------------------------------------------------------------------ */

  function showToast(title, message = '', type = 'success', action = null) {
    if (!els.toasts) return;
    while (els.toasts.children.length >= 4) els.toasts.firstElementChild.remove();
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast--error' : type === 'gold' ? ' toast--gold' : '');
    const icon = document.createElement('span');
    icon.className = 'toast__icon';
    icon.innerHTML = `<svg class="i" aria-hidden="true"><use href="#${type === 'error' ? 'i-warn' : type === 'gold' ? 'i-info' : 'i-check'}"/></svg>`;
    const body = document.createElement('div');
    body.className = 'toast__body';
    const strong = document.createElement('strong');
    strong.textContent = title;
    body.appendChild(strong);
    if (message) {
      const p = document.createElement('p');
      p.textContent = message;
      body.appendChild(p);
    }
    if (action && action.label && typeof action.onClick === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast__action';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        try { action.onClick(); } finally { closeToast(toast); }
      });
      body.appendChild(btn);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast__close';
    close.setAttribute('aria-label', 'إغلاق التنبيه');
    close.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-close"/></svg>';
    close.addEventListener('click', () => closeToast(toast));
    toast.append(icon, body, close);
    els.toasts.appendChild(toast);
    setTimeout(() => closeToast(toast), 5200);
  }

  function closeToast(toast) {
    if (!toast || !toast.isConnected) return;
    toast.classList.add('is-out');
    setTimeout(() => toast.remove(), 220);
  }

  /* ------------------------------------------------------------------ */
  /* ZIP writer (store, UTF-8 filenames)                                */
  /* ------------------------------------------------------------------ */

  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function dosDateTime(date = new Date()) {
    const time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((Math.floor(date.getSeconds() / 2)) & 0x1f);
    const day = (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);
    return { time, day };
  }

  function makeZip(files) {
    const encoder = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    const { time, day } = dosDateTime();

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const data = file.data;
      const crc = crc32(data);

      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // store
      lv.setUint16(10, time, true);
      lv.setUint16(12, day, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      parts.push(local, data);

      const cen = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cen.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, time, true);
      cv.setUint16(14, day, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cen.set(nameBytes, 46);
      central.push(cen);

      offset += local.length + data.length;
    }

    const centralSize = central.reduce((sum, c) => sum + c.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ------------------------------------------------------------------ */
  /* Export                                                             */
  /* ------------------------------------------------------------------ */

  async function exportItems(items, dateISO) {
    const list = items.filter((it) => it && it.subject && it.number !== '' && it.number != null);
    if (!list.length) {
      showToast('لا توجد ثمبنيلات للتصدير', 'حدّد مادة واحدة على الأقل وأدخل رقم الدرس.', 'gold');
      return;
    }

    const overlay = els.exportOverlay;
    const bar = els.exportProgressBar;
    const meta = els.exportOverlayMeta;
    const title = els.exportOverlayTitle;
    overlay.hidden = false;
    title.textContent = list.length > 1 ? 'جارٍ تجهيز الثمبنيلات…' : 'جارٍ تجهيز الثمبنيل…';
    meta.textContent = `0 من ${list.length}`;
    bar.style.width = '0%';

    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const files = [];
    const usedNames = new Set();

    try {
      title.textContent = 'جارٍ تحميل القوالب بدقة كاملة…';
      meta.textContent = 'تحضير…';
      await ensureFullAssets();
      title.textContent = list.length > 1 ? 'جارٍ تجهيز الثمبنيلات…' : 'جارٍ تجهيز الثمبنيل…';
      meta.textContent = `0 من ${list.length}`;
      for (let i = 0; i < list.length; i++) {
        const { subject, number, book: bookTitle } = list[i];
        drawThumb(canvas, subject, number, dateISO, 1, bookTitle);
        const blob = await canvasToBlob(canvas);
        const data = await blobToUint8(blob);
        let name = sanitizeFileName(`${subject.name}_${formatDate(dateISO)}.png`);
        if (usedNames.has(name)) name = sanitizeFileName(`${subject.name}_${formatDate(dateISO)}_${i + 1}.png`);
        usedNames.add(name);
        files.push({ name, data });
        const percent = Math.round(((i + 1) / list.length) * 100);
        bar.style.width = `${percent}%`;
        meta.textContent = `${i + 1} من ${list.length}`;
      }

      if (files.length === 1) {
        downloadBlob(new Blob([files[0].data], { type: 'image/png' }), files[0].name);
      } else {
        const zip = makeZip(files);
        const zipName = sanitizeFileName(`ثمبنيلات-دروس-الفجر_${dateISO}.zip`);
        downloadBlob(zip, zipName);
      }
      showToast(files.length === 1 ? 'تم تجهيز الثمبنيل' : `تم تجهيز ${files.length} ثمبنيلات`, files.length === 1 ? files[0].name : 'تم تنزيل ملف ZIP.', 'success');
    } catch (err) {
      console.error(err);
      showToast('تعذّر التصدير', err && err.message ? err.message : 'حدث خطأ غير متوقع.', 'error');
    } finally {
      overlay.hidden = true;
    }
  }

  function exportScheduleEntry(entry) {
    if (!entry) return;
    const items = SUBJECTS
      .map((s) => ({ subject: s, number: entryLesson(entry, s), book: entryBook(entry, s) }))
      .filter((item) => item.number != null && item.number !== '')
      .map((item) => ({
        subject: item.subject,
        number: String(item.number),
        book: item.book || (linkTarget(item.subject, 'book') ? linkTarget(item.subject, 'book').book : item.subject.book),
      }));
    if (!items.length) {
      showToast('لا يوجد درس لهذا اليوم', entry.note || `لا توجد أرقام دروس في ${formatDate(entry.date)}.`, 'gold');
      return;
    }
    exportItems(items, entry.date);
  }

  /* ------------------------------------------------------------------ */
  /* Excel import                                                       */
  /* ------------------------------------------------------------------ */

  function openImportModal() {
    els.importModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!state.importPending) {
      els.importResult.hidden = true;
      els.btnConfirmImport.disabled = true;
      els.fileInput.value = '';
    }
    setTimeout(() => els.dropzone.focus(), 60);
  }

  function closeImportModal() {
    els.importModal.hidden = true;
    if (els.lightbox.hidden && els.templateModal.hidden && els.dayModal.hidden) document.body.style.overflow = '';
  }

  function setImportResultError(fileName, message) {
    state.importPending = null;
    els.importResult.hidden = false;
    els.importResult.classList.add('is-error');
    els.importResultIcon.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-warn"/></svg>';
    els.importFileName.textContent = fileName || 'الملف';
    els.importFileMeta.textContent = message;
    els.importStats.replaceChildren();
    els.importPreview.replaceChildren();
    els.btnConfirmImport.disabled = true;
  }

  function showImportResult(fileName, parsed) {
    state.importPending = parsed;
    els.importResult.hidden = false;
    els.importResult.classList.remove('is-error');
    els.importResultIcon.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-file"/></svg>';
    els.importFileName.textContent = fileName;
    els.importFileMeta.textContent = `${parsed.entries.length} يومًا • ${isolateLTR(formatDate(parsed.meta.from))} — ${isolateLTR(formatDate(parsed.meta.to))}`;
    els.importStats.replaceChildren();

    const stats = [
      ['الأيام', String(parsed.entries.length)],
      ['أرقام الدروس', String(parsed.meta.lessonCells)],
      ['ملاحظات', String(parsed.meta.notes)],
    ];
    for (const [label, value] of stats) {
      const box = document.createElement('div');
      box.className = 'stat';
      const strong = document.createElement('strong');
      strong.textContent = value;
      const span = document.createElement('span');
      span.textContent = label;
      box.append(strong, span);
      els.importStats.appendChild(box);
    }

    els.importPreview.replaceChildren();
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const heads = ['التاريخ', ...SUBJECTS.map((s) => s.name)];
    for (const h of heads) {
      const th = document.createElement('th');
      th.textContent = h;
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    const tbody = document.createElement('tbody');
    for (const entry of parsed.entries.slice(0, 5)) {
      const tr = document.createElement('tr');
      const tdDate = document.createElement('td');
      tdDate.dir = 'ltr';
      tdDate.textContent = formatDate(entry.date);
      tr.appendChild(tdDate);
      for (const s of SUBJECTS) {
        const td = document.createElement('td');
        td.textContent = entry.lessons[s.key] == null ? '—' : String(entry.lessons[s.key]);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    els.importPreview.appendChild(table);
    if (parsed.warnings && parsed.warnings.length) {
      const warn = document.createElement('p');
      warn.style.cssText = 'margin-top:8px;color:var(--danger);font-size:10.5px';
      warn.textContent = parsed.warnings.slice(0, 3).join(' • ');
      els.importPreview.appendChild(warn);
    }
    els.btnConfirmImport.disabled = false;
  }

  function parseDateValue(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      if (window.XLSX && XLSX.SSF && XLSX.SSF.parse_date_code) {
        const o = XLSX.SSF.parse_date_code(value);
        if (o && o.y && o.m && o.d) return `${o.y}-${pad2(o.m)}-${pad2(o.d)}`;
      }
      return null;
    }
    if (typeof value === 'string') {
      const s = parseDigits(value).replace(/[./]/g, '-');
      let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
      if (m) return `${Number(m[1])}-${pad2(Number(m[2]))}-${pad2(Number(m[3]))}`;
      m = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(s);
      if (m) return `${Number(m[3])}-${pad2(Number(m[2]))}-${pad2(Number(m[1]))}`;
      m = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
      if (m) return `${Number(m[1])}-${pad2(Number(m[2]))}-${pad2(Number(m[3]))}`;
      const parsed = Date.parse(value);
      if (!Number.isNaN(parsed)) {
        const d = new Date(parsed);
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      }
    }
    return null;
  }

  function parseLessonValue(value) {
    if (value == null) return { value: null, book: '', note: '' };
    if (typeof value === 'number' && Number.isFinite(value)) {
      return { value: Math.trunc(value), book: '', note: '' };
    }
    if (value instanceof Date) return { value: null, book: '', note: '' };
    const raw = String(value).trim();
    if (!raw) return { value: null, book: '', note: '' };
    const latin = raw
      .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
      .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
    let m = /^(\d+)\s*[-–—]\s*(.+)$/.exec(latin);
    if (m) {
      const book = raw.slice(raw.search(/[-–—]/) + 1).trim();
      return { value: Number(m[1]), book, note: '' };
    }
    m = /^(\d+)$/.exec(latin.replace(/[,\s]/g, ''));
    if (m) return { value: Number(m[1]), book: '', note: '' };
    if (/^(لا\s*يوجد|لا\s*توجد|لا\s*دراسة|—|–|-|×)$/.test(raw)) {
      return { value: null, book: '', note: '' };
    }
    return { value: null, book: '', note: raw };
  }

  function parseRowsWithHeader(rows, header, origin) {
    const entriesByDate = new Map();
    let lessonCells = 0;
    const warnings = [];

    for (let r = header.headerRow + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const iso = parseDateValue(row[header.dateCol]);
      if (!iso || !isoParts(iso)) continue;

      const lessons = Object.fromEntries(SUBJECTS.map((s) => [s.key, null]));
      const books = Object.fromEntries(SUBJECTS.map((s) => [s.key, '']));
      let note = header.noteCol != null ? String(row[header.noteCol] ?? '').trim() : '';

      for (const col of header.subjectCols) {
        const parsed = parseLessonValue(row[col.index]);
        if (parsed.value != null) {
          lessons[col.key] = parsed.value;
          lessonCells += 1;
        }
        if (parsed.book) books[col.key] = parsed.book;
        if (parsed.note && !note) note = parsed.note;
      }

      const dayName = header.dayNameCol != null ? String(row[header.dayNameCol] ?? '').trim() : '';
      const dayNoRaw = header.dayNoCol != null ? row[header.dayNoCol] : null;
      const dayNo = typeof dayNoRaw === 'number' ? Math.trunc(dayNoRaw) : Number(parseDigits(dayNoRaw)) || null;

      const existing = entriesByDate.get(iso);
      if (existing) {
        for (const s of SUBJECTS) {
          if (lessons[s.key] != null) existing.lessons[s.key] = lessons[s.key];
          if (books[s.key]) existing.books[s.key] = books[s.key];
        }
        if (note) existing.note = note;
        if (dayName) existing.dayName = dayName;
        if (dayNo) existing.dayNo = dayNo;
        warnings.push(`تاريخ مكرر تم دمجه: ${formatDate(iso)}`);
      } else {
        entriesByDate.set(iso, {
          date: iso,
          dayName: dayName || weekdayName(iso),
          dayNo,
          lessons,
          books,
          note,
          origin: origin || 'import',
        });
      }
    }

    const entries = Array.from(entriesByDate.values()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return {
      entries,
      warnings,
      meta: {
        from: entries[0].date,
        to: entries[entries.length - 1].date,
        lessonCells,
        notes: entries.filter((e) => e.note).length,
      },
    };
  }

  function parseWorkbook(buffer) {
    if (!window.XLSX) {
      return { error: 'تعذّر تحميل قارئ Excel. تأكد من وجود assets/vendor/xlsx.full.min.js.' };
    }
    let workbook;
    try {
      workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', cellDates: true, cellNF: false, cellText: false });
    } catch {
      return { error: 'تعذّر قراءة الملف. تأكد أنه ملف Excel أو CSV صالح.' };
    }

    let best = null;
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet || !sheet['!ref']) continue;
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null });
      const headerScan = scanHeader(rows);
      if (headerScan && (!best || headerScan.score > best.score)) {
        best = { ...headerScan, rows, sheetName };
      }
    }
    if (!best) {
      return { error: 'لم أجد صف الأعمدة. يجب أن يحتوي الملف على عمود «التاريخ» وعمود واحد على الأقل من أعمدة المواد.' };
    }
    if (best.dateCol == null) {
      return { error: 'لم أجد عمود «التاريخ» في الملف.', headers: best.headers };
    }
    if (best.subjectCols.length === 0) {
      return { error: 'لم أجد أعمدة المواد (التفسير، الحديث، الفقه، مصطلح الحديث، التصوف، النحو).', headers: best.headers };
    }

    const parsed = parseRowsWithHeader(best.rows, best, 'import');
    if (!parsed.entries.length) {
      return { error: 'لم أجد صفوفًا تحتوي على تاريخ صالح. تأكد من تنسيق عمود التاريخ.', headers: best.headers };
    }
    return {
      ...parsed,
      headers: best.headers,
      meta: { ...parsed.meta, sheetName: best.sheetName },
    };
  }

  function scanHeader(rows) {
    let best = null;
    const limit = Math.min(rows.length, 30);
    for (let r = 0; r < limit; r++) {
      const row = rows[r] || [];
      const normalized = row.map(normalizeHeader);
      const headers = normalized.filter(Boolean);
      const dateCol = normalized.findIndex((v) => v === 'التاريخ' || v.includes('التاريخ'));
      if (dateCol === -1) continue;
      const exact = new Map();
      normalized.forEach((v, i) => { if (v && !exact.has(v)) exact.set(v, i); });
      const used = new Set();
      const subjectCols = [];
      for (const s of SUBJECTS) {
        const wanted = normalizeHeader(SUBJECT_HEADERS[s.key]);
        let index = exact.has(wanted) ? exact.get(wanted) : -1;
        if (index === -1) {
          const candidates = [];
          normalized.forEach((v, i) => {
            if (!v || used.has(i) || !v.includes(wanted)) return;
            if (s.key === 'hadith' && v.includes('مصطلح')) return;
            candidates.push(i);
          });
          index = candidates.length ? candidates[0] : -1;
        }
        if (index === -1 && s.key === 'term') {
          index = normalized.findIndex((v, i) => !used.has(i) && v.includes('مصطلح') && v.includes('حديث'));
        }
        if (index !== -1 && !used.has(index)) {
          used.add(index);
          subjectCols.push({ key: s.key, index });
        }
      }
      if (!subjectCols.length) continue;
      const dayNameCol = normalized.findIndex((v) => v === 'اليوم');
      const dayNoCol = normalized.findIndex((v) => v.replace(/\s/g, '').includes('رقماليوم') || v === 'رقم اليوم');
      const noteCol = normalized.findIndex((v) => v.includes('ملاحظات'));
      const score = subjectCols.length * 10 + (dayNameCol !== -1 ? 1 : 0) + (dayNoCol !== -1 ? 1 : 0);
      if (!best || score > best.score) {
        best = {
          headerRow: r,
          headers,
          dateCol,
          subjectCols,
          dayNameCol: dayNameCol === -1 ? null : dayNameCol,
          dayNoCol: dayNoCol === -1 ? null : dayNoCol,
          noteCol: noteCol === -1 ? null : noteCol,
          score,
        };
      }
    }
    return best;
  }

  function remoteCsvUrl() {
    return `https://docs.google.com/spreadsheets/d/${REMOTE.id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(REMOTE.sheet)}`;
  }

  async function fetchRemoteEntries() {
    if (!window.XLSX) throw new Error('قارئ Excel غير متحمّل.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(remoteCsvUrl(), { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const workbook = XLSX.read(text, { type: 'string', raw: true });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null });
      const header = scanHeader(rows);
      if (!header) throw new Error('لم يتم العثور على صف الأعمدة في Google Sheets.');
      const parsed = parseRowsWithHeader(rows, header, 'google');
      if (!parsed.entries.length) throw new Error('لم يتم العثور على أيام في Google Sheets.');
      return parsed.entries;
    } finally {
      clearTimeout(timer);
    }
  }

  function mergeRemote(remoteEntries) {
    const remoteMap = new Map(remoteEntries.map((e) => [e.date, { ...e, origin: 'google' }]));
    const next = [];
    for (const entry of state.schedule) {
      if (entry.origin === 'local' || entry.origin === 'import') {
        next.push(entry);
      } else if (remoteMap.has(entry.date)) {
        next.push(remoteMap.get(entry.date));
      }
    }
    const have = new Set(next.map((e) => e.date));
    for (const entry of remoteMap.values()) {
      if (!have.has(entry.date)) next.push(entry);
    }
    next.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    state.schedule = next;
    state.scheduleMeta = {
      ...state.scheduleMeta,
      count: next.length,
      from: next.length ? next[0].date : null,
      to: next.length ? next[next.length - 1].date : null,
      source: 'Google Sheets',
      remoteCount: remoteEntries.length,
      lastSync: new Date().toISOString(),
    };
  }

  async function syncRemote({ silent = false } = {}) {
    if (state.remoteStatus === 'syncing') return;
    state.remoteStatus = 'syncing';
    renderScheduleSummary();
    try {
      const entries = await fetchRemoteEntries();
      state.remoteEntries = entries;
      mergeRemote(entries);
      state.remoteStatus = 'ok';
      writeJSON(LS.schedule, state.schedule);
      writeJSON(LS.scheduleMeta, state.scheduleMeta);
      if (!state.userTouched) {
        const entry = findEntry(state.date);
        if (entry && (hasLessons(entry) || entry.note)) {
          state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, entry.books?.[s.key] || '']));
          applyScheduleEntry(entry);
        }
      }
      renderAll();
      renderScheduleTable();
      if (!silent) showToast('تمت مزامنة Google Sheets', `${entries.length} يومًا من الجدول الافتراضي`, 'success');
    } catch (err) {
      console.warn('Google Sheets sync failed:', err);
      state.remoteStatus = 'error';
      renderScheduleSummary();
      if (!silent) showToast('تعذّر الاتصال بـ Google Sheets', 'سيُستخدم الجدول المحلي المحفوظ.', 'error');
    }
  }


  async function handleFile(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setImportResultError(file.name, 'حجم الملف كبير جدًا. الحد الأقصى 20 ميجابايت.');
      return;
    }
    els.importFileName.textContent = file.name;
    els.importFileMeta.textContent = 'جارٍ قراءة الملف…';
    els.importResult.hidden = false;
    els.importResult.classList.remove('is-error');
    els.importResultIcon.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-file"/></svg>';
    els.importStats.replaceChildren();
    els.importPreview.replaceChildren();
    els.btnConfirmImport.disabled = true;

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseWorkbook(buffer);
      if (parsed.error) {
        setImportResultError(file.name, parsed.error);
        return;
      }
      showImportResult(file.name, parsed);
    } catch (err) {
      console.error(err);
      setImportResultError(file.name, 'تعذّر قراءة الملف. جرّب ملفًا آخر.');
    }
  }

  function confirmImport() {
    const parsed = state.importPending;
    if (!parsed) return;
    const previous = { schedule: state.schedule, meta: state.scheduleMeta };
    let next = parsed.entries;
    if (state.importMerge) {
      const map = new Map(state.schedule.map((e) => [e.date, e]));
      for (const entry of parsed.entries) map.set(entry.date, entry);
      next = Array.from(map.values()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    }
    const meta = {
      count: next.length,
      from: next[0].date,
      to: next[next.length - 1].date,
      source: 'Excel',
    };
    state.schedule = next;
    state.scheduleMeta = meta;
    state.userTouched = true;
    state.undo = {
      schedule: previous.schedule,
      meta: previous.meta,
    };
    writeJSON(LS.schedule, state.schedule);
    writeJSON(LS.scheduleMeta, state.scheduleMeta);
    state.importPending = null;
    closeImportModal();
    renderScheduleSummary();
    renderScheduleTable();
    switchView('schedule');
    const todayEntry = findEntry(todayISO());
    const preferred = todayEntry ? todayISO() : next[0].date;
    selectDate(preferred, { sync: true });
    showToast('تم استيراد الجدول', `${next.length} يومًا • ${isolateLTR(formatDate(meta.from))} — ${isolateLTR(formatDate(meta.to))}`, 'success', state.undo ? {
      label: 'تراجع',
      onClick: () => restoreUndo(),
    } : null);
  }

  function restoreUndo() {
    if (!state.undo) return;
    state.schedule = state.undo.schedule;
    state.scheduleMeta = state.undo.meta;
    state.undo = null;
    writeJSON(LS.schedule, state.schedule);
    writeJSON(LS.scheduleMeta, state.scheduleMeta);
    renderScheduleSummary();
    renderScheduleTable();
    renderAll();
    showToast('تم التراجع عن الاستيراد', '', 'gold');
  }

  function restoreDefaultSchedule() {
    const fallback = (window.FAJR_DEFAULT_SCHEDULE || []).map((e) => ({
      ...e,
      lessons: { ...e.lessons },
      books: { ...(e.books || {}) },
      origin: 'google',
    }));
    if (!fallback.length) {
      showToast('الجدول المضمّن غير متوفر', '', 'error');
      return;
    }
    state.undo = { schedule: state.schedule, meta: state.scheduleMeta };
    state.schedule = fallback;
    state.scheduleMeta = {
      count: fallback.length,
      from: fallback[0].date,
      to: fallback[fallback.length - 1].date,
      source: 'الجدول المضمّن',
    };
    writeJSON(LS.schedule, state.schedule);
    writeJSON(LS.scheduleMeta, state.scheduleMeta);
    renderScheduleSummary();
    renderScheduleTable();
    const preferred = findEntry(todayISO()) ? todayISO() : fallback[0].date;
    selectDate(preferred, { sync: true });
    showToast('تمت استعادة الجدول المضمّن', `${fallback.length} يومًا`, 'success');
  }

  function downloadTemplate() {
    if (!window.XLSX) {
      showToast('تعذّر إنشاء القالب', 'قارئ Excel غير متحمّل.', 'error');
      return;
    }
    const columns = SUBJECTS.filter((s) => !(s.custom && s.linkNumber));
    const header = ['رقم اليوم', 'اليوم', 'التاريخ', ...columns.map((s) => s.name)];
    const rows = [
      header,
      [1, 'الأحد', '12-10-2025', ...columns.map((s, i) => (i < 3 ? 1 : ''))],
      [2, 'الاثنين', '13-10-2025', ...columns.map((s, i) => (i === 0 || i === 1 || i === 3 ? 2 : ''))],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 10 }, { wch: 12 }, { wch: 14 }, ...columns.map(() => ({ wch: 16 }))];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الجدول');

    const booksWs = XLSX.utils.aoa_to_sheet([['المادة', 'اسم الكتاب'], ...columns.map((s) => [s.name, s.book])]);
    booksWs['!cols'] = [{ wch: 20 }, { wch: 48 }];
    XLSX.utils.book_append_sheet(wb, booksWs, 'الكتب');

    try {
      XLSX.writeFile(wb, 'قالب-جدول-دروس-الفجر.xlsx');
      showToast('تم تجهيز القالب', 'عدّل الملف ثم استورده من جديد.', 'success');
    } catch (err) {
      console.error(err);
      showToast('تعذّر تنزيل القالب', '', 'error');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Storage / init                                                     */
  /* ------------------------------------------------------------------ */

  function loadSchedule() {
    const stored = readJSON(LS.schedule, null);
    const storedMeta = readJSON(LS.scheduleMeta, null);
    if (Array.isArray(stored) && stored.length) {
      state.schedule = stored.map((e) => ({
        ...e,
        lessons: { ...(e.lessons || {}) },
        books: { ...(e.books || {}) },
        origin: e.origin || 'google',
      }));
      state.scheduleMeta = storedMeta || {
        count: stored.length,
        from: stored[0].date,
        to: stored[stored.length - 1].date,
        source: 'محفوظ',
      };
      return;
    }
    if (window.FAJR_DEFAULT_SCHEDULE && window.FAJR_DEFAULT_SCHEDULE.length) {
      state.schedule = window.FAJR_DEFAULT_SCHEDULE.map((e) => ({
        ...e,
        lessons: { ...(e.lessons || {}) },
        books: { ...(e.books || {}) },
        origin: 'google',
      }));
      state.scheduleMeta = window.FAJR_DEFAULT_META || {
        count: state.schedule.length,
        from: state.schedule[0].date,
        to: state.schedule[state.schedule.length - 1].date,
        source: 'الجدول المضمّن',
      };
      writeJSON(LS.schedule, state.schedule);
      writeJSON(LS.scheduleMeta, state.scheduleMeta);
      return;
    }
    state.schedule = [];
    state.scheduleMeta = { count: 0, source: '' };
  }

  function loadSettings() {
    const saved = readJSON(LS.settings, null);
    if (!saved || !isoParts(saved.date)) {
      const today = todayISO();
      state.date = today;
      const entry = findEntry(today);
      if (entry && (hasLessons(entry) || entry.note)) {
        applyScheduleEntry(entry);
      } else {
        state.uniform = '1';
        state.numbers = Object.fromEntries(SUBJECTS.map((s) => [s.key, '1']));
        state.enabled = Object.fromEntries(SUBJECTS.map((s) => [s.key, true]));
        state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, entry && entry.books && entry.books[s.key] ? String(entry.books[s.key]) : '']));
        if (entry) {
          els.scheduleSync.hidden = false;
          els.scheduleSyncText.textContent = entry.note || `لا توجد دروس مسجّلة في ${isolateLTR(formatDate(today))} — يمكنك الإدخال يدويًا`;
        }
      }
      return;
    }
    state.date = saved.date;
    state.uniform = saved.uniform != null ? String(saved.uniform) : computeUniform();
    state.numbers = Object.fromEntries(SUBJECTS.map((s) => {
      const has = saved.numbers && Object.prototype.hasOwnProperty.call(saved.numbers, s.key);
      return [s.key, has ? String(saved.numbers[s.key] ?? '') : '1'];
    }));
    state.enabled = Object.fromEntries(SUBJECTS.map((s) => [s.key, !saved.enabled || saved.enabled[s.key] !== false]));
    const currentEntry = findEntry(saved.date);
    state.books = Object.fromEntries(SUBJECTS.map((s) => [
      s.key,
      saved.books && saved.books[s.key]
        ? String(saved.books[s.key])
        : currentEntry && currentEntry.books && currentEntry.books[s.key]
          ? String(currentEntry.books[s.key])
          : '',
    ]));
    if (!state.uniform) state.uniform = computeUniform();
  }

  function nearestEntry(iso) {
    if (!state.schedule.length) return null;
    const target = dateFromISO(iso);
    if (!target) return null;
    let best = null;
    let bestDiff = Infinity;
    for (const entry of state.schedule) {
      const d = dateFromISO(entry.date);
      if (!d) continue;
      const diff = Math.abs(d - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = entry.date;
      }
    }
    return best;
  }

  /* ------------------------------------------------------------------ */
  /* Event binding                                                      */
  /* ------------------------------------------------------------------ */

  function bindEvents() {
    els.dateInput.addEventListener('change', () => {
      const iso = els.dateInput.value;
      if (!isoParts(iso)) return;
      state.date = iso;
      const entry = findEntry(iso);
      if (entry && (hasLessons(entry) || entry.note)) {
        applyScheduleEntry(entry, true);
      } else if (entry) {
        els.scheduleSync.hidden = false;
        els.scheduleSyncText.textContent = entry.note || `لا توجد دروس مسجّلة في ${isolateLTR(formatDate(iso))} — يمكنك الإدخال يدويًا`;
        state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, entry.books && entry.books[s.key] ? String(entry.books[s.key]) : '']));
        showToast('لا توجد دروس مسجّلة', entry.note || 'أدخل أرقام الدروس يدويًا لهذا اليوم.', 'gold');
      } else {
        els.scheduleSync.hidden = true;
        state.books = Object.fromEntries(SUBJECTS.map((s) => [s.key, '']));
        if (state.schedule.length) {
          showToast('لا يوجد يوم بهذا التاريخ', 'يمكنك إدخال أرقام الدروس يدويًا.', 'gold');
        }
      }
      renderAll();
      saveSettingsSoon();
      updateScheduleSelection();
      scrollToScheduleRow(iso);
    });

    els.uniformNum.addEventListener('input', () => {
      const value = els.uniformNum.value;
      if (value === '') return;
      const n = clampNumber(value, 0, 9999);
      if (n == null) return;
      markUserTouched();
      state.uniform = String(n);
      for (const s of SUBJECTS) {
        if (linkTarget(s, 'number')) continue;
        state.numbers[s.key] = String(n);
        state.enabled[s.key] = true;
      }
      syncSubjectList();
      renderHeader();
      schedulePreview();
      saveSettingsSoon();
      saveCurrentDayToScheduleSoon();
    });
    els.uniformNum.addEventListener('blur', () => {
      if (els.uniformNum.value === '') {
        els.uniformNum.value = computeUniform();
      }
    });

    for (const btn of $$('.stepper__btn')) {
      btn.addEventListener('click', () => {
        const current = clampNumber(els.uniformNum.value, 0, 9999) || 0;
        const step = Number(btn.dataset.step) || 0;
        const next = Math.max(0, Math.min(9999, current + step));
        els.uniformNum.value = String(next);
        els.uniformNum.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    els.btnSelectAll.addEventListener('click', () => {
      markUserTouched();
      for (const s of SUBJECTS) {
        state.enabled[s.key] = true;
        if (linkTarget(s, 'number')) continue;
        if (state.numbers[s.key] === '' || state.numbers[s.key] == null) state.numbers[s.key] = state.uniform || '1';
      }
      state.uniform = computeUniform();
      renderAll();
      saveSettingsSoon();
      saveCurrentDayToScheduleSoon();
    });
    els.btnClearAll.addEventListener('click', () => {
      markUserTouched();
      for (const s of SUBJECTS) state.enabled[s.key] = false;
      renderAll();
      saveSettingsSoon();
      saveCurrentDayToScheduleSoon();
    });
    els.btnPreviewSelectAll.addEventListener('click', () => els.btnSelectAll.click());
    els.btnPreviewClear.addEventListener('click', () => els.btnClearAll.click());
    els.btnEmptySelectAll.addEventListener('click', () => els.btnSelectAll.click());

    els.btnExportAll.addEventListener('click', () => exportItems(visibleSubjects(), state.date));
    els.btnExportDay.addEventListener('click', () => {
      const entry = findEntry(state.date);
      if (entry) exportScheduleEntry(entry);
      else exportItems(visibleSubjects(), state.date);
    });

    els.btnOpenSchedule.addEventListener('click', () => switchView('schedule'));
    for (const tab of els.tabs) {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    }

    els.btnSyncAgain.addEventListener('click', () => {
      const entry = findEntry(state.date);
      if (entry && (hasLessons(entry) || entry.note)) {
        applyScheduleEntry(entry, true);
        renderAll();
        saveSettingsSoon();
      } else if (entry) {
        els.scheduleSync.hidden = false;
        els.scheduleSyncText.textContent = entry.note || `لا توجد دروس مسجّلة في ${isolateLTR(formatDate(state.date))} — يمكنك الإدخال يدويًا`;
        showToast('لا توجد أرقام في الجدول', entry.note || 'أدخل أرقام الدروس يدويًا.', 'gold');
      } else {
        showToast('لا يوجد يوم في الجدول', 'استورد جدولًا أو اختر تاريخًا آخر.', 'gold');
      }
    });

    els.showEmptyDays.addEventListener('change', () => {
      state.showEmptyDays = els.showEmptyDays.checked;
      renderScheduleTable();
    });

    els.btnImport.addEventListener('click', openImportModal);
    els.btnImportTop.addEventListener('click', openImportModal);
    els.btnEmptyImport.addEventListener('click', openImportModal);
    els.btnRestoreDefault.addEventListener('click', restoreDefaultSchedule);
    els.btnAddTemplate.addEventListener('click', openTemplateModal);
    els.btnDownloadTemplate.addEventListener('click', downloadTemplate);
    els.templateName.addEventListener('input', scheduleTemplatePreview);
    els.templateBook.addEventListener('input', scheduleTemplatePreview);
    if (els.templateLinkNumber) els.templateLinkNumber.addEventListener('change', scheduleTemplatePreview);
    if (els.templateLinkBook) els.templateLinkBook.addEventListener('change', scheduleTemplatePreview);
    els.btnSaveTemplate.addEventListener('click', () => saveTemplateFromModal(false));
    els.btnTemplateExcel.addEventListener('click', () => saveTemplateFromModal(true));
    els.btnAddDay.addEventListener('click', () => openDayEditor(null, true));
    els.btnSaveDay.addEventListener('click', saveDayEditor);
    els.btnResetDay.addEventListener('click', resetDayFromRemote);
    els.btnSyncRemote.addEventListener('click', () => syncRemote({ silent: false }));
    if (els.btnSyncRemoteSide) els.btnSyncRemoteSide.addEventListener('click', () => syncRemote({ silent: false }));

    for (const close of $$('[data-close]')) {
      close.addEventListener('click', () => {
        const target = close.getAttribute('data-close');
        if (target === 'importModal') closeImportModal();
        if (target === 'templateModal') closeTemplateModal();
        if (target === 'dayModal') closeDayModal();
        if (target === 'lightbox') closeLightbox();
      });
    }

    els.dropzone.addEventListener('click', () => els.fileInput.click());
    els.dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        els.fileInput.click();
      }
    });
    els.dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      els.dropzone.classList.add('is-over');
    });
    els.dropzone.addEventListener('dragleave', () => els.dropzone.classList.remove('is-over'));
    els.dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      els.dropzone.classList.remove('is-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleFile(file);
    });
    els.fileInput.addEventListener('change', () => {
      const file = els.fileInput.files && els.fileInput.files[0];
      if (file) handleFile(file);
    });
    els.mergeSchedule.addEventListener('change', () => {
      state.importMerge = els.mergeSchedule.checked;
    });
    els.btnConfirmImport.addEventListener('click', confirmImport);
    els.btnTemplate.addEventListener('click', downloadTemplate);

    els.btnToday.addEventListener('click', () => {
      const today = todayISO();
      const entry = findEntry(today);
      state.search = '';
      els.scheduleSearch.value = '';
      renderScheduleTable();
      selectDate(today, { sync: true, notify: !entry });
      switchView('schedule');
      requestAnimationFrame(() => scrollToScheduleRow(today));
    });

    els.btnExportSelectedDay.addEventListener('click', () => {
      const entry = findEntry(state.date);
      if (entry) exportScheduleEntry(entry);
      else exportItems(visibleSubjects(), state.date);
    });

    const onSearch = debounce(() => {
      state.search = els.scheduleSearch.value.trim();
      renderScheduleTable();
    }, 120);
    els.scheduleSearch.addEventListener('input', onSearch);

    els.lightboxPrev.addEventListener('click', () => moveLightbox(-1));
    els.lightboxNext.addEventListener('click', () => moveLightbox(1));
    els.lightboxDownload.addEventListener('click', () => {
      const item = state.lightboxItems[state.lightboxIndex];
      if (item) exportItems([item], state.date);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.lightbox.hidden) closeLightbox();
        else if (!els.importModal.hidden) closeImportModal();
        else if (!els.templateModal.hidden) closeTemplateModal();
        else if (!els.dayModal.hidden) closeDayModal();
      }
      if (!els.lightbox.hidden) {
        if (e.key === 'ArrowRight') moveLightbox(-1);
        if (e.key === 'ArrowLeft') moveLightbox(1);
      }
    });

    window.addEventListener('beforeunload', () => {
      if (state.savingTimer) {
        clearTimeout(state.savingTimer);
        writeJSON(LS.settings, {
          date: state.date,
          uniform: state.uniform,
          numbers: state.numbers,
          enabled: state.enabled,
          books: state.books,
        });
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */

  function boot() {
    cacheDOM();
    loadCustomSubjects();
    loadSchedule();
    loadSettings();
    bindEvents();
    renderSubjectList();
    renderHeader();
    renderScheduleHeader();
    renderScheduleSummary();
    renderScheduleTable();
    renderAll();
    saveSettingsSoon();
    initAssets();
    if (navigator.onLine !== false) syncRemote({ silent: true });

    // If the schedule is empty, surface the empty state and keep manual mode usable.
    if (!state.schedule.length) {
      showToast('يمكنك البدء يدويًا', 'أدخل التاريخ ورقم الدرس، أو استورد جدول Excel من الأعلى.', 'gold');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
