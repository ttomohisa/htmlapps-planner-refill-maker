# Offline Verification

1. Run `build-standalone.bat`.
2. Open `planner-refill-maker.html`, `dist/index.html` and `dist/index.self-extract.html` directly. For release downloads, open the corresponding versioned HTML files.
3. Open browser developer tools and clear the Network panel.
4. Enable offline mode or disconnect the device.
5. Reload the local HTML.
6. Check both languages at 600, 601 and 768 px. The introduction, shield (`完全ローカル処理` / `Fully local processing`) and version footer should appear together above 600 px. Check the offline instructions in Help. Exercise the refill, sheet and bound previews, trial output, settings import and full PDF export.
7. Confirm the app initiates no external requests after loading and produces no console errors.
8. Change the suggested output filename, export, and confirm both the filename and file contents are correct.
9. Change an active setting during PDF generation and confirm that the old PDF cannot be saved.
10. Confirm output files still open correctly.

For GitHub Pages, one initial request downloads the HTML. Clear the Network panel after the page has loaded, then test the complete app flow.


## Settings, navigation and printing

1. At 320–414 px, switch among Settings, Preview and PDF output and confirm each restores its position. Tap the active tab to return just that tab to the top. Verify that keyboard focus is visible and that the dock is opaque.
2. At 768 px, scroll to the settings below the preview. Select a different layout and verify that no preview overlay intercepts it.
3. Clear the end date on a daily page. Review inputs should reveal that field without a weekday warning. Check both languages, switch to Weekly and back, then enter a valid date.
4. Choose A5 portrait, A4 output, 0 mm margin and short-edge duplex. Check both landscape diagrams, download a sheet trial and compare the front and back with the same sheet in the full PDF.
5. Enable Japanese holidays and inspect 2027, 2028 and 2029. Expect complete, partial and missing coverage respectively. Check adjacent dates separately. Confirm that undated pages omit the notice.
6. At 360 × 740 and 600 × 960 px, create a full PDF, then a trial. Each save button should replace its create button in the same position. Check the result below both actions. Change the trial target in Preview and confirm that the previous trial remains clearly identified.
7. Save a PDF, navigate to another page in the same tab and go back. If the browser restores the ready result from its back/forward cache, save again and compare the downloads. A fresh page load does not retain generated PDFs.
8. Add a personal date, export settings and select a later print sheet. Load the same file and cancel. The sheet selection should stay put. Confirm the import next time and check that the first refill is selected. Delete the imported date and reload to verify the removal.
9. With a full or trial PDF ready, save the print-size test. Save the original PDF again and compare it with the first download. Confirm that a changed output setting still invalidates it.
10. For single-sided A5 notes on A4 at 0 mm margin, move the artwork 2 mm right. Expect no correction warning for one page and a warning for two pages. For one exact-size page starting on the right with duplex enabled, a back-only correction should not warn about the blank back.

## Modal scrolling

Repeat in Japanese and English on desktop, a 393 px wide phone viewport, and a 393 × 252 px short viewport for both release variants:

1. Open Help, note the document scroll position, and wheel outside the dialog. The background must not move.
2. Use Tab and Enter to expand About and the full MIT license. Scroll to the last line and verify that Close stays reachable. Check the source URL without opening it. Copy version info and confirm the correct format (`readable` or `self-extract`) and no private input or paths. Deny clipboard access and verify the same text is selected in view. Check Close, Escape, backdrop dismissal and repeated opening.
3. Under Appearance, open Reset settings and repeat the outside-wheel check. Scroll internally until Cancel and the confirmation action are reachable. Use Cancel, Close, Escape, and the backdrop without changing settings.
4. Check that focus returns to the trigger and ordinary page scrolling resumes after dismissal. Repeat while the page is already scrolled down.
5. A validated settings-file replacement uses the same confirmation shell; verify its longer summary remains fully reachable and cancellation preserves the current setup and PDF.

The Node modal contracts verify source structure and unchanged runtime scope. They do not simulate native browser scrolling, viewport geometry, or focus handling.

## Self-extracting variant

Open `dist/index.html` first and confirm that the browser favicon and upper-left application brand icon use the same artwork from `assets/favicon.svg`. Then open `dist/index.self-extract.html` directly, confirm that the loading screen text is readable, the same favicon as `dist/index.html` is visible, and the loading screen disappears. Repeat the same offline checks and verify that the browser console contains no decompression or CSP errors. `scripts/verify-self-extract.ps1` also enforces an ASCII-only loader and byte-for-byte restoration of the readable HTML.

## Optional WebRTC QR pairing component

Planner Refill Maker does not use WebRTC. The following checks apply only to a separate integration of the repository’s optional pairing component.

1. Confirm `RTCPeerConnection` is created with `iceServers: []`.
2. Confirm no signaling server, STUN, TURN, WebSocket, fetch/XHR API, or runtime CDN was added.
3. Complete a host → joining device → host QR exchange on the same reachable LAN.
4. Confirm Offer/Answer QR data is not shown until ICE gathering reaches `complete`.
5. Deny camera permission and confirm the manual copy/paste signaling fallback remains usable.
6. Test connect → disconnect → reconnect repeatedly so stale PeerConnection/DataChannel events do not corrupt the next attempt.
7. Test a pre-connect joining-side ICE failure and confirm the Answer QR is regenerated with a fresh PeerConnection/session.
8. Force a network failure (for example, a guest network or client-isolation environment) and confirm diagnostics explain candidate/route state without exposing IP addresses.

`connect-src 'none'` remains expected. The direct WebRTC DataChannel is intentional peer-to-peer application traffic, not a hidden runtime dependency.

