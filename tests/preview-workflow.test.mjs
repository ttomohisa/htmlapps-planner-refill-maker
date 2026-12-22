import assert from 'node:assert/strict';
import test from 'node:test';
import { loadPlanner } from './helpers/planner-harness.mjs';

async function monthlySpread() {
  const h = loadPlanner();
  await h.input('startMonth', '2026-01');
  await h.input('endMonth', '2026-03');
  await h.radio('layout', 'monthly-spread');
  await h.radio('duplexMode', 'long');
  return h;
}
const texts = el => [el.textContent, ...el.children.flatMap(child => texts(child))].join(' ');
async function select(h, id, value) {
  assert.ok(h.get(id), `${id} is available`);
  await h.input(id, value, 'change');
}

// With page numbers on, the last text drawn on each refill identifies its
// original position in the full document, even when the trial skips pages.
function pageNumber(canvas) {
  return canvas.getContext('2d').calls.filter(call => call[0] === 'fillText').at(-1)?.[1];
}

test('trial labels name a side only for spreads and keep single-page targets concise', async () => {
  const h = loadPlanner(undefined, { savedSettings: { startMonth: '2027-01', endMonth: '2027-06' } });
  const label = () => h.get('trialScopeLabel').textContent;
  assert.equal(label(), 'Trial selection: January 2027');
  await h.radio('layout', 'monthly-spread');
  assert.match(label(), /January 2027.*Both pages$/);
  await h.radio('refillType', 'notes');
  assert.equal(label(), 'Trial selection: Notes 1');
  await h.get('languageButton').click();
  assert.equal(label(), '試し刷り対象: メモ 1');
});

test('a sheet trial prints the selected sheet even when the refill view still points at January', async () => {
  const h = loadPlanner(undefined, { savedSettings: { startMonth: '2027-01', endMonth: '2027-06', showPageNumbers: true } });
  await select(h, 'previewMode', 'sheets');
  await select(h, 'previewJump', '4');
  assert.match(h.get('trialScopeLabel').textContent, /Sheet 5.*May 2027/);
  h.canvases.splice(0);
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.deepEqual(h.canvases.map(pageNumber), ['5']);
  assert.equal(h.app.generatedPdf.pageCount, 1);
  assert.match(h.get('pdfResultMeta').textContent, /Sheet 5.*May 2027/);
  assert.equal(h.get('pdfResult').dataset.sameTarget, 'true');
  assert.equal(h.get('savePdfLabel').textContent, 'Save trial PDF');
  await select(h, 'previewJump', '5');
  assert.equal(h.get('pdfResult').dataset.sameTarget, 'false');
  assert.equal(h.get('savePdfLabel').textContent, 'Save previous trial');
  assert.match(h.get('trialScopeLabel').textContent, /Sheet 6.*June 2027/);
  h.app.saveGeneratedPdf();
  assert.match(h.downloads.at(-1).filename, /-trial-sheet-5\.pdf$/);
  await select(h, 'previewJump', '4');
  assert.equal(h.get('savePdfLabel').textContent, 'Save trial PDF');
  await select(h, 'previewMode', 'refill');
  assert.equal(h.get('previewJump').value, '0');
});

test('imposed PDF details distinguish content pages from sheets and blank faces', async () => {
  const h = loadPlanner(undefined, { savedSettings: {
    startMonth: '2027-01', endMonth: '2027-03', sizeKey: 'bible', printMode: 'a4', duplexMode: 'long'
  } });
  const meta = () => h.get('pdfResultMeta').textContent;
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.match(meta(), /1 sheet · A4 .* · 1 content page ·/);
  await h.run(() => h.app.createPdf());
  assert.match(meta(), /1 sheet · A4 .* · 3 content pages ·/);
  await h.get('languageButton').click();
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.match(meta(), /1枚の用紙 · A4 .* · 内容1ページ ·/);
});

test('A4 duplex sheet trials retain the original slots, both faces and blank padding', async () => {
  const h = await monthlySpread();
  h.get('showPageNumbers').checked = true;
  await h.get('showPageNumbers').emit('change');
  await h.radio('printMode', 'a4');
  await select(h, 'spreadSide', 'right');
  await select(h, 'previewMode', 'sheets');
  for (const [index, expected] of [['0', [['2'], ['1', '3']]], ['1', [['4', '6'], ['5']]]]) {
    await select(h, 'previewJump', index);
    h.canvases.splice(0);
    await h.run(() => h.app.createPdf({ scope: 'current' }));
    assert.equal(h.app.generatedPdf.pageCount, 2);
    const faces = h.canvases.map(canvas => canvas.getContext('2d').calls
      .filter(call => call[0] === 'drawImage').map(call => pageNumber(call[1]))).filter(face => face.length);
    assert.deepEqual(faces, expected);
  }
  assert.match(h.get('pdfResultMeta').textContent, /Sheet 2.*February.*March/);
  h.app.saveGeneratedPdf();
  assert.match(h.downloads.at(-1).filename, /-trial-sheet-2\.pdf$/);
});

test('bound trials keep only the visible pages with the blanks needed for binding', async () => {
  const h = loadPlanner(undefined, { savedSettings: { startMonth: '2027-01', endMonth: '2027-04', showPageNumbers: true } });
  await h.radio('duplexMode', 'long');
  await select(h, 'previewMode', 'bound');
  for (const [index, expected] of [['0', ['1', undefined]], ['1', [undefined, '2', '3', undefined]], ['2', [undefined, '4']]]) {
    await select(h, 'previewJump', index);
    h.canvases.splice(0);
    await h.run(() => h.app.createPdf({ scope: 'current' }));
    assert.deepEqual(h.canvases.map(pageNumber), expected);
    assert.equal(h.app.generatedPdf.pageCount, expected.length);
  }
  assert.match(h.get('pdfResultMeta').textContent, /Spread 3.*April/);
  h.app.saveGeneratedPdf();
  assert.match(h.downloads.at(-1).filename, /-trial-bound-3\.pdf$/);
});

test('a bound trial ignores the hidden side filter and freezes its spread during navigation', async () => {
  const h = await monthlySpread();
  await select(h, 'spreadSide', 'right');
  await select(h, 'previewMode', 'bound');
  await select(h, 'previewJump', '1');
  h.raster.paused = true;
  const pending = h.app.createPdf({ scope: 'current' });
  await h.drain();
  await select(h, 'previewMode', 'sheets');
  h.raster.paused = false;
  h.raster.pending.splice(0).forEach(finish => finish());
  await h.run(() => pending);
  assert.equal(h.app.generatedPdf.pageCount, 4);
  assert.match(h.get('pdfResultMeta').textContent, /Spread 2.*February/);
  assert.match(h.get('trialScopeLabel').textContent, /Sheet 1/);
  assert.equal(h.get('pdfResult').dataset.sameTarget, 'false');
});

test('presentation navigation preserves a generated PDF and current custom input drafts', async () => {
  const h = await monthlySpread();
  await h.run(() => h.app.createPdf());
  const blob = h.app.generatedPdf.blob, signature = h.app.settingsSignature();
  await select(h, 'previewJump', '1');
  await select(h, 'spreadSide', 'right');
  await select(h, 'previewMode', 'sheets');
  assert.ok(h.get('mobilePreview'));
  await h.get('mobilePreview').click();
  await h.get('mobileOutput').click();
  assert.equal(h.app.generatedPdf.blob, blob);
  assert.equal(h.app.settingsSignature(), signature);
  assert.equal(h.get('savePdfButton').disabled, false);
  await h.radio('plannerSize', 'custom');
  await h.input('customWidth', '');
  await h.get('mobilePreview').click();
  await h.get('mobileSettings').click();
  assert.equal(h.get('customWidth').value, '');
});

test('current spread trial captures its selected month, physical padding and saved label', async () => {
  const h = await monthlySpread();
  await select(h, 'previewJump', '1');
  const start = h.app.state.startMonth, end = h.app.state.endMonth;
  await h.input('pdfFilename', 'my planner.pdf');
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.equal(h.app.generatedPdf.pageCount, 4, 'February spread needs leading and trailing blank faces');
  assert.equal(h.app.generatedPdf.scope, 'current');
  assert.match(h.get('pdfResultMeta').textContent, /trial.*Feb|Feb.*trial/i);
  const meta = h.get('pdfResultMeta').textContent;
  await select(h, 'previewJump', '2');
  assert.equal(h.get('pdfResultMeta').textContent, meta);
  h.app.saveGeneratedPdf();
  assert.equal(h.downloads.at(-1).filename, 'my planner-trial-unit-2-both.pdf');
  assert.equal(h.app.state.startMonth, start); assert.equal(h.app.state.endMonth, end);
});

test('single spread side trial outputs only that content page with correct duplex parity', async () => {
  const h = await monthlySpread();
  await select(h, 'previewJump', '1');
  await select(h, 'spreadSide', 'right');
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.equal(h.app.generatedPdf.pageCount, 2);
  assert.match(h.get('pdfResultMeta').textContent, /right/i);
  h.app.saveGeneratedPdf();
  assert.match(h.downloads.at(-1).filename, /-trial-unit-2-right\.pdf$/);
  await h.run(() => h.app.createPdf());
  assert.equal(h.app.generatedPdf.scope, 'full');
  assert.equal(h.app.generatedPdf.pageCount, 8);
  h.app.saveGeneratedPdf();
  assert.doesNotMatch(h.downloads.at(-1).filename, /-trial-unit/);
});

test('navigating during a paused trial cannot change its frozen scope or result label', async () => {
  const h = await monthlySpread();
  await select(h, 'previewJump', '1');
  h.raster.paused = true;
  const pending = h.app.createPdf({ scope: 'current' });
  await h.drain();
  await select(h, 'previewJump', '2');
  await select(h, 'spreadSide', 'left');
  h.raster.paused = false; h.raster.pending.splice(0).forEach(finish => finish());
  await h.run(() => pending);
  assert.equal(h.app.generatedPdf.pageCount, 4);
  assert.match(h.get('pdfResultMeta').textContent, /Feb/);
  assert.doesNotMatch(h.get('pdfResultMeta').textContent, /Mar/);
});

test('cancellation stops before another page, leaves no result and is expected control flow', async () => {
  const h = loadPlanner(); await h.radio('refillType', 'notes'); await h.input('notesCount', '30');
  assert.ok(h.get('cancelPdfButton'));
  h.raster.paused = true;
  const pending = h.app.createPdf(); await h.drain();
  assert.equal(h.raster.pending.length, 1);
  await h.get('cancelPdfButton').click();
  h.raster.paused = false; h.raster.pending.splice(0).forEach(finish => finish());
  const before = h.canvases.length; await h.run(() => pending);
  assert.equal(h.canvases.length, before);
  assert.equal(h.app.generatedPdf.blob, null);
  assert.equal(h.get('savePdfButton').disabled, true);
  assert.match(h.get('pdfError').textContent, /cancel/i);
  assert.equal(h.errors.length, 0);
});

test('A-B-A edits stop imposed generation inside the first sheet and never log stale work', async () => {
  const h = loadPlanner(); await h.radio('refillType', 'notes'); await h.input('notesCount', '30');
  await h.radio('printMode', 'a4');
  const pending = h.app.createPdf();
  await h.input('notesCount', '29'); await h.input('notesCount', '30');
  await h.run(() => pending);
  assert.equal(h.app.generatedPdf.blob, null);
  assert.match(h.get('pdfError').textContent, /changed|again/i);
  assert.equal(h.errors.length, 0);
});

test('size test shares cancellation and stops before producing another raster or download', async () => {
  const h = loadPlanner(); await h.radio('duplexMode', 'long');
  assert.ok(h.get('cancelPdfButton'));
  h.raster.paused = true;
  const pending = h.app.createSizeTestPdf(); await h.drain();
  await h.get('cancelPdfButton').click();
  h.raster.paused = false; h.raster.pending.splice(0).forEach(finish => finish());
  const before = h.canvases.length; await h.run(() => pending);
  assert.equal(h.canvases.length, before); assert.equal(h.downloads.length, 0); assert.equal(h.errors.length, 0);
});

test('sheet backs use physical PDF rotation while bound spreads show readable facing content', async () => {
  const h = await monthlySpread(); await h.radio('duplexMode', 'short');
  h.canvases.splice(0); await select(h, 'previewMode', 'sheets');
  assert.match(texts(h.get('previewPages')), /blank/i);
  assert.match(texts(h.get('previewPages')), /Jan/);
  assert.ok(h.canvases.some(canvas => canvas.getContext('2d').calls.some(call => call[0] === 'rotate' && call[1] === Math.PI)));
  h.canvases.splice(0); await select(h, 'previewMode', 'bound');
  assert.equal(h.get('previewBoundOption').textContent, 'Bound', 'enabled options omit the duplex setup hint');
  const labels = texts(h.get('previewPages'));
  assert.match(labels, /left/i); assert.match(labels, /right/i); assert.match(labels, /Jan/);
  assert.equal(h.canvases.some(canvas => canvas.getContext('2d').calls.some(call => call[0] === 'rotate' && call[1] === Math.PI)), false);
  await h.radio('duplexMode', 'off');
  assert.equal(h.get('previewBoundOption').disabled, true);
  assert.match(h.get('previewBoundOption').textContent, /long-edge or short-edge double-sided printing/i);
  assert.notEqual(h.get('previewMode').value, 'bound');
});

test('margin presets repair invalid drafts while Custom preserves the typed value and hidden errors stay reachable', async () => {
  const h = loadPlanner(); await h.radio('printMode', 'a4');
  await select(h, 'printMarginPreset', 'custom');
  await h.input('printMarginMm', '');
  assert.equal(h.get('generatePdfButton').disabled, true);
  assert.equal(h.get('outputValidationNotice').hidden, false);
  await h.get('reviewSettingsButton').click();
  assert.equal(h.get('mobileOutput').attributes['aria-current'], 'page', 'the margin error is on the output panel');
  assert.equal(h.get('printMarginMm').value, '');
  await select(h, 'printMarginPreset', '5');
  assert.equal(h.app.state.printMarginMm, 5); assert.equal(h.get('printMarginMm').value, '5');
  assert.equal(h.get('generatePdfButton').disabled, false);
  await h.radio('plannerSize', 'custom'); await h.input('customWidth', '');
  await h.get('mobileOutput').click(); await h.get('reviewSettingsButton').click();
  assert.equal(h.get('mobileSettings').attributes['aria-current'], 'page', 'hidden settings errors are reachable from output');
  assert.equal(h.context.document.activeElement, h.get('customWidth'));
});

test('review focuses the invalid range endpoint and only reports errors for the current dates', async () => {
  const h = loadPlanner();
  for (const type of ['monthly', 'yearly', 'weekly', 'daily']) {
    await h.radio('refillType', type);
    const monthly = ['monthly', 'yearly'].includes(type);
    const start = monthly ? 'startMonth' : type + 'StartDate';
    const end = monthly ? 'endMonth' : type + 'EndDate';
    const error = h.get(monthly ? 'dateRangeError' : 'dayRangeError');
    const previous = h.get(end).value;
    await h.input(end, '');
    assert.equal(h.get('trialPdfButton').disabled, true);
    await h.get('mobileOutput').click();
    await h.get('reviewSettingsButton').click();
    assert.equal(h.context.document.activeElement.id, end);
    assert.match(error.textContent, /1900/);
    assert.equal(h.get('dailyWeekdaysError').textContent, '');
    await h.input(end, previous);
    assert.equal(error.textContent, '');
    assert.equal(h.get('trialPdfButton').disabled, false);
    const first = h.get(start).value;
    await h.input(start, '');
    await h.get('reviewSettingsButton').click();
    assert.equal(h.context.document.activeElement.id, start);
    await h.input(start, first);
  }
});

test('a bad daily range cannot leave an error on valid weekly dates or overwrite the last preview', async () => {
  const h = loadPlanner();
  await h.radio('refillType', 'daily');
  const last = h.app.state.dailyEndDate;
  await h.input('dailyEndDate', '1900-01-01');
  assert.equal(h.app.state.dailyEndDate, last);
  assert.match(h.get('dayRangeError').textContent, /60 calendar months/);
  await h.radio('refillType', 'weekly');
  assert.equal(h.get('dayRangeError').textContent, '');
  assert.equal(h.get('generatePdfButton').disabled, false);
  await h.get('languageButton').click();
  await h.radio('refillType', 'daily');
  assert.equal(h.get('dailyEndDate').value, '1900-01-01');
  assert.match(h.get('dayRangeError').textContent, /開始日/);
  await h.get('reviewSettingsButton').click();
  assert.equal(h.context.document.activeElement.id, 'dailyEndDate');
});

test('language changes translate errors without submitting invalid dimensions or reviving resolved errors', async () => {
  const h = loadPlanner();
  await h.radio('plannerSize', 'custom');
  const previous = h.get('customWidth').value;
  await h.input('customWidth', '');
  const error = h.get('widthError');
  assert.match(error.textContent, /40/);
  await h.get('languageButton').click();
  assert.match(error.textContent, /入力/);
  assert.equal(h.get('customWidth').value, '');
  assert.equal(h.get('generatePdfButton').disabled, true);
  await h.input('customWidth', previous);
  await h.get('languageButton').click();
  assert.equal(error.textContent, '');
  assert.equal(h.get('generatePdfButton').disabled, false);
});

test('enlarged preview renders canvases and restores trigger focus on dismissal', async () => {
  const h = loadPlanner(); await h.radio('refillType', 'notes');
  assert.ok(h.get('enlargePreviewButton'));
  h.get('enlargePreviewButton').focus(); await h.get('enlargePreviewButton').click();
  assert.equal(h.get('enlargedPreviewDialog').open, true);
  assert.ok(h.get('enlargedPreviewPages').querySelectorAll('canvas').length > 0);
  await h.get('closeEnlargedPreview').click();
  assert.equal(h.get('enlargedPreviewDialog').open, false);
  assert.equal(h.context.document.activeElement, h.get('enlargePreviewButton'));
});


test('presentation controls leave a pending settings confirmation intact', async () => {
  const h = await monthlySpread();
  await h.get('saveSettingsButton').click();
  const value = await h.urls.get(h.downloads.at(-1).url).text();
  const input = h.get('settingsFileInput');
  input.files = [{ size: new TextEncoder().encode(value).length, text: async () => value }];
  const pending = input.emit('change'); await h.drain();
  assert.equal(h.get('appConfirmDialog').open, true);
  await select(h, 'previewJump', '1'); await select(h, 'previewMode', 'sheets');
  await h.get('mobilePreview').click();
  assert.equal(h.get('appConfirmDialog').open, true, 'view controls must not cancel an import');
  await h.get('appConfirmCancel').click(); await pending;
  assert.equal(h.app.state.startMonth, '2026-01');
});

test('trial A4 output uses full-size margin planning and duplex padding without changing the period', async () => {
  const h = await monthlySpread();
  await h.radio('printMode', 'a4'); await select(h, 'printMarginPreset', '5');
  await select(h, 'previewJump', '1');
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.equal(h.app.generatedPdf.pageCount, 4, 'one-slot A4 needs two duplex sheets for the padded spread');
  assert.match(await h.app.generatedPdf.blob.text(), /\/MediaBox \[0 0 595\.2756 841\.8898\]/);
  assert.equal(h.app.state.startMonth, '2026-01'); assert.equal(h.app.state.endMonth, '2026-03');
  assert.equal(h.app.state.printMarginMm, 5);
});


test('mobile tabs restore independent scroll positions and starting an export stays in place', async () => {
  const h = loadPlanner();
  h.context.innerWidth = 390;
  h.context.scrollTo = ({ top }) => { h.context.scrollY = top; };
  h.context.scrollY = 1342;
  await h.get('mobilePreview').click();
  assert.equal(h.context.scrollY, 0);
  h.context.scrollY = 60;
  await h.get('mobileOutput').click();
  assert.equal(h.context.scrollY, 0);
  h.context.scrollY = 415;
  await h.run(() => h.app.createPdf({ scope: 'current' }));
  assert.equal(h.context.scrollY, 415);
  for (const [tab, y] of [['mobileSettings', 1342], ['mobilePreview', 60], ['mobileOutput', 415]]) {
    await h.get(tab).click();
    assert.equal(h.context.scrollY, y);
  }
});

test('tapping the active phone tab returns to its top without resetting the other tabs', async () => {
  const h = loadPlanner();
  h.context.innerWidth = 393;
  h.context.scrollTo = ({ top }) => { h.context.scrollY = top; };
  h.context.scrollY = 1100;
  await h.get('mobileOutput').click();
  h.context.scrollY = 240;
  await h.get('mobileSettings').click();
  assert.equal(h.context.scrollY, 1100);
  await h.get('mobileSettings').click();
  assert.equal(h.context.scrollY, 0);
  await h.get('mobileOutput').click();
  assert.equal(h.context.scrollY, 240);
  await h.get('mobileSettings').click();
  assert.equal(h.context.scrollY, 0);
});

test('mobile tabs restore the last field after native focus moves to each tab before click', async () => {
  const h = loadPlanner(); h.context.innerWidth = 393;
  await h.radio('plannerSize', 'custom');
  // The small adapter flattens parsed HTML; connect the real field/panels used here.
  h.get('settingsPage').append(h.get('customFields'));
  h.get('customFields').append(h.get('customWidth'));
  const field = h.get('customWidth'); field.focus();
  h.get('mobilePreview').focus(); await h.get('mobilePreview').click();
  h.get('mobileSettings').focus(); await h.get('mobileSettings').click();
  assert.equal(h.context.document.activeElement, field);
  assert.equal(field.value, '95');
});

test('mobile return leaves focus on its tab when the remembered field becomes hidden or disconnected', async () => {
  for (const stale of ['hidden', 'disconnected', 'disabled']) {
    const h = loadPlanner(); h.context.innerWidth = 393;
    await h.radio('plannerSize', 'custom');
    h.get('settingsPage').append(h.get('customFields'));
    h.get('customFields').append(h.get('customWidth'));
    const field = h.get('customWidth'); field.focus();
    h.get('mobilePreview').focus(); await h.get('mobilePreview').click();
    if (stale === 'hidden') await h.radio('plannerSize', 'a5');
    if (stale === 'disconnected') Object.defineProperty(field, 'isConnected', { value: false });
    if (stale === 'disabled') field.disabled = true;
    h.get('mobileSettings').focus(); await h.get('mobileSettings').click();
    assert.equal(h.context.document.activeElement, h.get('mobileSettings'), stale);
  }
});


test('preview fits controls, paper and note above the viewport edge or mobile dock', async () => {
  for (const mobile of [false, true]) {
    const h = await monthlySpread();
    const rect = (width, height, top = 0) => ({ width, height, top, bottom: top + height });
    h.context.innerWidth = mobile ? 390 : 1360;
    h.context.innerHeight = mobile ? 844 : 720;
    let scroll = 0;
    h.context.scrollY = scroll;
    h.context.document.querySelector('.workspace').getBoundingClientRect = () => rect(700, 900, 180 - scroll);
    h.context.document.querySelector('.app-header').getBoundingClientRect = () => rect(700, 66);
    for (const [selector, height] of [['.preview-head',64],['.preview-toolbar',79],['.preview-note',40]]) {
      h.context.document.querySelector(selector).getBoundingClientRect = () => rect(700, height);
    }
    h.get('appMobileBottomBar').getBoundingClientRect = () => rect(390, 67);
    const stage = h.get('previewStage');
    stage.getBoundingClientRect = () => rect(mobile ? 360 : 700, 590);
    await h.radio('orientation', 'portrait');
    const portraitHeight = parseFloat(stage.style.height);
    assert.ok(180 + 64 + 79 + 40 + portraitHeight + (mobile ? 67 : 0) < h.context.innerHeight);
    scroll = 80; h.context.scrollY = scroll;
    await h.windowEvent('resize'); await h.drain();
    assert.equal(parseFloat(stage.style.height), portraitHeight, 'scroll position cannot inflate the preview');
    await h.radio('orientation', 'landscape');
    assert.ok(parseFloat(stage.style.height) < portraitHeight, 'wide paper does not leave a portrait-height empty stage');
    const holder = h.get('previewPages').querySelector('.sheet-holder');
    assert.ok(parseFloat(holder.style.height) < parseFloat(stage.style.height));

    if (mobile) {
      // Leave room for physical paper even when the controls exhaust the viewport.
      h.context.innerHeight = 568;
      await h.radio('orientation', 'portrait');
      await select(h, 'previewMode', 'bound');
      const image = h.get('previewPages').querySelector('.print-face-image');
      assert.ok(parseFloat(image.style.height) >= 150);
    }
  }
});
