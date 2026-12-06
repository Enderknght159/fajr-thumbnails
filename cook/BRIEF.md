# BRIEF — Fajr Thumbnails

## Target
A local, offline-first HTML app that generates the **دروس الفجر** YouTube thumbnails (1920×1080) for six subjects:

- التفسير — كتاب تفسير آيات الأحكام
- الحديث — كتاب طرح التثريب في شرح التقريب
- الفقه — كتاب فتح المعين بشرح قرَّة العين
- مصطلح الحديث — كتاب نزهة النظر في شرح نخبة الفكر
- التصوف — كتاب التعرُّف لمذهب أهل التَّصوف
- النحو — كتاب الإعراب عن قواعد الإعراب

The user enters a date and lesson number(s), previews the thumbnails, and exports PNG/ZIP. An Excel schedule can be imported and stored in the browser; selecting a day exports that day.

## References
- `cook/refs/R01-tafsir.png`
- `cook/refs/R02-hadith.png`
- `cook/refs/R03-fikh.png`
- `cook/refs/R04-term.png`
- Master PSD: `../../مونتاج دروس الفجر/عناصر درس الفجر/ثمبينلات دروس الفجر.psd`

## Bar
- Thumbnail visual similarity to the references: **99%** (static template is PSD-derived; dynamic text must land within ±1 px and use the exact Hacen Algeria HD face).
- Every text line must be legible at 100% and crop-safe.
- UI: same brand language as the thumbnails (green/gold/cream, Hacen Algeria), calm, no generic SaaS look.
- Export: exactly 1920×1080 PNG, no browser chrome, no scaling artefacts.

## Hard rules
- Offline: no runtime CDN calls. SheetJS, fonts, thumbnails and schedule are local.
- All files live inside `Fajr Thumbnails/`. No scratch files outside the folder.
- The date and lesson number are the only dynamic text on the thumbnail. Everything else is baked from the PSD.
- Arabic RTL UI, Latin digits in thumbnails (matching the references).
- Browser storage only; no backend, no uploads.
- The app must work when `index.html` is opened directly from disk (`file://`).

## Deliverable
`Fajr Thumbnails/index.html` + assets + README. The `cook/` folder holds the run state and evidence.

## Time
- Start: 2026-12-06
- Budget: 4 hours (hard cap). This is a focused tool, not a video.
- Usage: keep a margin; do not exhaust the window.

## Decisions log
- Rebuilt the template from the master PSD instead of approximating the background, to guarantee the 99% target.
- Embedded the six lossless WebP plates and the three Hacen fonts as data URLs so canvas export never taints and the app survives being moved/opened via `file://`.
- Static design (subject pill, line, book title, “درس مادّة”, date/lesson pills) is baked; only date + lesson number are drawn live.
- Added a default schedule parsed from `ترقيم دروس الفجر.xlsx` so the app is useful on first open.
- Default first view shows today (2026-12-06) with manual lesson numbers because the imported schedule has no lesson numbers after 2026-03-30.
