# Planner Refill Maker — APP_SPEC

## 1. Product identity

- **English name:** Planner Refill Maker
- **Japanese name:** システム手帳リフィルメーカー
- **Current version:** 1.4.3
- **Purpose:** Create dated, undated, and note-paper planner refills in exact physical sizes and export them as exact-size or A4 / US Letter print PDFs.
- **Primary users:** People who use ring-system planners such as A5, Bible, Mini 6, Micro5, HB×WA5, and Davinci Pocket.
- **Standalone builds** — `dist/index.html` and `dist/index.self-extract.html`. Releases distribute both under versioned names with `SHA256SUMS.txt`. The checked-in copy is `planner-refill-maker.html`.

## 2. v1.4.3 product scope

The product is a focused refill generator. Users select a planner size, choose a dated, undated, or note layout, preview it, and export a correctly sized printable PDF without manually calculating ring margins, imposition, duplex order, or crop marks.

Current scope:

- Optional print calibration: front horizontal/vertical correction and additional back-only horizontal/vertical correction, each -10 to +10 mm in 0.1 mm steps, defaulting to 0 mm.
- The `purpose` type has four layouts (habit tracker, expense log, reading log and weekly review) and a shared 1–100 page count, default 1. Notes keeps its own count.

- Preset and custom planner sizes.
- Year, monthly, weekly, daily, ruled, grid, dot, and four purpose-specific blank forms.
- Month-level monthly/yearly ranges, day-level weekly/daily ranges, daily weekday filters, and Monday/Sunday week starts.
- Undated monthly/weekly/daily refills, with 1–100 units per request.
- Japanese holidays from the published 2026–2027 lists and the 14 dates determined by statute for 2028.
- Ring-side margin and left/right page mirroring.
- Actual-size PDF export.
- A4 and US Letter print imposition.
- Crop guides, duplex layout, and a print-size test page.
- Paper-edge margins, correctly facing duplex spreads, and trial output of the selected refill, sheet or bound spread.
- Thumbnail layout choices, mobile page tabs, refill/sheet/bound previews, and accessible enlarged preview.
- Japanese and English UI.
- Fully local, single-HTML distribution with no runtime network requests.

### v1.4.0 preview inspection and layout thumbnails

- Each purpose-specific layout row has a distinct inline SVG illustration of the printed checkbox grid, expense ledger, reading list, or review sections. Use no external icons or fonts.
- The enlarged preview has native zoom controls (minus / current percentage / plus), 100% reset and Fit to view. Default is 150%, range is 10–400%, with 25-percentage-point button increments. New windows reset to 150%; preview redraws retain the current zoom.
- Inside the enlarged preview, Ctrl+mouse wheel (and Command+wheel on macOS trackpads) and a two-finger touch pinch zoom around the pointer/finger midpoint. Single-finger scrolling remains native; a mouse can drag the magnified preview. The ordinary wheel still scrolls.
- Zoom changes the displayed paper boxes and the containing scroll range, not the underlying PDF scale, ring margins, generated file, current selected page, or settings backup. The same behavior applies to refill, imposed sheets, and bound previews.
- Controls have 44 px tap targets and localized Japanese/English accessible labels. Enter and Space activate the focused zoom control without closing the dialog. Escape, close, and a click on the backdrop dismiss the dialog and restore focus.

### v1.4.0 purpose-specific forms

- **Habit tracker**: numbered day rows, checkbox columns with writable blank habit headers, and an explicit printed day count. The number of rows and columns varies with physical paper size (up to 31 day rows on A5); no calendar date is inferred or printed.
- **Expense log**: ruled entries with date, item, amount and an optional category column at larger widths, plus a blank total row. Compact paper does not print a cramped category column.
- **Reading log**: blank book title, finish date and thoughts fields for multiple books, with item count and writing area scaled to physical height.
- **Weekly review**: writing sections for wins, challenges, next week, and notes; each section has ruled lines sized for the paper.
- All use-case layouts are **unfilled paper templates**, not trackers or spreadsheets that capture user records. No data entry beyond the paper format and page count is required.
- Canvas preview and PDF draw from the same functions with left/right ring-safe content boxes, line/font presets, custom dimensions, printed page-number options, and paper imposition (exact/A4/Letter, long/short-edge duplex).
- The `purpose` type uses `purposeCount` (1–100 integer), separate from `notesCount`. Invalid active input drafts block PDF and settings save; switching types does not erase existing notes or date settings.
- Settings export becomes formatVersion 5 and includes `purposeCount` and `layoutByType.purpose`. Prior settings formats 1–4 continue to import with a default of one purpose page and habit-tracker layout. Legacy localStorage settings also migrate.
- Check A5, Bible, Mini6 and Micro5 dimensions in both Japanese and English, on smartphone and desktop. On small sheets, avoid tiny unwritable fields. Both versions of standalone HTML remain offline-capable without runtime network requests.

### v1.2.0 page customization

- Daily time grid, checklist, and notes can be enabled independently with at least one visible. Active sections fill the available space. Users can change section labels, sidebar width, checklist rows, and notes ruling.
- Weekly block extras can be notes, checklist, or blank. Weekly + notes supports configurable ruling. Vertical weeks add a facing spread, equal or weekday-priority columns, 60/30-minute or untimed divisions, and an optional footer.
- The optional ruling override is shared by notes paper and matching sections. Each pattern accepts 3–12 mm in 0.5 mm steps. Existing settings retain their prior spacing when no override is specified.
- Monthly lists support one or two pages, 1–4 named writing columns, and aligned date rows on spreads. An undated month list uses generic day numbers 1–31.
- Personal dates support one-time dates, weekly weekdays, and annual month/day values, with up to 100 enabled or disabled entries. February 29 repeats only in leap years. Date annotations distinguish days off and events, retain official holiday labels where possible, and indicate additional entries when space is limited. Yearly pages show marks. Undated pages omit personal dates.
- The current settings JSON is v5, retaining the validated customization and print-correction fields while adding use-case page count and layout. Versions 1–4 remain accepted with legacy defaults. Personal dates remain included in settings backups and processed locally.
- These layouts use the shared preview/PDF drawing path and the existing actual-size and duplex planners.

### v1.3.0 printing calibration acceptance criteria

- Apply the front correction to every generated single-sided or duplex front output face, after physical imposition or exact-size rendering. Apply front plus back correction to duplex back faces, after existing back mirroring and any 180-degree rotation. Positive values move output to the PDF's right or bottom; no printer-specific physical-edge auto-detection is assumed.
- Translate the artwork and crop marks together without changing its physical dimensions, slot count, duplex pairing, or ring-side layout. The print-sheet preview uses the same correction. Bound/cut refill preview remains unchanged because its content relative to the cut edges does not change.
- Apply the front offset to the size-test refill outline and front duplex alignment targets, and front+back to the duplex back target. Leave the 100 mm size reference unshifted.
- Show a warning when any occupied placement at the configured offsets would cross the PDF paper boundary. Include mirrored backs and all occupied sheets. Ignore unused slots and leading or trailing blank faces. Exact-size paper is also subject to clipping. Users should print at 100% scale and check actual results; this is not automatic physical printer calibration.
- Empty or out-of-range active correction drafts block PDF and size-test creation, prevent saving old output, and are focused in the Output tab. A back-only invalid draft does not block single-sided output. Leaving a numeric field normalizes it to a tenth within the allowed bounds.
- Correction inputs stay top-aligned across columns. Empty error messages occupy no space; invalid values show a wrapped message immediately beneath their own input without shifting the other input. Invalid inputs receive aria-invalid. The inline range note remains brief: ±10 mm for each correction, in 0.1 mm steps.
- Daily weekday controls separate quick select actions from the seven individual weekday checkboxes. Quick actions reflect whether exactly all seven or exactly Monday–Friday are selected via aria-pressed; a custom subset leaves both unpressed. The current day count is exposed in Japanese and English.
- All four corrections default to 0 mm. They were introduced in settings v4 and remain in v5. Versions 1–3 migrate with zero corrections. Preserve unreadable settings.

### v1.4.2 settings and navigation

- Keep the native radio inputs, arrow keys, full tappable labels and visible keyboard focus. Use green highlighting and a check mark for the selected paper, refill type and illustrated layout. The selected phone tab uses the same background and a heavier icon and label. Keep tap targets at least 44 px and omit inset bars from selected controls.
- Draw the preset papers at a common scale and rotate each miniature with its dimensions. Represent a custom paper with a dashed outline and fit large custom sizes within the available space. The faint grid behind the preview is a screen aid only.
- Show the current date range or count beside Refill settings and in the collapsed content section. The shortcut opens the section and focuses its summary, leaving the software keyboard closed. Use whole years for yearly layouts, a unit count for undated layouts and page counts for Notes and Trackers.
- Show the refill dimensions, layout, range when applicable and full content page count in PDF output. Keep the trial target separate. Suppress this summary while the size, range or count is invalid.
- Display each preset and the selected custom size as width × height in the current orientation. Custom inputs always store portrait dimensions. Show each note layout’s current ruling interval using the same millimetre value as the preview and PDF.
- At 600 px and below, show one white workspace panel on a light paper background with an opaque header and bottom bar. At 601–900 px, the preview scrolls with the single column. Only the wide, side-by-side layout pins the preview. A landscape print diagram fits both sides inside its column at phone widths.
- Omit week start and adjacent dates on monthly lists. Hide the first-side selector for fixed spreads. Keep the choices when switching back.
- Review inputs opens the relevant panel and disclosure and focuses the invalid field. A missing, reversed or overly distant end date points to the end field when the start is valid. Show weekday errors only after the daily date range is valid. Update error text when the language or active type changes without committing an invalid draft.

### v1.4.2 preview, mobile output and holiday coverage

- Refill trials keep the selected unit and any visible side filter. Print sheet trials reproduce one physical sheet with its original slots, blank faces, back rotation and print offsets. Bound trials use the visible content pages, adding the blank faces needed for the selected binding. Hidden side filters have no effect on these two views.
- Freeze the trial before generation. Show its target before export and retain the original label and filename suffix after navigation. Use one-based `-trial-sheet-N` and `-trial-bound-N` suffixes alongside the existing refill naming scheme. A new selection can be printed without changing the date range or discarding a completed trial on navigation.
- Label the full PDF action explicitly and reserve the download arrow for Save. When the current PDF is ready, highlight Save alone. After changing the trial target, restore the full PDF action and keep the previous trial available as a secondary action.
- On screens up to 600 px wide, keep independent scroll positions for Settings, Preview and PDF output during the session. Restore focus without scrolling away from that position. Tapping the active tab again returns that tab alone to the top. Keep completion messages clear of the dock and show Save in place of the matching create action, even when switching from a full PDF to a trial. Identify the completed PDF below both actions and count content pages separately from sheets. Restore the action when the result is stale or a different trial is selected.
- The [Cabinet Office](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) lists 2026 and 2027 in full. For 2028, include only the ten fixed dates and four Mondays determined by the holiday law and the National Foundation Day ordinance. Omit both equinox holidays pending the February 2027 publication. Recheck the complete list, including any substitute or intervening holidays, at that time.
- With Japanese holidays enabled, display missing or partial coverage in Settings, Preview and PDF output, even when the date controls are collapsed. Include actual week boundaries, filtered daily dates, adjacent cells and mini calendars. Identify years that occur only in adjacent months. Suppress warnings for complete coverage, undated layouts, notes and purpose pages.

## 3. Appearance and holiday data

**Holidays / Style / UX**

Add useful print appearance controls without turning the app into a free-form designer. The primary flow remains size → layout → content → print; lower-frequency appearance and persistence controls live in a secondary collapsible section.

Use published Cabinet Office lists where available. Label partial years explicitly and include only dates fixed by law until the official list is published. See the v1.4.2 coverage rules above.

Appearance choices must affect both the interactive preview and PDF renderer: Minimal / Classic / Tight Margins density, monochrome / Browser Kitty accent output, text size, ruling weight, physical page numbers, and weekly week numbers. Settings are stored only in local browser storage and can be reset with confirmation.

## 4. Core flow

1. Open the app locally or on a static host.
2. Select A5, Bible, Mini 6, Davinci Pocket, Micro5, HB×WA5, or Custom.
3. Select portrait or landscape.
4. Choose Monthly, Yearly, Weekly, Daily, Notes or Trackers and a layout.
5. For dated refills, set the month or day range and applicable weekday, week and hour options. Choose 1–100 units for undated refills or 1–100 pages for Notes or Trackers. Set optional ruling under Page details.
6. Enable Japanese holidays when needed, review coverage and adjust optional appearance settings.
7. Configure ring-side margin, first-page side, and optional punch guides.
8. Choose PDF output: Exact refill size, A4, or US Letter.
9. Choose Single-sided, Long-edge flip, or Short-edge flip. For A4 / Letter, set paper-edge margin and inspect actual front/back content, automatically selected paper orientation, rows/columns, sheets required, and optional crop guides.
10. In duplex mode, prepend a blank front when the first content page is a left page, then append a blank back if needed. Explain blank faces separately from content-page counts.
11. If the refill cannot fit at full size, show an error and do not enable print-sheet PDF creation.
12. Inspect the refill, print-sheet, or duplex bound view with direct navigation or enlarged preview. Create the full PDF or a distinctly named trial of the active selection. Generation can be cancelled.
13. Optionally save a print-size test PDF containing a 100 mm reference line, a 50 × 50 mm box, a full-size refill outline when it fits, and paired alignment references for duplex.
14. If any refill or print setting changes after generation, invalidate the old PDF and require regeneration. Empty or invalid active inputs also invalidate output, even while the preview retains the last valid settings. Recheck the actual inputs before create/save and before committing an asynchronous result. Any intervening active setting/draft edit invalidates an in-flight generation, including A → B → A changes.
15. Change language between Japanese and English without reloading.


### Holiday and appearance rules

- Saturday, Sunday, and Japanese holiday text colors are independently configurable and saved locally.
- Holiday color takes precedence when a holiday falls on Saturday or Sunday.
- Holiday names can be shown or hidden on Monthly, Weekly, and Daily layouts. Yearly mini calendars use color/emphasis only because their cells are intentionally compact.
- The supplied Planner Refill Maker SVG is used for both `favicon.svg` and the app header icon.
- Include the full published 2026 and 2027 lists and 14 statutory dates in 2028.
- Source: Cabinet Office, Government of Japan, “National Holidays” / 「国民の祝日について」.
- Runtime network requests are not used to retrieve holiday data.
- Coverage is checked against dates actually rendered, including full-week spillover, visible adjacent-month cells, and mini calendars. If any rendered date is outside coverage, the UI says that data is unavailable and leaves those dates unmarked. Undated output shows neither holiday data nor a coverage warning.
- Holiday emphasis must not depend on color alone; weight/background treatment is also used.
- Minimal / Classic / Tight Margins are bounded presets, not a free-form designer.
- Accent output may use Browser Kitty `#16624F`; monochrome remains the default.
- Saved settings remain local to the browser and contain configuration only.

## 5. Preset sizes

| Preset | Width | Height |
|---|---:|---:|
| A5 | 148 mm | 210 mm |
| Bible | 95 mm | 170 mm |
| Mini 6 | 80 mm | 126 mm |
| Davinci Pocket | 76 mm | 126 mm |
| Micro5 | 62 mm | 105 mm |
| HB×WA5 | 148 mm | 170 mm |

Preset labels always show dimensions so similarly named standards are not ambiguous.

## 6. Custom size

- Width: 40–300 mm.
- Height: 60–400 mm.
- Step: 0.1 mm.
- Do not clamp while the user is typing.
- Normalize to the accepted range on `change` / `blur`.
- Invalid intermediate values must not crash or distort the last valid preview. They block PDF creation/saving and the print-size test until repaired or a preset size is selected.

## 7. Orientation model

Stored preset/custom dimensions remain portrait-base dimensions. Landscape swaps effective width and height without mutating base dimensions.

## 8. Monthly layouts

### Monthly · one page

- One physical page per month.
- Seven weekday columns.
- Six fixed week rows.
- Optional adjacent-month dates.

### Monthly · spread

- One month uses two facing physical pages.
- An information rail and the first three weekday columns appear on the left; the final four weekday columns appear on the right.
- Both pages keep the same six week rows.
- Left and right pages use mirrored ring-side margins.
- The previous/next mini calendars stay centered inside the information rail, with equal side padding in both the shared Canvas preview and PDF output.

## 9. Yearly layouts

### Year · one page

- One physical page per calendar year.
- Twelve mini calendars, January through December.
- Weekday order follows Monday/Sunday week-start setting.
- If the selected month range touches only part of a year, that year preview still represents the complete calendar year.

### Year · spread

- Two facing pages per calendar year.
- January–June on the left page.
- July–December on the right page.
- Page count is two pages per included calendar year.

## 10. Weekly layouts

### Weekly block

- One physical page per week.
- Seven day blocks plus one memo block in a 4 × 2 arrangement.
- Weekday order follows the selected week start.

### Weekly + notes

- Two facing pages per week.
- Left page contains seven day rows.
- Right page is a notes page with configurable ruling.
- Page count is two pages per generated week.

### Weekly vertical

- One physical page per week.
- Seven weekday columns plus a time-label column.
- User-selectable start/end hour.
- Start hour: 0–23; end hour: 1–24; end must be later than start.
- Hour settings are normalized on `change` / `blur`, not while typing.


## 11. Daily layout

- One physical page per included calendar day in the selected day range. All weekdays, weekdays only, or a custom nonempty weekday selection is supported.
- Header shows the date and weekday.
- Main area contains a time schedule plus TODO and Notes sections.
- Start/end hour controls are shared with Weekly Vertical and appear for Daily.
- Daily pages follow the same page-side alternation and ring-margin model as other one-page layouts.

## 12. Note-paper layouts

- Ruled, Grid, and Dot-grid layouts.
- User selects 1–100 pages.
- Default ruling uses 7 mm for ruled paper and the legacy 4/5 mm choice for grid and dot. Each pattern supports a 3–12 mm override in 0.5 mm steps. Preview and PDF share millimeter-based spacing across page sides, sizes, orientations, and styles.
- Note-paper page count replaces date-range controls while Notes is selected.

## 13. Weekly range rule

Weekly pages are generated from the week containing the selected start date through the week containing the selected end date. Boundaries use the selected Monday/Sunday week start.

Examples:

- A single selected day produces its complete week; a range crossing a week boundary produces both weeks.
- Weeks may contain dates from adjacent months.
- Changing Monday/Sunday start recalculates the generated weekly boundaries.

This rule avoids cutting off partial weeks. Migrated version-1 month ranges expand from the first day of the start month through the last day of the end month, preserving their previous weekly output.

## 14. Date model

- Supported month input: January 1900 through December 2100. Day inputs: 1900-01-01 through 2100-12-31.
- Maximum selected month range: 60 months.
- End must be equal to or later than start. Weekly and daily keep separate day ranges; Monthly/Yearly retain month controls. Shortcuts use the user's local current date, then calculations use UTC date-only values.
- Date-only calendar calculations use UTC constructors/getters to avoid timezone/DST shifts.
- Leap years and cross-year ranges must render correctly. Include the year in daily navigation and trial labels when the selected period spans years.
- The preview index is reset/clamped safely after range or refill-type changes.
- An empty daily weekday selection or a range with no included days blocks output with visible guidance.
- Undated Monthly/Weekly/Daily uses 1–100 units, preserving headings, time labels, ruling, and blank date fields. Spread units produce two content pages. No placeholder calendar dates, holiday names/colors, mini calendars, or week numbers may leak into preview/PDF/title/filename. Yearly and Notes ignore inactive date-mode fields.


## 15. Ring-side margin model

- Automatic defaults: A5 15 mm, Bible 12 mm, Mini 6 10 mm, Davinci Pocket 10 mm, Micro5 8 mm, HB×WA5 15 mm, Custom 12 mm.
- Manual range: 4 mm to the smaller of 30 mm or 35% of the oriented page width. The number field accepts decimal values within the displayed range. An invalid manual draft (including one restored from older settings or made invalid by resizing) is not silently changed. The summary flags it and refill/trial PDF export and settings-file save are blocked until it is corrected or Auto is selected. The dimension-only print-size test remains available.
- A right-hand page reserves the larger margin on its left edge.
- A left-hand page reserves the larger margin on its right edge.
- One-page layouts alternate page sides beginning from the selected first-page side.
- Monthly Spread, Year Spread, and Weekly + Notes keep fixed left/right semantics regardless of the first-page setting.
- Ring-side margin changes affect preview and PDF rasterization while preserving the physical page MediaBox.
- Optional punch marks are alignment guides only; they do not claim exact binder-hole specifications. For portrait Micro5, center five marks at 19 mm pitch and 6.35 mm from the ring edge (reference: [CARL GP-6 product specifications](https://www.carl-remakefactory.jp/items/100893524)). For Micro5 landscape the short binding edge cannot accommodate the 76 mm span, so show a center tick instead of hole marks. All other sizes retain the existing approximate marks. Compare a real-size trial print against the actual binder/punch before use.

## 16. Print-sheet imposition

- Output choices: Exact refill size, A4, and US Letter.
- A4 dimensions: 210 × 297 mm; US Letter: 215.9 × 279.4 mm.
- For A4 / Letter, portrait and landscape paper orientations are evaluated automatically.
- The orientation with the highest number of unscaled refill pages per sheet is selected.
- A paper-edge margin of 0–20 mm reduces the usable paper rectangle before fit and placement. UI presets are 0, 3, 5 mm and Custom; custom input uses 0.5 mm steps. The default is 0 mm for compatibility, with a visible paper-edge clipping note. Exact-size output ignores this inactive margin.
- Refill pages are placed row-major in their original sequence. Empty final slots remain blank.
- The app never reduces refill dimensions to force a fit. If neither paper orientation can contain one refill page, print-sheet output is blocked with an inline message.
- Optional crop guides draw the exact outer rectangle of each refill plus short corner extensions where available.
- The print-layout preview shows paper orientation, columns × rows, pages per sheet, and resulting sheet count.
- Print-size test PDF uses A4 by default and US Letter when Letter output is selected. It contains a 100 mm line and 50 × 50 mm box plus a full-size refill outline when it fits. Duplex tests provide front/back alignment references and matching flip-edge instructions. An exact-size test uses A4 with no hidden printer margin. Saving a test leaves a valid full or trial PDF available for download.
- Help and the PDF output instructions explain how to print at 100% / Actual size and avoid Fit to page.
- Crop guides stay within the paper bounds. Nonzero margins can reduce slot counts without shrinking refills: A5 on A4 has two slots at 0 mm and one at 5 mm.
- Duplex output mirrors back-side slots according to long-edge / short-edge flip and consumes the same padded print sequence as exact output and previews.

## 17. Duplex printing

- Modes: Single-sided, Long-edge flip, Short-edge flip.
- Logical content pages, padded physical faces, and imposed sheets are separate concepts. Logical page numbers never count padding blanks.
- Duplex prepends a blank front when the first logical page is left-sided, then appends a blank back when the resulting face count is odd. For two spreads `[L1,R1,L2,R2]`, the prepared sequence is `[blank,L1,R1,L2,R2,blank]`; the first spread's left and right pages face after binding.
- Exact-size PDF uses this prepared sequence. A4 / US Letter pairs consecutive prepared faces into refill leaves and batches leaves into available sheet slots. Single-sided output has no duplex padding.
- Back-side slot positions are mirrored according to paper orientation and selected flip edge.
- When the printer flips about a horizontal paper axis (portrait short-edge / landscape long-edge), rotate back artwork 180° so cut refills remain upright when turned on their left/right ring edge. Apply this to exact back faces and imposed back slots, using actual paper dimensions; sheet preview shows the physical rotation and bound preview shows readable content.
- Long-edge and short-edge settings must be matched in the printer dialog; the app explains this rather than attempting printer control.
- Front/back previews label actual content and blank faces; bound preview shows facing pages and is disabled in single-sided mode.
- Duplex mode participates in the PDF freshness signature.

## 18. Preview and navigation

- Preview keeps the configured physical page width/height ratio.
- One-page layouts show one page; spread / Weekly + Notes show two facing pages.
- Current unit, position, physical dimensions, selected layout, and generated page count are visible.
- Navigation unit changes by refill type: month, year, or week.
- Previous/next controls disable at range boundaries.
- Direct unit navigation, individual spread-side inspection, and an enlarged native dialog are available. The enlarged paper is a labeled region in the Tab order with visible focus and native arrow-key scrolling. Escape, backdrop and Close dismiss the dialog and restore focus.
- Preview modes are Refill, Print sheets, and Bound. Show the duplex setup hint only when Bound is unavailable. Keep the selected page and view out of saved settings and the PDF freshness signature so navigating does not invalidate a PDF.
- Left/Right arrow navigation is available when focus is not inside an input and the help dialog is closed.
- Desktop: settings and preview are side by side and preview remains sticky. Preview controls share a compact row when the panel is wide enough. The preview stage fits the remaining viewport height, reserving room for controls, the explanatory note, and the mobile dock. Landscape paper uses its natural height without a tall empty stage; very short windows retain a usable minimum and can scroll.
- Smartphone: the adapted canonical bottom bar switches between Settings, Preview, and PDF output at 600 px and below; only the active page is shown. Preserve entered values and make errors reachable across tabs. Bottom safe-area spacing prevents controls from being covered. No page-level horizontal scrolling is allowed.

## 19. Privacy and data

- User-selected settings JSON files are accepted locally under the bounded settings-file contract below.
- No setting or generated calendar data is sent outside the browser.
- No runtime network request, analytics, telemetry, or external font.
- CSP keeps `connect-src 'none'`.
- Language preference and planner configuration may be stored locally in browser storage.
- Saved settings contain configuration only; no generated PDF bytes or calendar files are persisted.
- Release PDF download URLs on page exit. If Back or Forward restores the live page, Save must still download the same in-memory PDF when the settings are valid and unchanged.
- A confirmed reset replaces the saved planner configuration with defaults. If browser storage is unavailable, defaults still apply in memory and a persistence warning remains visible.
- Holiday, appearance, ring, and print settings are part of the generated PDF signature, so changing them invalidates stale output.

## 20. UX and accessibility

- Browser Kitty brand color `#16624F`.
- SVG icons rather than emoji for UI controls.
- Visible focus and keyboard-operable controls.
- Radio semantics for size/orientation/refill/layout/week-start choices.
- Roughly 44 px touch targets for primary controls.
- Only layout choices relevant to the selected refill type are shown.
- Show hour controls on timed Weekly Vertical and Daily layouts only when their time grid is enabled.
- Offer adjacent-month dates only for dated monthly grids.
- Help dialog scrolls fully on narrow/short viewports.
- About this app is a collapsible section at the bottom of Help at every width, showing the version, MIT license and generation date (UTC) in a simple list. The complete project MIT copyright and license text is available offline in a nested disclosure and matches LICENSE. Dependency counts remain internal metadata. The header has no version badge.
- Header typography, icon size and language/Help actions retain the planner workspace width. The app name is the page's primary heading. Omit a separate hero heading. A short localized description explains planner-sized PDF calendar and note pages.
- Above 600 CSS px, show the introduction with its local-processing shield badge and the footer with the version, MIT license and GitHub repository link. Hide the introduction, badge and footer together at 600 px and below.
- The live settings summary is a five-row definition list; size and physical dimensions share one row. Print guidance uses plain text separated from controls, while clipping warnings remain visually distinct. Long values wrap without horizontal overflow.
- Fit Japanese and English controls at 320 px through desktop widths.
- Invalid date/time ranges produce inline guidance. Empty numeric drafts remain invalid on blur; finite numeric values retain the existing range normalization.
- PDF readiness validates only applicable fields: custom size only for Custom, month/day dates only for the active dated type, weekday selection only for dated Daily, undated count only for undated Monthly/Weekly/Daily, note count only for Notes, hours only for Daily / Weekly Vertical, paper-edge margin only for imposed output, and manual ring margin only in Manual mode.
- Print-size test validity depends on dimensions. It must not download stale results if settings change or dimensions become invalid during generation.

## 21. Browser target

Current stable desktop and mobile Chromium, Firefox, and Safari where the template itself is supported. Direct `file://` opening remains a distribution requirement.

## 22. Historical v1.0.0 acceptance criteria

These record the original release. Current behavior and coverage are specified in section 2.

- App metadata reports version 1.0.0.
- All v0.7.0 Monthly / Yearly / Weekly / Daily / Notes, ring margin, exact-size PDF, imposition, crop-guide, and duplex behavior remains available.
- Japanese holiday toggle is available for dated layouts and defaults on for Japanese UI / off for English UI on a clean browser profile.
- Bundled holiday data exactly covers the Cabinet Office 2026 and 2027 publication used for this release, including substitute / citizen holidays listed there.
- Selecting a period containing an uncovered year shows a plain-language unavailable-data note; the app does not generate or estimate missing holidays.
- Monthly, yearly mini-calendar, weekly, and daily previews visibly distinguish bundled holidays without relying on color alone.
- Exported PDFs apply the same holiday emphasis to Monthly, Yearly, Weekly, and Daily pages.
- Minimal, Classic, and Tight Margins presets update the preview and PDF renderer; Tight Margins reduces printable outer margins rather than acting as a CSS-only preview change.
- Monochrome is the default print style. Accent mode uses Browser Kitty `#16624F` only as an accent and remains readable when printed without color.
- Text size can switch among Small / Standard / Large / X-Large / Max in preview and PDF output.
- Ruling can switch between Light / Standard in preview and PDF output.
- Optional physical page numbers appear in sequential order in preview and exported logical pages.
- Optional week numbers follow the selected week start. The week containing January 1 is W1 of the new year, including when it begins in December. Weekly headings spanning New Year show both years.
- Appearance controls live in a secondary collapsible `見た目 / Appearance` section and do not interrupt the primary size → layout → content → print flow. Settings continue to persist locally within that section.
- Settings automatically restore from local browser storage after reload, including nested layout choices.
- Reset settings asks for confirmation, replaces saved planner settings with defaults, and restores the language-appropriate default holiday state.
- Changing holiday or appearance settings after PDF generation invalidates stale output and requires regeneration.
- A5 portrait PDF MediaBox remains 148 × 210 mm, and A4 / US Letter imposition remains unscaled.
- Long-edge / short-edge duplex slot mirroring and odd final blank-back behavior remain correct.
- Japanese / English switch works without reload and redraws holiday names / Daily labels correctly.
- No page-level horizontal scrolling occurs at 360 px width with the Appearance section expanded.
- Source retains the template embedded-asset API and toast component.
- `__APP_ICON_DATA_URI__` is used exactly twice: favicon and header brand icon.
- Runtime CSP contains `connect-src 'none'`.
- No runtime HTTP/CDN dependency is required by the built app.
- `dist/index.self-extract.html` restores `dist/index.html` byte-for-byte.

## 23. Roadmap

- **v0.4.0:** Actual-size PDF export. **Implemented.**
- **v0.5.0:** Ring margin, left/right page mirroring, punch guide. **Implemented.**
- **v0.6.0:** A4/US Letter imposition, crop guides, print-size test page. **Implemented.**
- **v0.7.0:** Duplex printing, daily, ruled/grid/dot refills. **Implemented.**
- **v0.8.3:** Japanese holidays, style options, settings persistence, UX polish. **Implemented.**
- **v0.8.7:** Preview/PDF parity for Monthly Spread and preview-only page-side labels. **Implemented.**
- **v0.9.0:** Release candidate and broad regression testing. **Implemented.**
- **v1.0.0:** Initial stable release, README/screenshots/final release checks. **Implemented.**
- **v1.1.0:** Physical print planning, paper-edge margins, day ranges, undated refills, visual/mobile workflow, trial output, and cancellable generation.

## 24. Non-goals for v1.0.0

- Canva-style arbitrary object placement.
- Stickers, decorative asset marketplace, or photo backgrounds.
- Cloud storage or user accounts.
- Direct Google Calendar / Outlook API synchronization.
- GoodNotes-specific hyperlink authoring.
- Server-side PDF generation.


## v0.8.7 Monthly Spread / Preview-PDF parity

- Monthly Spread divides each physical page into four equal content columns.
- The left page uses column 1 as an information rail and columns 2–4 for the first three weekdays.
- The right page uses all four columns for the remaining four weekdays. This keeps all seven day cells the same width and height.
- The information rail centers the current month near the top, centers the year directly below, and centers previous / next mini calendars in the lower area.
- Minimal, Classic, and Tight Margins use distinct system-font stacks and matching PDF Canvas font stacks. No runtime web-font request is added.

### v0.8.7 preview/PDF parity

- Monthly Spread uses shared information-rail geometry for browser preview and Canvas/PDF rendering.
- The left information rail keeps month/year at the top and previous/next mini calendars in the lower area using the same proportional positions in preview and PDF.
- Left/right page-side labels are editing aids shown only in the browser preview; exported PDFs do not contain those labels.
- The secondary settings section is labeled `見た目 / Appearance`.


## v1.0.0 Stable release status

- v1.0.0 promotes the validated v0.9.0 release candidate to the first stable release without adding new feature scope.
- Broad regression covers Monthly / Yearly / Weekly / Daily / Notes, Japanese / English, phone / desktop layout, exact-size PDF, A4 / US Letter imposition, duplex, ring margins, holidays, appearance settings, and standalone/self-extract output.
- Final release work removes the duplicate settings-card version badge, keeps version information in Help and the desktop footer rather than the header, refreshes README/screenshots, and completes the release regression checklist.


## Settings files and safe restore

- The Appearance section offers **Save settings (.settings.json)** and **Load settings (JSON)** in Japanese and English. There is no named-preset manager or remote storage.
- Save uses the editable PDF filename stem plus `.settings.json`, with the existing filename sanitization. Invalid active drafts block saving; inactive drafts use the last committed valid setting.
- Export `{ "app": "planner-refill-maker", "formatVersion": 5, "settings": { ... } }`. Accept versions 1–5. Version 2 added day ranges, weekday selection, paper-edge margin and undated settings. Version 3 added page options and personal dates, v4 print corrections and v5 the tracker layout and count. Validate against the declared version before migrating.
- Version-1 files remain supported and must contain every original version-1 field. Validate them strictly before migration: margin defaults to 0, date mode to dated, weekday selection to all days, and weekly/daily ranges expand the original start/end months to their first/last days. Unsupported versions and malformed legacy inputs remain errors; migration must not silently replace old periods with today's dates.
- Files exclude language preference, filename, derived base geometry, navigation position, runtime flags, Blob URLs, and PDF contents. Extra unrecognized fields are ignored and never spread into state.
- Maximum selected size: **64 KiB**, checked before reading and again against UTF-8 text size. Unsupported app/version, malformed JSON, wrong types/enums, missing fields, invalid layout/type pairs, colors, numeric bounds, date ranges, or hour relationships reject the complete file without changing current settings, local storage, or generated PDF. Values are not clamped during import.
- Named dimensions always come from the built-in PRESETS table. Custom base dimensions come from validated width/height; landscape swaps only effective dimensions. Stale legacy baseWidth/baseHeight can never override either source.
- File imports require all layout keys present in the declared version. A dated Daily file must select at least one weekday in its range. Inactive weekday filters can remain outside the saved range.
- A shared decoder handles legacy local browser settings, permitting missing known fields and nested layout entries to use defaults. Invalid stored settings fall back visibly to defaults. Original unreadable records are preserved and autosave pauses until an explicit reset or confirmed import. Storage read/write failures are shown honestly; file save/load remains usable in memory.
- After validation, a keyboard-operable native confirmation dialog shows size, physical dimensions, orientation, layout, and period or note-page count. Cancel, Close, Escape, and backdrop dismissal preserve the current setup/PDF. Focus starts on Cancel and returns to the trigger; the mobile sheet and short-view body remain scrollable with safe-area padding.
- Only confirmation replaces settings, synchronizes controls, clears obsolete field errors, resets preview position, and invalidates the PDF and both pending PDF generation paths, even for identical values. Confirmed imports and resets return to the first refill, restore both sides of a spread, and reset the print sheet and bound positions. Personal date actions must target the newly loaded records even if the file matches the current setup. The PDF must be generated again explicitly.
- New file selections, intervening settings edits/reset, and page exit invalidate pending file reads/confirmations. Inputs reset after selection so the same file can be chosen again. Stale reads cannot overwrite newer state or status.
- Required automated verification runs the real application event handlers and PDF writer on source, checked-in standalone, readable build, and the byte-verified expanded self-extract payload. Browser raster output, real mobile/keyboard behavior, and physical print accuracy still require browser/device testing; the Node DOM/Canvas adapter cannot establish those results.

## Header and language

- The language button shows its target as `EN` in Japanese and `JA` in English, with matching localized title and accessible name: `英語に切り替え` / `Switch to Japanese`.
- The header has no version badge as of v1.4.1. Help and the desktop footer report the version from `app.config.json`. Keep localized Help titles and accessible names.
- Language changes preserve settings and filename, and retain the existing requirement to regenerate the localized PDF after a language change. The stale-output notice follows subsequent language changes without replacing later generation errors. The privacy label reads `完全ローカル処理` / `Fully local processing`. Ignore an unsupported stored language and use the normal startup language selection.

## v1.0.2 icon consistency

- The canonical icon background and matching green details use `#16624f`.
- Background corner radii are exactly 25% of their corresponding width and height; existing bounds, padding, and foreground artwork are preserved.
- Header, favicon, and self-extract loader inherit the canonical `assets/favicon.svg`.

## v1.0.3 modal background scrolling

- While any native modal is open, both document scroll containers (`html` and `body`) use `:has(dialog:modal)` to pause background scrolling. Closing the last modal restores ordinary page scrolling through CSS alone.
- Preserve the existing Help and confirmation dialog sizes, fixed headers, internal scroll regions, safe-area padding, native dismissal/focus behavior, and the local-processing shield badge.
- Keep the last Help item and the full license reachable by scrolling inside the dialog in both languages.
- `tests/modal-scroll.test.mjs` guards modal-state rules, dialog structure, and dismissal contracts without freezing unrelated application code. `PLANNER_HTML` accepts a template, readable release, or gzip self-extract wrapper. The repository check discovers this test, and the canonical runtime runner repeats it on the checked-in standalone, readable build, and byte-verified restored payload.

## Regression and browser acceptance criteria

- Check the introduction, badge and footer together at 360, 600, 601, 768 and 1280 px in both languages. The version in Help and the visible footer matches canonical metadata. Earlier layouts, sizes, settings files, language switching and local-only distribution remain available.
- Left-first spreads and single pages have correct physical front/back order in exact and imposed duplex output. Right-first pages retain their starting side; padding is explained and never changes logical page numbers.
- Full export, current-page/spread trial, count estimates, print-sheet preview, and bound preview consume the same physical planning helpers. Trial output is clearly named and identified without mutating the selected date range.
- Margin changes affect fit and placement at original physical scale, with field validation and migration coverage.
- Separate day ranges, leap days, full-week spillover, weekday filtering, inactive fields, and the 60-month bound have behavior tests. Legacy ranges produce the same dates after migration.
- Every undated monthly/weekly/daily renderer is tested for blank date fields and absence of synthetic date/holiday text, while retaining intended weekday/time/ruling content.
- Generation uses an explicit revision/cancellation guard before further pages and before publishing a result. Cancelled, stale, invalid, or A → B → A work cannot become downloadable as a fresh PDF.
- Desktop and 360–393 px phone workflows, Japanese/English, keyboard navigation, enlarged/Help/confirmation dialogs, edited filenames, and no runtime requests are checked in an actual browser.
- Canonical PowerShell syntax/build/repository checks pass. Root standalone and both distribution variants share the tested application; self-extract restores readable HTML byte-for-byte.
- Physical printer scaling/registration and untested browser engines are reported as limits, never implied by the Node Canvas adapter or Chromium QA.
- Browser acceptance: in Japanese and English at desktop, 393 px phone width, and 393 × 252 px, wheel input outside Help or the settings confirmation must leave the background position unchanged. Internal scrolling must reach the final Help item and confirmation actions. Close, Cancel, Escape, backdrop dismissal, repeated opening, and normal scrolling after dismissal retain their existing behavior. These native layout/scroll results require browser verification beyond the Node contracts.

## Offline application information

- Keep the app title, language switch and Help in the header. Follow section 20 for the footer and badge. Finish Help with a collapsed **アプリ情報 / About this app** section. Explain how to find the source address and copy version details. The address stays readable offline and opens only at the user's request.
- The checked-in HTML, release builds and Pages use the most recent commit affecting build inputs in the available Git history. Pin the source link to `/tree/<revision>` when the inputs match that commit. With modified inputs or no Git metadata, leave the revision empty and link to the repository. Never guess a release tag. Generate the checked-in HTML after committing the inputs.
- Copy only the public app name, version, UTC build time, distribution format and source revision when available. The readable HTML uses `readable`. The loader restores identical bytes and sets `self-extract` only in the live document after unpacking. Never infer the format from a filename or URL.
- If clipboard access fails, select the same text for manual copying. Never read the clipboard or include file paths or user input. Test both languages with a keyboard in an offline browser, including at 393 × 252 px. The last line of the license, copy button and selection must be reachable. Escape closes Help and returns keyboard focus to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.
