# Planner Refill Maker / システム手帳リフィルメーカー

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-planner-refill-maker/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-planner-refill-maker/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

[日本語版 README](README.ja.md)

A single-HTML planner refill generator for A5, Bible, Mini 6, Micro5, HB×WA5, Davinci Pocket, and custom sizes. It creates dated, undated, and note-paper layouts in the browser and exports exact-size or imposed PDFs without sending planner settings or generated content to an external server.

## 🚀 Live demo

### [Open Planner Refill Maker on GitHub Pages](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

GitHub Pages delivers the initial HTML. After it loads, calendar generation, previews, layout calculation, and PDF creation are processed locally on your device.

[![Planner Refill Maker screenshot](assets/screenshot.png)](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

[English screenshot](assets/screenshot-en.png) · [Phone screenshot](assets/screenshot-mobile.png)

## Features

- Empty or invalid active inputs keep the last valid preview visible, but block PDF creation and saving until corrected. Note-paper previews use the same physical spacing as exported PDFs.

- **Planner sizes that match real paper** — A5, Bible, Mini 6, Davinci Pocket, Micro5, HB×WA5, portrait / landscape, and custom dimensions.
- **Monthly, yearly, weekly, daily, notes, and trackers** — Monthly one-page / spread, yearly one-page / spread, weekly block / weekly + notes / vertical, daily, ruled, grid, and dot-grid refills.
- **Use-case refills** — Habit tracker (dated rows for checks), expense log (date, item, category, amount, and total), reading log (books, finish dates, thoughts), and weekly review (wins, challenges, next week, notes). Print 1–100 blank pages without entering private records.
- **Choose only the dates you need** — Day-level ranges for weekly and daily refills, period shortcuts, and daily weekday selection. Weekly and daily ranges are remembered separately.
- **Undated refills** — Create 1–100 monthly, weekly, or daily units with blank date fields. A spread counts as one unit and produces two refill pages.
- **Monthly spread built for facing pages** — Equal-size day cells across both pages, with month/year and previous/next mini calendars on the left page.
- **Japanese holiday support** — Includes the published 2026–2027 lists and 14 dates for 2028. You can set separate Saturday, Sunday and holiday colors and toggle holiday names.
- **Print-focused appearance controls** — Minimal / Classic / Tight Margins, monochrome / accent output, five text-size levels, ruling weight, page numbers, and week numbers.
- **Ring-side layout handling** — Automatic or manual ring margin, mirrored left/right pages, first-page side selection, and optional punch-position guides.
- **Exact-size and imposed PDF export** — Save the refill at its physical dimensions, or place full-size refills on A4 / US Letter without scaling.
- **Duplex and finishing options** — Single-sided / long-edge / short-edge output, crop guides, and a 0–20 mm paper-edge margin. Duplex output adds the blank faces needed to keep left/right spreads facing after binding.
- **Inspect before printing** — Visual layout cards, refill / print-sheet / bound previews, direct navigation, enlarged preview, and a trial PDF of the current page, sheet or bound spread. The enlarged preview supports 10–400% zoom, a 100% reset, fit-to-view, Ctrl+wheel, touch pinch, and scrolling or mouse drag to pan at higher magnifications. Phone tabs keep Settings, Preview, and PDF output close at hand.
- **Print-size test PDF** — Includes a 100 mm reference line, 50 × 50 mm box, and duplex alignment references. PDF generation can be cancelled.
- **Print-position calibration** — Adjust front horizontal/vertical and additional back horizontal/vertical offsets (-10 to +10 mm, 0.1 mm steps). The adjustment moves PDF artwork and crop guides together and is visible in the print-sheet preview. The size-test refill outline and duplex registration markers also use the offsets. A warning appears if artwork extends beyond the paper.
- **Local single-HTML operation** — Japanese / English UI, desktop / smartphone layout, local settings persistence, and no runtime API/CDN requests.

- **Reusable settings files** — Save your setup as local `.settings.json`, then review and restore it later. Stored settings and imported files are validated before use.

## Customize pages

Open **Page details** to show or hide the daily time grid, checklist, and notes, and adjust headings and checklist rows. Choose the extra block on weekly block pages or the ruling on the weekly notes page.

- **Vertical weeks** come in one-page and facing-page layouts, with equal or wider weekday columns, 60- or 30-minute divisions, an untimed layout, and an optional notes or checklist footer.
- **Ruling spacing** can be set separately for ruled, grid, and dot paper from 3 to 12 mm in 0.5 mm steps. It also applies to notes sections using that pattern.
- **Monthly lists** use one row per day and up to four named writing columns. The spread aligns date rows across both pages. Undated lists print numbers 1–31.
- **Personal days off and events** can repeat weekly or yearly, or apply to a specific date. Yearly pages use marks, and compact layouts may shorten names. Settings JSON includes these entries and the app can still read earlier settings files.

## Quick start

### Use the web demo

Open the [GitHub Pages demo](https://ttomohisa.github.io/htmlapps-planner-refill-maker/). No account or installation is required.

### Use the single HTML file

1. Download `dist/index.html` from this repository.
2. Open it in a current Chrome, Edge, Firefox, or Safari.
3. Choose a refill size and layout, then create the PDF.

`dist/index.html` is designed to work directly from `file://`.

## Usage

1. Choose the physical planner size and portrait / landscape orientation.
2. Select Monthly, Yearly, Weekly, Daily, Notes, or Trackers, then choose its layout.
3. Set a month range for Monthly / Yearly or a start and end date for Weekly / Daily. Weekly output includes each complete week touching the range. Daily can include all days, weekdays, or your selected weekdays. For Monthly / Weekly / Daily, choose Undated and a unit count when you want blank dates. Notes and Trackers each have an independent 1–100 page count. Weekly Vertical and Daily also let you set the time range.
4. Choose Monday / Sunday week start and optionally show adjacent-month dates.
5. Enable bundled Japanese holidays if needed. Adjust colors, style, text size, rules, page numbers, or week numbers under **Appearance**.
6. Keep the automatic ring-side margin or set a manual 4–30 mm margin. For one-page layouts, choose the first page side.
7. Inspect the refill preview, jump directly to a month/week/day/page, or enlarge it. On phones, **Settings / Preview / PDF output** each remember their scroll position.
8. Choose **Exact refill size**, **A4**, or **US Letter**. A4 / Letter keeps the refill at full physical size and automatically selects paper orientation / placement. Set the paper-edge margin to suit your printer.
9. Choose Single-sided, Long-edge flip, or Short-edge flip, and enable crop guides when needed. Inspect print sheets and, for duplex output, the bound-page view. A left-first spread begins with a blank front so its two pages face each other after binding; a final blank back is added when needed.
10. Check the trial target in **PDF output**. A trial uses the selected refill page or spread, the displayed sheet (both sides for duplex), or the visible bound spread. You can also create the full PDF. On phones, the save button appears in place of the create button when ready. You can cancel an export in progress.

When printing, choose **100% / Actual size** and do not use **Fit to page**.
If a test print is misaligned, open **Correct print alignment** in PDF export. Start with the front horizontal and vertical values; positive numbers shift the output toward the right or bottom of the PDF. Select duplex printing to show back-only corrections, which are added to the front values. Use **Save print-size test PDF** to check alignment, then try the current page/spread before printing a full set. The 100 mm reference remains fixed; the outline and registration marks follow the correction. This cannot fix printer scaling or guarantee alignment, and content may be clipped at the page edges.

The default paper-edge margin is **0 mm**, preserving the existing maximum-fit layout. Crop guides near the paper edge may be clipped by a printer. For example, two A5 refills fit on A4 with 0 mm margin, while a 5 mm margin allows one A5 refill per side; the refill itself is never shrunk. Print a trial or the size/alignment test before a large batch, and match the printer's flip-edge setting to the PDF.

Help and confirmation dialogs pause background scrolling while open. Scroll inside the dialog to reach all content, including on short screens.

**About this app** at the bottom of **How to use & notes** shows the version, license and build date (UTC) on desktop and phones. Expand **Full license text** to read the complete MIT notice offline. The desktop footer also shows the version, MIT license and GitHub link; it is hidden on phones.

### Reuse a setup

Under **Appearance**, choose **Save settings (.settings.json)**. The download uses the editable PDF filename stem; it contains configuration, including period/page count, and no PDF or language preference. Correct invalid active inputs first.

Choose **Load settings (JSON)**, select a supported file up to **64 KiB**, review its size, layout, and period/page count, and confirm replacement. Cancel keeps the current setup and PDF. After replacement, create the PDF again. Settings and files stay in your browser.

Settings saved by earlier versions remain readable.
Settings JSON format v5 includes the selected use-case layout and page count, as well as the four print-position correction values. Files saved in formats v1–v4 remain supported; missing print corrections default to zero, and older files default to one habit-tracker page. Legacy weekly/daily month ranges still expand to the same first and last calendar dates; newer files also remember day ranges, weekday choices, undated counts, and paper-edge margins.

If saved browser settings cannot be read, the app shows defaults and preserves the original record. Automatic saving stays paused until a confirmed import or reset. If storage is unavailable, settings may work only for this session; save a JSON file to keep them.

## Publish with GitHub Pages

The repository includes a GitHub Pages workflow.

1. Push the repository to GitHub as `htmlapps-planner-refill-maker`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main`, or run the Pages workflow manually from Actions.
4. The app is then available at `https://ttomohisa.github.io/htmlapps-planner-refill-maker/`.

## Development and build layout

```text
.
├─ src/index.template.html       # Application template
├─ app.config.json               # App metadata and build settings
├─ assets/
│  ├─ favicon.svg
│  ├─ screenshot.png
│  ├─ screenshot-en.png
│  └─ screenshot-mobile.png
├─ tests/                        # Contract / regression tests
├─ scripts/                      # Repository checks and builders
├─ build-standalone.bat          # Windows build entry point
├─ build-standalone.ps1          # Single-HTML builder
└─ dist/
   ├─ index.html
   └─ index.self-extract.html
```

Build on Windows with PowerShell and Node.js 22 or newer (for the regression suite):

```powershell
.\build-standalone.bat
```

Repository checks:

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-repository.ps1
```

Do not edit generated files in `dist/` directly.

## Publish a GitHub Release

Merging a version bump into `main` now runs **Publish release** automatically. The workflow compares the new `app.config.json` version with the previous `main` commit, and publishes only when the stable version increases and its `vX.Y.Z` tag does not already exist. Unrelated pushes do not create releases.


For manual publication or recovery, open **Actions → Publish release → Run workflow**, select **main**, and enter the version from `app.config.json` without `v` (for this release: `1.4.2`).

The workflow builds and checks the selected commit, creates `v1.4.2`, and publishes a GitHub Release with the corresponding changelog section and three downloads:

- `planner-refill-maker-v1.4.2.html` — readable standalone app.
- `planner-refill-maker-v1.4.2.self-extract.html` — gzip self-extracting standalone app.
- `SHA256SUMS.txt` — SHA-256 checksums of both HTML files.

Manual runs reject mismatched versions or existing tags. Automatic runs skip existing tags without overwriting them. Publishing only runs on `main`. A failed upload or publication may leave a draft release for inspection; it does not overwrite an existing release. The checked files are also retained as an Actions artifact. Release publication requires repository permission to create tags/releases.

## Privacy and runtime network protection

Planner settings, calendar generation, preview rendering, and PDF creation are processed locally in the browser.

The generated app includes a Content Security Policy with `connect-src 'none'`. It does not require a runtime API or CDN. Settings that are remembered are stored in browser local storage.

The GitHub Pages version still requires the initial HTML request. For use with the network disconnected, open `dist/index.html` locally.

## Limitations

- Use-case refills are **blank printable forms**, not electronic expense, habit, or reading trackers. The habit grid adapts its day and habit-column count to the chosen paper size (up to 31 days per page), and the other forms adapt writing rows; dates and values are handwritten after printing.

- Japanese holiday data includes the [Cabinet Office](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) lists for **2026 and 2027** and **14 dates set by law for 2028**. The two 2028 equinox holidays are omitted pending publication in February 2027. When holidays are enabled, Preview and PDF output flag partial or missing years, including dates in full weeks, adjacent months and mini calendars. Undated refills do not show holidays.
- Punch-position guides are alignment references and do not guarantee a binder manufacturer's exact hole positions.
- Print-position offsets can move content and crop guides outside the printable PDF area, especially with exact-size output or tight A4/Letter imposition. Offsets do not automatically compensate for a particular printer's duplex feeding direction. Verify the actual print and adjust gradually.
- Supported date input is January 1900 through December 2100, with a maximum selected range of 60 months.
- Undated generation supports Monthly, Weekly, and Daily; Yearly remains dated. Each request supports 1–100 undated units.
- Very large date ranges, high PDF raster DPI, or constrained mobile devices can require substantial memory during PDF generation.
- A4 / US Letter imposition never silently scales a refill down. If it does not fit at full size, the app shows an error.
- Accurate physical output depends on the printer being set to **100% / Actual size**. Printer feed direction, non-printable margins, and duplex registration vary; alignment marks are checks, not automatic printer calibration.

## Dependencies

Planner Refill Maker has no external runtime dependency. PDF generation and layout logic are included in the single HTML build. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for repository notices.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).
