# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [1.4.3] - 2027-01-02

### Fixed
- Restore the local-processing badge and footer at tablet widths. They now hide with the introduction at 600 px and below.
- Keep Help open when using the keyboard to expand the license or copy version details. Bring the manual copy field into view on short screens.
- Pin the checked-in HTML to its source commit and include the actual distribution format when copying version information. The self-extracting file still restores the readable HTML byte-for-byte.
- Keep the enlarged preview open when activating zoom controls with Enter or Space.
- Show and enforce the manual ring-margin limit for the selected paper width; preserve old settings until corrected rather than silently shrinking the margin.
- Use five physically spaced guide marks on portrait Micro5 refills and a center tick on landscape Micro5.
- Publish GitHub Pages and Release files from the same verified standalone build; distinguish disabled Pages from API failures and use attempt-specific artifact names for retries.

## [1.4.2] - 2026-12-21

### Changed
- Match the privacy label to the app's local processing model in both languages. Clarify when the web version needs a connection and how to work offline.
- Compare planner sizes using scaled paper illustrations. Highlight the selected size, type and layout with a check mark and a light green background. The current phone tab uses the same green highlight.
- Jump to the date or count controls from Refill settings. Review the full selection at the top of PDF output. Tap the active phone tab again to return to the top.
- Identify the full PDF action by name. Highlight Save when a PDF is ready and reserve the download arrow for saving.
- Restore the faint grid behind the preview and give long date labels room to wrap.
- Hide the week-start setting on monthly lists and the starting-side setting on fixed spreads. Keep the settings when switching back.
- Refresh the English and Japanese guides, offline download links and screenshots.

### Fixed
- Show both years on weeks spanning New Year and label the week containing January 1 as W1. Include the year in daily navigation and trial selections for periods covering multiple years.
- Keep a ready full or trial PDF available after saving a print-size test. Ignore the hidden printer margin when planning the exact-size test.
- Check print corrections against occupied slots on each side. Empty positions and blank duplex faces no longer trigger clipping warnings.
- Reset the trial selection after importing or resetting settings. Keep personal dates editable and removable when reloading the same file.
- Reject incomplete layouts and dated daily files with no matching days before replacing a setup. Fall back to the normal startup language if the saved preference is invalid.
- Show the rotated dimensions in the size list when Landscape is selected. The Notes list reflects the actual ruling interval for each pattern.
- Trial PDFs follow the current refill, print sheet or bound spread. Sheet trials preserve the front, back and blank slots. The target label and filename stay tied to the selection used for export.
- On phones, keep the save button in place even when switching from a full PDF to a trial. Show the result below both actions and keep completion messages clear of the bottom tabs.
- Let users save a ready PDF after the browser restores the page with Back or Forward.
- Settings, Preview and PDF output each remember their scroll position on phones.
- Keep both sides of landscape print diagrams visible on narrow phones and keep text from showing through the bottom tabs.
- Keep paper previews legible on short screens and remove the setup hint from the Bound selector when duplex is already enabled.
- Allow keyboard users to focus the enlarged paper with Tab and scroll with the arrow keys.
- Review inputs focuses an invalid end date or month when the start is valid. Date and weekday messages follow the current layout and language.
- Fix singular page, face and weekday counts and outdated note spacing guidance in English.

### Added
- Settings, Preview and PDF output show which years have missing or partial Japanese holiday data, including dates shown in adjacent months.
- Include 14 statutory Japanese holidays for 2028. The two equinox holidays await the Cabinet Office publication scheduled for February 2027.

## [1.4.1] - 2026-12-01

### Changed
- Remove the header version badge on desktop and phones.
- Remove the promotional hero heading, retain the app name as the primary heading, and use a concise Japanese/English description with tighter spacing.
- Replace gray settings-summary cards with a compact label/value list, combining size and dimensions. Replace gray duplex and printer-margin note boxes with separated plain-text guidance, keeping clipping warnings distinct.
- Simplify the desktop footer to the version, MIT License and GitHub repository link; keep the footer hidden on phones.
- Redesign the collapsible About this app section as a compact list of version, license and build date (UTC), accessible on desktop and phones. Remove the user-facing embedded dependency count while preserving build metadata.
- Include the complete MIT copyright and license in each standalone HTML and verify it against LICENSE. Add actual Chromium UI, download and offline checks to PR CI.

## [1.4.0] - 2026-11-15

### Added
- Added a dedicated **Trackers / 用途別** refill category with four blank printable formats: Habit tracker, Expense log, Reading log, and Weekly review.
- Generated each template using the existing real-size canvas/PDF pipeline, preserving custom paper size, ring margins and side alternation, A4/Letter imposition, duplex, trial PDFs, and print-offset corrections.
- Improved small-paper usability by adapting habit day/column counts, expense and reading rows, and the weekly-review writing lines to the actual paper dimensions.
- Added an independent 1–100 tracker-page count and version-5 settings JSON, with migration defaults for v1–v4 saved files.
- Added localized Japanese and English headings/fields and regression tests covering templates, PDF export, size adaptation, old settings, and input errors.
- Refined all four tracker layout thumbnails into distinct inline SVG paper miniatures.
- Added enlarged-preview zoom (10–400%, default 150%), plus/minus, reset/fit, Ctrl/Command+wheel, touch pinch, mouse drag-pan and native scrolling. Zoom does not alter printable PDF dimensions.
- Automatically publish version tags and GitHub Releases after main-branch version bumps, reusing the verified standalone HTML, self-extracting variant, SHA-256 checksums and changelog notes. Keep manual publication and duplicate-tag protection.

### Fixed
- Keep the enlarged-preview dialog frame stable while zooming, and use the displayed percentage as a 100% reset button.

### Notes
- Tracker pages are undated forms to fill out after printing. They do not collect or store tracked expenses, books, or habits.


## [1.3.0] - 2026-11-09

### Added
- Calibrate print placement in 0.1 mm increments with independent front X/Y offsets and additional back-only X/Y offsets (each -10 to +10 mm).
- Apply calibration to exact-size and A4/US Letter PDFs, the print-sheet preview, crop guides, and the refill outline / duplex registration test pages; keep the bound preview unshifted to represent trimmed refills.
- Warn when the adjusted artwork reaches beyond the physical paper. Validate drafts, invalidate outdated PDFs, and provide one-click offset reset.
- Save printer corrections in settings JSON format v4, while continuing to import versions 1–3 and restore older browser settings at zero corrections.

### Fixed
- Keep print-calibration inputs aligned at the top. Show each error below its own input without reserving blank height for valid fields; shorten the calibration range note for narrow screens.
- Separate daily weekday quick actions from individual weekday checkboxes, show the active preset, and improve spacing and touch targets on narrow screens.

## [1.2.0]

- Add a manual main-branch release workflow that verifies the version/build, creates its version tag, and publishes both standalone HTML variants with SHA-256 checksums.
- Close every weekday column in facing vertical weeks, keeping the spare left-page area separate from the final weekday.
- Fit the preview paper and its note into the remaining viewport; compact wide-panel controls and remove excess space around landscape paper.
- Clarify Japanese and English help while preserving usage guidance and cautions.

- Keep calendar labels within their rows on landscape and short custom pages, and omit the half-year range on yearly spreads.

- Customize daily sections and weekly notes or checklist areas.
- Add facing vertical weeks with configurable day widths, 30-minute divisions, an untimed option, and a footer.
- Set physical spacing for ruled, grid, and dot patterns.
- Add one-page and facing monthly lists with named writing columns.
- Add local days off and events with one-time, weekly, or yearly recurrence. Settings files now use version 3 and still accept versions 1 and 2.
- Group settings into collapsible sections and give layout cards consistent sizing with previews that match the printed page structure.

## [1.1.0] - 2026-10-23

### Added

- Day-level weekly and daily ranges, local-date period shortcuts, separate remembered ranges, and daily weekday selection.
- Undated monthly, weekly, and daily refills with 1–100 units and blank date fields.
- Visual layout thumbnails; Settings, Preview, and PDF page tabs on phones; direct navigation, individual spread-side inspection, and enlarged preview.
- Refill, print-sheet, and bound-page preview modes with content and blank-face labels, plus current-page/spread trial PDFs and cancellable generation.
- Configurable 0–20 mm paper-edge margins and paired duplex alignment references in print-size tests.

### Fixed

- Match every dated and undated refill preview and print-sheet thumbnail to PDF-resolution artwork, preventing oversized preview dates and holiday names.
- Fit yearly mini-calendar headings, weekdays, and date numbers within their allotted rows even at maximum text size on small landscape refills.
- Give the preview stage a definite height across desktop, tablet, and phone widths to prevent repeated resize/reflow changes.
- Center the Monthly spread mini calendars within the information-rail background in both preview and PDF.
- Prepare physical duplex faces before exact-size output and imposition, adding a leading blank for left-first pages and a trailing blank when needed so spread pages face after binding.
- Rotate back artwork for horizontal-axis printer flips so cut refills stay upright when turned on their left/right ring edge, in exact-size and imposed output.
- Use the same print plan for sheet counts, output, and previews while keeping content-page numbering independent of blank padding.
- Check holiday coverage against actual rendered dates, including week and adjacent-month spillover; suppress dates and holidays in undated output.
- Reject cancelled or stale PDF work before rendering further pages and before publishing a downloadable result, retaining invalid-draft and A → B → A edit protection.

### Changed

- Align header styling with Pass-the-Phone Vote, use a planner-specific subtitle, and reduce the hero heading while retaining the local-processing badge.
- Move Build information to the bottom of Help and hide it and the page footer on phones.
- Save settings as version 2 while strictly validating and migrating version-1 files and legacy browser settings, preserving their original weekly/daily date coverage.
- Preserve original refill scale when paper margins reduce the number of slots; show paper-edge clipping guidance for the compatible 0 mm default.
- Replace old whole-application modal snapshot hashes with focused modal contracts, extend distributed-entry-point regressions, and refresh bilingual usage guidance and screenshots.

## [1.0.3] - 2026-10-11

### Fixed
- Pause document background scrolling while Help or a native confirmation dialog is open, preserving the existing scrollable dialog shells and dismissal behavior.
- Explain dialog scrolling in Japanese and English Help and usage documentation.
- Add modal-state and scope-preservation contracts to source and distributed-entry-point regression checks.

## [1.0.2] - 2026-10-09

### Fixed
- Normalize the canonical app icon to `#16624f` with exact 25% background corner radii, preserving existing artwork and padding.
- Keep the app header, favicon, and generated standalone variants synchronized.

## [1.0.1] - 2026-10-07

### Fixed
- Refresh the stale-PDF notice when changing languages again, while retaining the existing PDF invalidation and generation-error behavior.
- Standardize the header language targets to EN / JA with localized target titles and accessible names.
- Keep the header and build information aligned with the canonical patch version, preserving Help accessibility and existing app behavior.

## [Unreleased]

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

### Added

- Japanese/English settings JSON save/load actions with editable filename stems, a 64 KiB bound, versioned allowlisted configuration, and a confirmation summary before replacing the setup.
- Settings-file and restore regressions across source, checked-in standalone, readable release, and expanded self-extract payload.

### Fixed

- Unvalidated saved settings can no longer crash startup or give named paper sizes mismatched/negative PDF dimensions. Named geometry is rebuilt from presets, Custom geometry is validated, and missing legacy fields retain defaults.
- Unreadable local settings are preserved with a visible recovery message; unavailable browser storage is reported without falsely claiming persistence. Confirmed reset/import retries saving.
- Cancelled, superseded, edited, or abandoned settings imports cannot replace current work. Confirmed replacement invalidates in-flight PDF and print-size exports even when the configuration values match.


- Incomplete or invalid active settings now invalidate earlier PDFs and block creation/saving while keeping the last valid preview. Hidden date/custom/hour/count fields no longer affect unrelated output modes.
- Restored manual ring margins now populate the visible input consistently with the saved preview/PDF setting.
- Ruled, grid, and dot note previews now share the PDF Canvas renderer, preserving the configured physical spacing across styles, orientation, and mirrored margins.
- Print-size tests reject invalid dimensions, stale asynchronous results, and repeated requests while busy. Both PDF paths reject intervening edits even when settings are restored before completion. Added runtime/event regression coverage for editing recovery, calendar boundaries, duplex, and unscaled imposition.

## [1.0.0] - 2026-09-17

### Changed

- Promoted Planner Refill Maker from the v0.9.0 release candidate to the first stable release.
- Removed the duplicate version badge from the refill-settings card while keeping the version in the app header.
- Rewrote the English and Japanese READMEs around the live demo, features, quick start, usage, privacy, limitations, and build layout.
- Refreshed Japanese, English, and mobile screenshots for the stable release.
- Completed the final regression pass across layouts, PDF output, localization, mobile layout, CSP, and single-HTML/self-extract artifacts.
- Aligned the PDF filename control with the latest htmlapps-template `outputFilename` behavior marker required by repository validation.

## [0.9.0] - 2026-09-17

### Changed

- Release-candidate feature freeze and broad regression pass.
- Shifted the Monthly Spread year slightly left while keeping the shared Canvas preview/PDF renderer.
- Increased holiday-name typography again across Monthly, Weekly, Vertical, and Daily layouts.
- Updated README and in-app release-candidate copy for v0.9.0.

## 0.8.7

- Changed text size to a five-step slider, adding two sizes above the previous Large setting.
- Increased holiday-name typography across monthly, weekly, vertical, and daily layouts.
- Enlarged the month and year in the Monthly spread information rail.
- Unified Monthly spread browser preview with the PDF Canvas renderer to prevent layout drift.

## v0.8.5

- Browser preview now changes actual ruling/grid border width for Thin vs Standard.
- Fixed adjacent-month weekend dates leaking into the mini calendars.
- Enlarged the month/year in exported Monthly spread PDFs and shifted the whole left information rail slightly left.

## [0.8.4] - 2026-09-17

### Changed
- Renamed the secondary section from `見た目・保存 / Appearance & saved settings` to `見た目 / Appearance`.
- Unified Monthly Spread information-rail geometry between the browser preview and Canvas/PDF renderer through shared layout metrics.
- Kept left/right page-side labels as preview-only guidance and removed them from exported PDF pages.

## [0.8.3] - 2026-09-16

### Changed
- Fixed the text-size control so Small / Standard / Large affects calendar days, weekdays, holiday labels, weekly layouts, daily layouts, and mini calendars in the preview as well as PDF output.
- Renamed the `Compact` style to `余白狭め / Tight Margins` to make its purpose clearer.
- Centered the month, year, and mini calendars in the left information rail of Monthly Spread.
- Enlarged the Japanese month number while keeping the `月` suffix smaller.
- Increased holiday-name text size in preview and PDF output.

## v0.8.2

### Changed

- Rebuilt Monthly Spread so every weekday uses the same-size day cell across both facing pages.
- Added a left-page information rail with the current month, year, and previous / next mini calendars.
- Made Minimal, Classic, and Compact visually distinct through different system font stacks, title weights, line treatments, density, and page backgrounds.
- Applied the same style-specific typography to Canvas/PDF output without adding runtime font downloads.
- Updated in-app help and documentation for the new Monthly Spread structure.

## [0.8.1] - 2026-09-16

### Added

- Supplied Planner Refill Maker icon applied to the favicon and in-app brand icon.
- Separate color controls for Saturdays, Sundays, and Japanese holidays.
- Optional holiday-name labels on Monthly, Weekly, and Daily refills.

### Changed

- Day-off colors and holiday-name settings now apply consistently to preview and PDF output and participate in saved settings / PDF freshness checks.

## [0.8.0] - 2026-09-16

### Added

- Verified static Japanese holiday data for 2026 and 2027, sourced from the Cabinet Office and never guessed for uncovered years.
- Minimal, Classic, and Compact page-style presets.
- Monochrome / Browser Kitty accent print styles.
- Small / standard / large text size and light / standard ruling controls.
- Optional physical page numbers and weekly week numbers.
- Automatic local settings persistence with a confirmed reset action.

### Changed

- Holiday highlighting now applies consistently to preview and PDF output for Monthly, Yearly mini calendars, Weekly, and Daily layouts.
- Compact style now changes printable content margins as well as the on-screen preview.
- Appearance and persistence controls are grouped under a secondary “Appearance & saved settings” section to keep the primary flow focused.
- PDF freshness now includes holiday and appearance settings.
- Updated in-app help, APP_SPEC, and README files for v0.8.0.

## [0.7.0] - 2026-09-16

### Added

- Daily one-page refills with configurable schedule hours, TODO, and Notes areas.
- Ruled, grid, and dot-grid note refills with 1–100 page count and physical millimeter spacing.
- Single-sided, long-edge flip, and short-edge flip PDF modes.
- Front/back imposition preview for duplex A4 / US Letter output.
- Back-side slot mirroring based on paper orientation and selected flip edge.
- Automatic blank final back side when duplex output has an odd logical page count.

### Changed

- PDF freshness now includes duplex mode, note count, and note spacing.
- Ring-side margin and page-side alternation now apply to Daily and note-paper refills.
- Updated in-app help, APP_SPEC, and README files for v0.7.0.

## [0.6.0] - 2026-09-16

### Added

- Full-size A4 and US Letter print-sheet imposition.
- Automatic print-paper orientation selection that maximizes unscaled refill pages per sheet.
- Print-layout preview with columns, rows, pages per sheet, and required sheet count.
- Optional crop guides around each imposed refill.
- Oversize detection that blocks print-sheet export instead of silently scaling refills.
- Print-size test PDF with a 100 mm reference line, 50 × 50 mm box, and full-size refill outline when it fits.

### Changed

- PDF output settings now switch between Exact refill size, A4, and US Letter.
- Generated PDF freshness now includes print-paper and crop-guide settings.
- Updated in-app help, APP_SPEC, and README files for v0.6.0.

## [0.5.0] - 2026-09-16

### Added

- Size-based automatic ring-side margins with manual 4–30 mm override.
- First-page side selection for one-page layouts with automatic left/right alternation.
- Fixed left/right semantics for Monthly Spread, Year Spread, and Weekly + Notes.
- Optional punch-position alignment guides in preview and exported PDF.
- Ring-side summary showing effective margin and page-side behavior.

### Changed

- Preview content boxes now reserve space on the binding edge.
- PDF rasterization mirrors the same ring-side geometry while preserving exact MediaBox dimensions.
- Updated in-app help and documentation to v0.5.0.

## [0.4.0] - 2026-09-16

### Added

- Exact-size PDF export for Monthly, Yearly, and Weekly refill layouts.
- Browser-local page rasterization that preserves Japanese and English text without runtime font downloads.
- PDF page MediaBox dimensions generated directly from the selected millimeter size.
- PDF generation progress, success, error, and save states.
- Editable, sanitized PDF filename.
- Generated PDF invalidation when refill settings change.

### Changed

- Updated in-app help and print guidance for 100% / Actual size printing.
- Updated app metadata and documentation to v0.4.0.

## [0.3.0] - 2026-09-15

### Added

- Refill type switching for Monthly, Yearly, and Weekly previews.
- One-page yearly overview with twelve mini calendars.
- Two-page yearly spread with January–June and July–December.
- Weekly Block layout with seven day blocks and a memo block.
- Weekly + Notes spread with a full notes page.
- Weekly Vertical layout with configurable start/end hour.
- Weekly range generation that includes partial boundary weeks.
- Year/week navigation and generated page counts for the new refill types.
- Updated Japanese/English UI and help for yearly and weekly workflows.

### Changed

- Generalized the app introduction, preview navigation, and summary from monthly-only to dated refill types.
- Updated app metadata and documentation to v0.3.0.

## [0.2.0] - 2026-09-15

### Added

- Dated one-page monthly calendar generation.
- Two-page monthly spread with aligned six-week rows.
- Arbitrary start/end month selection from 1900-01 through 2100-12, capped at 60 months.
- Monday-first and Sunday-first calendar modes.
- Optional adjacent-month dates in leading and trailing calendar cells.
- Month navigation with buttons and Left/Right arrow keys.
- Generated month/page count and date-range validation.
- Updated Japanese/English help and UI for the monthly workflow.

### Changed

- Replaced the generic v0.1.0 paper sample with real monthly refill previews.
- Updated app metadata and documentation to v0.2.0.

## [0.1.0] - 2026-09-15

### Added

- Initial Planner Refill Maker foundation based on the Browser Kitty single-HTML template.
- Preset sizes for A5, Bible, Mini 6, Davinci Pocket, Micro5, and HB×WA5.
- Custom planner size input in millimeters.
- Portrait and landscape orientation switching.
- Responsive proportional refill preview with effective dimension labels.
- Japanese and English UI and in-app help.
- Local-only runtime with `connect-src 'none'` and no third-party runtime dependencies.
