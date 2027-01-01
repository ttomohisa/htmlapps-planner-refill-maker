# Planner Refill Maker / システム手帳リフィルメーカー

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-planner-refill-maker/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-planner-refill-maker/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

[日本語版 README](README.ja.md)

A single-HTML planner refill generator for A5, Bible, Mini 6, Micro5, HB×WA5, Davinci Pocket, and custom sizes. It creates dated, undated, and note-paper layouts in the browser and exports exact-size or imposed PDFs without sending planner settings or generated content to an external server.

## 🚀 Live demo

### [Open Planner Refill Maker on GitHub Pages](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

GitHub Pages delivers the initial HTML. After it loads, calendar generation, previews, layout calculation, and PDF creation are processed locally on your device.

[![Planner Refill Maker screenshot](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-planner-refill-maker/)

[Japanese screenshot](assets/screenshot.png) · [Phone screenshot](assets/screenshot-mobile.png)

## Features

- **Settings and preview** — Compare the preset paper sizes at the same scale. Check marks and a light green background identify the selected size, type and layout. Invalid inputs keep the last valid preview on screen and block refill PDF creation and saving.
- **Planner sizes that match real paper** — A5, Bible, Mini 6, Davinci Pocket, Micro5, HB×WA5, portrait / landscape, and custom dimensions.
- **Monthly, yearly, weekly, daily, notes and trackers** — Choose a monthly grid or list, yearly calendars, weekly blocks, weekly pages with notes, vertical weeks, daily pages, or ruled, grid and dot paper.
- **Use-case refills** — Habit tracker (dated rows for checks), expense log (date, item, category, amount, and total), reading log (books, finish dates, thoughts), and weekly review (wins, challenges, next week, notes). Print 1–100 blank pages without entering private records.
- **Choose only the dates you need** — Day-level ranges for weekly and daily refills, period shortcuts, and daily weekday selection. Weekly and daily ranges are remembered separately.
- **Undated refills** — Create 1–100 monthly, weekly or daily units. Each spread produces two refill pages. Undated monthly lists retain the row numbers 1–31.
- **Monthly spread built for facing pages** — Equal-size day cells across both pages, with month/year and previous/next mini calendars on the left page.
- **Japanese holiday support** — Includes the published 2026–2027 lists and 14 dates for 2028. You can set separate Saturday, Sunday and holiday colors and toggle holiday names.
- **Print-focused appearance controls** — Minimal / Classic / Tight Margins, monochrome / accent output, five text-size levels, ruling weight, page numbers, and week numbers.
- **Ring-side layout handling** — Automatic or manual ring margin, mirrored left/right pages, first-page side selection, and optional punch-position guides.
- **Exact-size and imposed PDF export** — Save the refill at its physical dimensions, or place full-size refills on A4 / US Letter without scaling.
- **Duplex and finishing options** — Single-sided / long-edge / short-edge output, crop guides, and a 0–20 mm printer margin. Duplex output adds the blank faces needed to keep left/right spreads facing after binding.
- **Inspect before printing** — Preview individual refills, print sheets or bound spreads and create a trial PDF of the current selection. The enlarged preview supports 10–400% zoom, a 100% reset, fit-to-view, Ctrl+wheel, touch pinch, and dragging to pan. Tab to the enlarged paper to scroll with the arrow keys. Phone tabs switch between Settings, Preview, and PDF output.
- **Print-size test PDF** — Includes a 100 mm reference line, 50 × 50 mm box, and duplex alignment references. PDF generation can be cancelled.
- **Print-position calibration** — Adjust front horizontal/vertical and additional back horizontal/vertical offsets (-10 to +10 mm, 0.1 mm steps). The adjustment moves PDF artwork and crop guides together and is visible in the print-sheet preview. The size-test refill outline and duplex registration markers also use the offsets. A warning appears if artwork extends beyond the paper.
- **Local single-HTML operation** — Japanese / English UI, desktop / smartphone layout, local settings persistence, and no runtime API/CDN requests.
- **Reusable settings files** — Save your setup as local `.settings.json`, then review and restore it later. Stored settings and imported files are validated before use.

## Customize pages

Open **Page details** to show or hide the daily time grid, checklist, and notes, and adjust headings and checklist rows. Choose the extra block on weekly block pages or the ruling on the weekly notes page.

- **Vertical weeks** come in one-page and facing-page layouts, with equal or wider weekday columns, 60- or 30-minute divisions, an untimed layout, and an optional notes or checklist footer.
- **Ruling spacing** can be set separately for ruled, grid, and dot paper from 3 to 12 mm in 0.5 mm steps. The Notes list shows the current spacing for each pattern. Notes sections using the same pattern share that spacing.
- **Monthly lists** use one row per day and up to four named writing columns. The spread aligns date rows across both pages. Undated lists print numbers 1–31.
- **Personal days off and events** can repeat weekly or yearly, or apply to a specific date. Yearly pages use marks, and compact layouts may shorten names. Settings JSON includes these entries and the app can still read earlier settings files.

## Quick start

### Use the web demo

Open the [GitHub Pages demo](https://ttomohisa.github.io/htmlapps-planner-refill-maker/). No account or installation is required.

### Use the single HTML file

1. In **Assets** on the [latest GitHub Release](https://github.com/ttomohisa/htmlapps-planner-refill-maker/releases/latest), download `planner-refill-maker-vX.Y.Z.html`. X.Y.Z is the release number.
2. Open the downloaded file in a current version of Chrome, Edge, Firefox or Safari.
3. Choose a refill size and layout, then create the PDF.

Both the standard and smaller self-extracting (`.self-extract.html`) downloads open directly via `file://`. If your browser cannot open the self-extracting file, use the standard version. A checkout also includes [planner-refill-maker.html](planner-refill-maker.html) at the repository root.

## Usage

1. In **Paper & layout**, choose your planner size and orientation. For **Custom**, enter the width and height in portrait orientation. Select **Landscape** to see the rotated dimensions in the size list.
2. Select Monthly, Yearly, Weekly, Daily, Notes, or Trackers, then choose its layout.
3. Select the range or page count next to **Refill settings** to jump to its controls. Set a month range for Monthly / Yearly or a start and end date for Weekly / Daily. Weekly output includes each complete week touching the range. Daily can include all days, weekdays, or your selected weekdays. For Monthly / Weekly / Daily, choose Undated and a unit count when you want blank dates. Notes and Trackers each have an independent 1–100 page count. Weekly Vertical and Daily also let you set the time range.
4. Choose Monday or Sunday as the week start for monthly grids, yearly calendars and weekly layouts. Dated monthly grids can also show adjacent-month dates in empty cells.
5. Enable bundled Japanese holidays if needed. Adjust colors, style, text size, rules, page numbers, or week numbers under **Appearance**. For both Monday and Sunday starts, the week containing January 1 is week 1.
6. Keep the automatic ring margin or enter a value from 4 mm up to the displayed maximum (30 mm or 35% of the page width, whichever is smaller). If changing the size or opening an older setting makes a manual margin invalid, adjust it or select Auto before creating the PDF. On single-page layouts choose the starting side. Facing pages have fixed left and right sides.
7. Inspect the refill preview, jump directly to a month/week/day/page, or enlarge it. On phones, **Settings / Preview / PDF output** each remember their scroll position. Tap the current tab again to return to the top.
8. Check the refill dimensions, layout, date range and page count at the top of **PDF output**. Choose **Exact refill size**, **A4**, or **US Letter**. A4 / Letter keeps the refill at full physical size and automatically selects paper orientation / placement. Use **Printer margin** to leave space at the edges if your printer cannot print borderless.
9. Choose Single-sided, Long-edge flip, or Short-edge flip, and enable crop guides when needed. Inspect print sheets and, for duplex output, the bound-page view. A left-first spread begins with a blank front so its two pages face each other after binding; a final blank back is added when needed.
10. In **PDF output**, select **Create full PDF** or create a trial. A trial uses the selected refill page or spread, the displayed sheet (both sides for duplex), or the visible bound spread. You can cancel an export in progress.
11. Select **Save PDF** or **Save trial PDF**. On phones, the save button replaces the create button. If you select a different trial in Preview, **Save previous trial** still saves the original PDF.

If PDF creation is blocked, choose **Review inputs** in PDF output. Correct the highlighted field and create the PDF again.

When printing, choose **100% / Actual size** and do not use **Fit to page**.
If a test print is misaligned, open **Correct print alignment** in PDF export. Start with the front horizontal and vertical values; positive numbers shift the output toward the right or bottom of the PDF. Select duplex printing to show back-only corrections, which are added to the front values. Use **Save print-size test PDF** to check alignment. Your full or trial PDF stays available until you change an output setting. The 100 mm reference remains fixed; the outline and registration marks follow the correction. This cannot fix printer scaling or guarantee alignment, and content may be clipped at the page edges.

The default printer margin is **0 mm**, preserving the existing maximum-fit layout. Crop guides near the paper edge may be clipped by a printer. For example, two A5 refills fit on A4 with 0 mm margin, while a 5 mm margin allows one A5 refill per side; the refill itself is never shrunk. Print a trial or the size/alignment test before a large batch, and match the printer's flip-edge setting to the PDF.

Help and confirmation dialogs pause background scrolling while open. Scroll inside the dialog to reach all content, including on short screens.

Above 600 px, the introduction includes the **Fully local processing** badge, and the footer shows the version, MIT license and GitHub link. At 600 px and below, both the introduction and the footer are hidden. **About this app** at the bottom of **How to use & notes** is available at every width.

### Reuse a setup

Open **Ring & appearance → Appearance → Save settings (.settings.json)**. The download uses the editable PDF filename stem. The file includes the period, page count and personal days off and events. It excludes the PDF, filename and language preference. Correct any invalid active fields first.

Choose **Load settings (JSON)**, select a supported file up to **64 KiB**, review its size, layout, and period/page count, and confirm replacement. Save any PDF you want to keep first. Confirming the replacement clears the generated PDF and returns Preview and the trial selection to the first refill. Cancelling or selecting an invalid file leaves your settings, preview position and PDF intact.

The current settings file format is v5. Versions 1–4 are also accepted. Missing print offsets default to 0 mm and missing tracker settings default to one habit tracker page. Weekly and daily ranges in v1 expand from the first day of the start month to the last day of the end month.

If saved browser settings cannot be read, the app shows defaults and preserves the original record. Automatic saving stays paused until a confirmed import or reset. If storage is unavailable, settings may work only for this session; save a JSON file to keep them.

## Privacy and runtime network protection

**Fully local processing** means your browser handles settings files, calendars, previews and PDF creation on your device.

The generated app includes a Content Security Policy with `connect-src 'none'`. It does not require a runtime API or CDN. Settings that are remembered are stored in browser local storage.

GitHub Pages needs a connection for the initial HTML request. Open the downloaded HTML for offline use. Clearing browser data removes locally saved settings, so export a settings file before clearing it.

## Limitations

- Use-case refills are **blank printable forms**, not electronic expense, habit, or reading trackers. The habit grid adapts its day and habit-column count to the chosen paper size (up to 31 days per page), and the other forms adapt writing rows; dates and values are handwritten after printing.
- Japanese holiday data includes the [Cabinet Office](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) lists for **2026 and 2027** and **14 dates set by law for 2028**. The two 2028 equinox holidays are omitted pending publication in February 2027. When holidays are enabled, Settings, Preview and PDF output flag partial or missing years, including dates in full weeks, adjacent months and mini calendars. Undated refills do not show holidays.
- Punch-position guides are alignment references, not universal hole templates. Portrait Micro5 uses five marks 19 mm apart; landscape Micro5 uses only a center tick because the binding edge is too short. Compare a real-size trial print with your binder and punch before punching holes.
- Print-position offsets can move content and crop guides outside the printable PDF area, especially with exact-size output or tight A4/Letter imposition. Offsets do not automatically compensate for a particular printer's duplex feeding direction. Verify the actual print and adjust gradually.
- Supported date input is January 1900 through December 2100, with a maximum selected range of 60 months.
- Undated generation supports Monthly, Weekly, and Daily; Yearly remains dated. Each request supports 1–100 undated units.
- Very large date ranges, high PDF raster DPI, or constrained mobile devices can require substantial memory during PDF generation.
- A4 / US Letter imposition never silently scales a refill down. If it does not fit at full size, the app shows an error.
- Accurate physical output depends on the printer being set to **100% / Actual size**. Printer feed direction, non-printable margins, and duplex registration vary; alignment marks are checks, not automatic printer calibration.

## Publish with GitHub Pages

The repository includes a GitHub Pages workflow.

1. Push the repository to GitHub as `htmlapps-planner-refill-maker`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main`, or run the Pages workflow manually from Actions.
4. The app is then available at `https://ttomohisa.github.io/htmlapps-planner-refill-maker/`.

## Development and build layout

The build uses these files.

```text
.
├─ src/index.template.html       # Application template
├─ planner-refill-maker.html    # Checked-in standalone copy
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

On Windows, use PowerShell and Node.js 22 or newer. To update the checked-in HTML, commit the source changes first. The build links to the last commit that changed a build input. With uncommitted inputs or no Git history, it links to the repository and omits the revision.

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-powershell-syntax.ps1
.\build-standalone.bat
Copy-Item -Path .\dist\index.html -Destination .\planner-refill-maker.html
```

Run the repository checks, then commit the regenerated HTML separately.

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-repository.ps1
```

The build creates `dist/` locally. Edit `src/index.template.html` and regenerate the standalone copy. See [Offline verification](VERIFY_OFFLINE.md) for checks on both distributions.

## Publish a GitHub Release

Merging a version bump into `main` automatically runs **Deploy standalone app to GitHub Pages**. The workflow builds and checks the selected commit once, then uses the same verified HTML bytes for Pages and the versioned GitHub Release. Changes to build inputs require an increased version; documentation-only commits do not rebuild the public distribution.

For manual publication, open **Actions → Publish release → Run workflow**, select **main** and enter the version from `app.config.json` without `v` (for example, `1.4.3`). This uses the same distribution workflow. If an enabled Pages deployment has not succeeded or the live files do not match, publication stops rather than creating a divergent Release.

The workflow creates a tag at the selected main-branch commit, includes the corresponding changelog section, and publishes three files:

- `planner-refill-maker-v1.4.3.html` — readable standalone app.
- `planner-refill-maker-v1.4.3.self-extract.html` — gzip self-extracting standalone app.
- `SHA256SUMS.txt` — SHA-256 checksums of both HTML files.

A retry can reuse the verified build rather than generate different bytes. If the exact tag, public Release, checksums and enabled Pages distribution already match, the workflow makes no changes. Conflicting or incomplete tags and draft releases require inspection; they are not overwritten. After a failed run, inspect its summary and retry the failed jobs if appropriate. Release creation requires the normal repository workflow permissions. If Pages is deliberately disabled, the Release can still be published. Enable Pages before the next version publication; restoring an existing version requires the retained exact files rather than a fresh build.

## Dependencies

Planner Refill Maker has no external runtime dependency. PDF generation and layout logic are included in the single HTML build. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for repository notices.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

Open **About this app** to find the source address and read the full MIT license offline. **Copy version info** copies the app name, version, UTC build time, distribution format (`readable` or `self-extract`) and source revision when available. If the browser blocks copying, the same text is selected for you to copy manually. It excludes your entries, filenames and file paths.
