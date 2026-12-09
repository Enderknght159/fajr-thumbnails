# ROUNDS — Fajr Thumbnails

| Round | Date | Focus | Result | Notes |
|---|---|---|---|---|
| 00 | 2026-12-06 | Asset extraction | Done | Six static plates + a fully clean background from the master PSD. |
| 01 | 2026-12-06 | Build the app | Done | Offline UI, embedded plates/fonts, Google Sheets sync, Excel import/export, localStorage, PNG/ZIP export. |
| 02 | 2026-12-06 | Calibration | Passed | Date/lesson text calibrated against R01–R04 (±1 px); built-in titles remain the original PSD rasters. |
| 03 | 2026-12-06 | Feature pass | Done | Custom subject/book templates, live Excel template that includes them, local day editor, per-row reset from Google. |
| 04 | 2026-12-06 | Verification | Done | Google sync, local-edit persistence, custom template add/delete, Excel template round-trip, and day reset tested on a local HTTP origin. |
| 05 | 2026-12-09 | Field-linked templates | Done | Custom templates can mirror a schedule number/book field; linked fields are read-only, derive on date change/sync, and linked numbers are excluded from Excel columns. Generic-plate hairlines use measured safe gaps. |

## Decisions
- Plates are PSD composites with only date + lesson text hidden. This removes font-shaping drift from the static art.
- The dynamic face is **Hacen Algeria HD**, calibrated against R01 (lesson width 255 px at 48.72 px).
- The schedule is read live from the shared Google Sheet (`الورقة العلمية - درس الفجر`). An embedded snapshot is the offline fallback.
- Local edits are stored with `origin: 'local'` (Excel imports use `'import'`) and are never overwritten by Google sync. Each day can be restored from Google.
- Adding a subject/book template changes the subject list, the thumbnail engine, the schedule table, and the downloadable Excel template.
- A custom template may link its lesson number and/or book title to a built-in schedule field. Linked values are derived (read-only), so they follow date changes and Google sync; a linked number is not written to local schedule entries and gets no Excel column.

## Evidence
- `cook/refs/` — the four source thumbnails.
- `cook/preview.png` — desktop UI capture.
- The production app lives at the repository root (`index.html`).

## Not measured
- Cross-browser pixel diff in Firefox/Safari. Chromium was used for calibration and verification.
- Live Google fetch latency on a slow mobile network.
