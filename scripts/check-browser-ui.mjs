import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const config = JSON.parse(await fs.readFile('app.config.json', 'utf8'));
const repository = 'https://github.com/' + config.repository.owner + '/' + config.repository.name;
const license = (await fs.readFile('LICENSE', 'utf8')).replace(/\r\n/g, '\n').trim();
const entries = ['planner-refill-maker.html', 'dist/index.html', 'dist/index.self-extract.html'];
const viewports = [{ width: 360, height: 780 }, { width: 768, height: 980 }, { width: 1280, height: 900 }];
const browser = await chromium.launch({ headless: true });
await fs.mkdir('browser-qa', { recursive: true });

async function checkVisible(page, selector) {
  await page.locator(selector).waitFor({ state: 'visible' });
}
async function checkOverflow(page, label) {
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth, viewport: window.innerWidth
  }));
  assert.ok(widths.document <= widths.viewport + 1, label + ': horizontal overflow ' + JSON.stringify(widths));
}
async function checkRadioLabels(page, names) {
  const choices = await page.locator(names.map(name => 'input[name="' + name + '"]:visible').join(','))
    .evaluateAll(inputs => inputs.map(input => {
      const label = input.labels[0];
      const rect = label.getBoundingClientRect();
      const style = getComputedStyle(label), control = getComputedStyle(input);
      const custom = ['plannerSize', 'refillType', 'layout'].includes(input.name);
      const mark = getComputedStyle(label, input.name === 'refillType' ? '::before' : '::after');
      const hasMark = mark.content !== 'none' && mark.borderRightStyle === 'solid';
      return {
        id: input.id, name: input.name, checked: input.checked,
        fits: rect.height >= 44 && rect.width >= 44 && label.scrollWidth <= label.clientWidth + 1,
        flat: style.boxShadow === 'none',
        indicator: custom
          ? hasMark === input.checked && (!input.checked || style.backgroundColor !== 'rgba(0, 0, 0, 0)')
          : control.opacity === '1' && control.appearance !== 'none' && input.offsetWidth > 0
      };
    }));
  for (const name of names) {
    assert.equal(choices.filter(item => item.name === name && item.checked).length, 1, name);
  }
  for (const item of choices) assert.ok(item.fits && item.flat && item.indicator, JSON.stringify(item));
}
async function checkPaperChoices(page) {
  // The whole row is the target, including the name and dimensions.
  assert.equal(await page.locator('input[name="plannerSize"]:visible').count(), 7);
  await checkRadioLabels(page, ['plannerSize', 'orientation', 'refillType', 'layout']);
  await page.locator('#sizeA5').press('ArrowRight');
  assert.ok(await page.locator('#sizeBible').isChecked());
  const focus = await page.locator('label[for="sizeBible"]').evaluate(label => ({
    active: document.activeElement === label.control,
    visible: getComputedStyle(label).outlineStyle !== 'none',
    selected: getComputedStyle(label).color !== getComputedStyle(document.querySelector('label[for="sizeA5"]')).color
  }));
  assert.ok(focus.active && focus.visible && focus.selected, JSON.stringify(focus));
  await page.locator('label[for="sizeA5"] .choice-dim').click();
  assert.ok(await page.locator('#sizeA5').isChecked());
  await page.locator('label[for="landscape"]').click();
  assert.ok(await page.locator('#landscape').isChecked());
  const shape = id => page.locator('label[for="' + id + '"]').evaluate(label => {
    const style = getComputedStyle(label, '::before');
    return [parseFloat(style.width), parseFloat(style.height)];
  });
  const [wide, short] = await shape('sizeA5');
  assert.ok(wide > short && short > 0);
  assert.ok((await shape('sizeMicro5'))[0] < wide);
  await page.locator('#landscape').press('ArrowLeft');
  assert.ok(await page.locator('#portrait').isChecked());
  assert.deepEqual(await shape('sizeA5'), [short, wide]);
  await page.locator('label[for="layoutMonthlySpread"] .layout-description').click();
  assert.ok(await page.locator('#layoutMonthlySpread').isChecked());
  await checkRadioLabels(page, ['layout']);
  await page.locator('#layoutMonthlySpread').press('ArrowLeft');
  assert.ok(await page.locator('#layoutMonthlySingle').isChecked());
}
async function checkSheetDiagram(page) {
  // A5 on borderless A4 produces landscape miniatures even on narrow phones.
  await page.locator('label[for="printA4"]').click();
  await page.locator('label[for="duplexShort"]').click();
  await checkRadioLabels(page, ['printMode', 'duplexMode']);
  await checkVisible(page, '#paperMiniBack');
  const sides = await page.locator('.paper-mini').evaluateAll(items => items.map(item => {
    const parent = item.closest('.paper-mini-wrap').getBoundingClientRect();
    const paper = item.getBoundingClientRect();
    return paper.width > paper.height && paper.height > 0 &&
      paper.left >= parent.left && paper.right <= parent.right;
  }));
  assert.deepEqual(sides, [true, true]);
}
async function checkSummary(page) {
  const rows = await page.locator('.current-summary .summary-item').evaluateAll(items => items.map(item => {
    const row = item.getBoundingClientRect();
    const values = [...item.children].map(child => child.getBoundingClientRect());
    return { row: row.width, fits: values.every(r => r.left >= row.left - 1 && r.right <= row.right + 1),
      overflow: [...item.children].some(child => child.scrollWidth > child.clientWidth + 1) };
  }));
  assert.equal(rows.length, 5);
  assert.ok(rows.every(row => row.row > 0 && row.fits && !row.overflow), JSON.stringify(rows));
}
async function openTab(page, mobile, button, panel) {
  if (mobile) {
    const tab = page.locator(button);
    await tab.click();
    assert.equal(await tab.getAttribute('aria-current'), 'page');
    assert.equal(await tab.evaluate(el => getComputedStyle(el).boxShadow), 'none');
    assert.notEqual(await tab.evaluate(el => getComputedStyle(el).backgroundColor),
      await page.locator('.app-mobile-bottom-item:not([aria-current])').first().evaluate(el => getComputedStyle(el).backgroundColor));
  }
  await checkVisible(page, panel);
}
async function checkMobileResult(page, triggerY) {
  await page.waitForFunction(() => {
    const toast = document.querySelector('#appToast.show');
    return toast && getComputedStyle(toast).opacity === '1';
  });
  const positions = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const toast = rect('#appToast'), save = rect('#savePdfButton'), dock = rect('#appMobileBottomBar');
    return { top: save.top, bottom: save.bottom, dockTop: dock.top, toastTop: toast.top, toastBottom: toast.bottom,
      focused: document.activeElement.id, unobstructed: document.elementFromPoint(save.x + save.width / 2, save.y + save.height / 2)
        ?.closest('button')?.id === 'savePdfButton' };
  });
  assert.ok(Math.abs(positions.top - triggerY) <= 2, JSON.stringify({ triggerY, positions }));
  assert.ok(positions.toastTop >= 0 && positions.toastBottom <= positions.top, JSON.stringify(positions));
  assert.ok(positions.unobstructed && positions.bottom < positions.dockTop, JSON.stringify(positions));
  assert.equal(positions.focused, 'savePdfButton');
}
async function checkInfoVisibility(page) {
  const { width } = page.viewportSize();
  for (const selector of ['.page-intro', '.local-badge', '[data-i18n="localBadge"]', 'footer']) {
    assert.equal(await page.locator(selector).isVisible(), width > 600, selector + ' at ' + width + 'px');
  }
  if (width > 600) {
    assert.equal(await page.locator('#footerVersion').innerText(), 'v' + config.version);
    assert.match(await page.locator('footer').innerText(), /MIT License[\s\S]*GitHub/);
    assert.equal(await page.locator('footer a').getAttribute('href'), repository);
  }
}

async function checkCopy(page, expected, ja) {
  // Record only this page's writes. Deny the second one without touching the OS clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writes: [],
      async writeText(text) {
        this.writes.push(text);
        if (this.writes.length > 1) throw new DOMException('Denied', 'NotAllowedError');
      }
    } });
  });
  const button = page.getByRole('button', { name: ja ? 'バージョン情報をコピー' : 'Copy version info', exact: true });
  const selection = page.locator('[data-bk-select]');
  assert.ok(await button.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-bk-info] [role=status]').innerText(), ja ? 'コピーしました' : 'Copied');
  assert.ok(await selection.isHidden());
  await page.keyboard.press('Enter');
  await selection.waitFor({ state: 'visible' });
  assert.deepEqual(await page.evaluate(() => navigator.clipboard.writes), [expected, expected]);
  assert.equal(await selection.inputValue(), expected);
  assert.ok(await selection.evaluate(el => {
    const box = el.getBoundingClientRect(), body = el.closest('.dialog-body').getBoundingClientRect();
    return el === document.activeElement && el.readOnly && el.selectionStart === 0 && el.selectionEnd === el.value.length &&
      box.top >= body.top - 1 && box.bottom <= body.bottom + 1;
  }), 'Manual copy must be focused, fully selected and in view');
}

async function help(page, entry) {
  const ja = await page.locator('html').getAttribute('lang') === 'ja';
  const trigger = page.locator('#helpButton');
  await trigger.press('Enter');
  await checkVisible(page, '#helpDialog');
  const about = page.locator('[data-bk-about]');
  assert.equal(await about.evaluate(el => el.open), false);
  assert.match(await page.locator('[data-i18n="helpAbout"]').innerText(),
    ja ? /アプリ情報.*ソースコード.*バージョン情報をコピー/ : /About this app.*source code.*Copy version info/);
  assert.equal(await about.locator(':scope > summary').innerText(), ja ? 'アプリ情報' : 'About this app');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await checkVisible(page, '#buildVersion');
  assert.equal(await page.locator('#buildVersion').innerText(), config.version);
  const { built, revision, variant } = await page.locator('[data-bk-info]').evaluate(el => ({ ...el.dataset }));
  assert.match(built, /^\d{4}-\d\d-\d\d \d\d:\d\d UTC$/);
  assert.equal(await page.locator('#builtAt').innerText(), built);
  assert.equal(variant, entry.endsWith('.self-extract.html') ? 'self-extract' : 'readable');
  const source = page.locator('[data-bk-source]');
  const url = revision ? repository + '/tree/' + revision : repository;
  assert.equal(await source.getAttribute('href'), url);
  assert.equal(await source.innerText(), url);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const notice = page.locator('#appLicenseText');
  await notice.waitFor({ state: 'visible' });
  assert.equal((await notice.textContent()).replace(/\r\n/g, '\n').trim(), license);
  const geometry = await notice.evaluate(el => {
    el.scrollIntoView({ block: 'end', behavior: 'instant' });
    const body = el.closest('.dialog-body'), bounds = body.getBoundingClientRect();
    const last = el.getBoundingClientRect().bottom;
    return { end: last > bounds.top && last <= bounds.bottom + 2, width: body.scrollWidth <= body.clientWidth + 1,
      dialogFits: el.closest('dialog').getBoundingClientRect().bottom <= window.innerHeight + 1 };
  });
  assert.ok(geometry.end && geometry.width && geometry.dialogFits, JSON.stringify(geometry));
  await page.keyboard.press('Tab');
  assert.ok(await source.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Tab');
  const expected = [config.name, 'v' + config.version, built, variant, revision].filter(Boolean).join(' / ');
  await checkCopy(page, expected, ja);
  await page.keyboard.press('Escape');
  await page.locator('#helpDialog').waitFor({ state: 'hidden' });
  await page.locator('[data-bk-about][open]').waitFor({ state: 'detached' });
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
}

async function checkEnlargedPreviewControls(page) {
  const mobile = page.viewportSize().width <= 600;
  await openTab(page, mobile, '#mobilePreview', '#previewPage');
  const trigger = page.locator('#enlargePreviewButton'), dialog = page.locator('#enlargedPreviewDialog');
  await trigger.press('Enter');
  await checkVisible(page, '#enlargedPreviewDialog');
  const value = page.locator('#enlargedZoomValue');
  assert.equal(await value.innerText(), '150%');
  for (const [id, key, zoom] of [
    ['enlargedZoomIn', 'Enter', '175%'],
    ['enlargedZoomOut', 'Space', '150%'],
    ['enlargedZoomValue', 'Enter', '100%'],
    ['enlargedZoomFit', 'Space', null],
  ]) {
    const button = page.locator('#' + id);
    await button.press(key);
    assert.ok(await dialog.isVisible(), id + ': keyboard activation closed the preview');
    assert.ok(await button.evaluate(el => document.activeElement === el), id + ': lost focus');
    if (zoom !== null) assert.equal(await value.innerText(), zoom);
  }
  await value.click();
  await page.locator('#enlargedZoomIn').click();
  assert.equal(await value.innerText(), '125%');
  assert.ok(await dialog.isVisible());
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate(el => document.activeElement === el));
  await trigger.press('Enter');
  await checkVisible(page, '#enlargedPreviewDialog');
  await page.mouse.click(1, 1);
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate(el => document.activeElement === el));
  await trigger.press('Enter');
  await page.locator('#closeEnlargedPreview').click();
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate(el => document.activeElement === el));
  await openTab(page, mobile, '#mobileSettings', '#settingsPage');
}

async function checkAppInfo(page, entry) {
  const viewport = page.viewportSize();
  await checkInfoVisibility(page);
  await help(page, entry);
  if (viewport.width === 360) {
    for (const width of [600, 601]) {
      await page.setViewportSize({ width, height: 980 });
      await checkInfoVisibility(page);
      await checkOverflow(page, width + 'px');
    }
    await page.setViewportSize({ width: 393, height: 252 });
    await help(page, entry);
    await page.setViewportSize(viewport);
  }
}
try {
  for (const entry of entries) {
    for (const viewport of viewports) {
      const mobile = viewport.width <= 600;
      const label = path.basename(entry) + '-' + viewport.width;
      const context = await browser.newContext({ viewport, locale: 'ja-JP', acceptDownloads: true });
      const errors = [], requests = [];
      context.on('request', req => { if (/^https?:/i.test(req.url())) requests.push(req.url()); });
      await context.route(/^https?:\/\//i, route => route.abort());
      await context.setOffline(true);
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.on('pageerror', error => errors.push(String(error)));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      try {
        await page.goto(pathToFileURL(path.resolve(entry)).href, { waitUntil: 'load' });
        await checkVisible(page, '#languageButton');
        await checkVisible(page, '#settingsPage');
        await page.waitForFunction(() => document.querySelector('#mobileSettings span').textContent.trim().length > 0);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.locator('#versionBadge').count(), 0);
        const privacyLabel = page.locator('[data-i18n="localBadge"]');
        assert.equal(await privacyLabel.textContent(), '完全ローカル処理');
        if (mobile) {
          assert.equal(await page.locator('#outputPage').isVisible(), false);
          assert.equal(await page.locator('#previewPage').isVisible(), false);
        }
        await checkOverflow(page, label + ' Japanese settings');
        await checkPaperChoices(page);
        await checkSummary(page);
        await checkAppInfo(page, entry);
        await checkEnlargedPreviewControls(page);

        // Switch language using the real UI, then verify the same workflow.
        await page.locator('#languageButton').click();
        assert.equal(await page.locator('html').getAttribute('lang'), 'en');
        assert.equal(await privacyLabel.textContent(), 'Fully local processing');
        await checkSummary(page);
        await checkOverflow(page, label + ' English settings');
        await checkAppInfo(page, entry);
        await checkEnlargedPreviewControls(page);

        // A short actual PDF generation keeps the test fast.
        await page.locator('label[for="typeNotes"]').click();
        await page.locator('#contentShortcut').click();
        await page.waitForFunction(() => {
          const summary = document.querySelector('#contentSummary');
          const top = document.querySelector('.app-header').getBoundingClientRect().bottom;
          return document.activeElement === summary && summary.parentElement.open &&
            summary.getBoundingClientRect().top >= top && summary.getBoundingClientRect().bottom < innerHeight - 74;
        });
        assert.equal(await page.locator('#contentHeading').innerText(), 'Pages & ruling');
        await page.locator('#notesCount').fill('1');
        await page.locator('#notesCount').press('Tab');
        assert.match(await page.locator('#pageCountText').innerText(), /\b1\b/);
        assert.equal(await page.locator('#contentShortcutText').textContent(), '1 page');
        if (mobile) {
          await page.locator('#mobileSettings').click();
          await page.waitForFunction(() => window.scrollY === 0);
          assert.ok(await page.locator('#typeNotes').isChecked());
        }
        await checkSummary(page);
        await page.locator('.current-summary').scrollIntoViewIfNeeded();
        await page.screenshot({ path: 'browser-qa/' + label + '-settings.png' });
        const settingsY = await page.evaluate(() => window.scrollY);

        await openTab(page, mobile, '#mobilePreview', '#previewPage');
        await page.locator('#enlargePreviewButton').click();
        await checkVisible(page, '#enlargedPreviewDialog');
        await page.locator('#enlargedZoomFit').press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'enlargedPreviewViewport');
        await page.locator('#enlargedPreviewViewport').evaluate(el => { el.scrollTop = 0; });
        await page.keyboard.press('ArrowDown');
        await page.waitForFunction(() => document.querySelector('#enlargedPreviewViewport').scrollTop > 0);
        await page.locator('#closeEnlargedPreview').click();
        await page.locator('#enlargedPreviewDialog').waitFor({ state: 'hidden' });

        await openTab(page, mobile, '#mobileOutput', '#outputPage');
        assert.equal(await page.locator('#outputPage [data-i18n="pdfExportTitle"]').count(), 1);
        assert.equal(await page.locator('#outputRange').innerText(), '1 page');
        assert.match(await page.locator('#outputRefill').innerText(), /A5.*148 × 210 mm/);
        await checkSheetDiagram(page);
        await page.locator('label[for="printLetter"]').click();
        await checkVisible(page, '#duplexNote');
        await checkVisible(page, '#printMarginWarning');
        assert.match(await page.locator('#duplexNote').innerText(), /same flip edge/);
        const note = await page.locator('#duplexNote').evaluate(el => ({
          background: getComputedStyle(el).backgroundColor,
          gap: el.getBoundingClientRect().top - el.previousElementSibling.getBoundingClientRect().bottom
        }));
        assert.equal(note.background, 'rgba(0, 0, 0, 0)');
        assert.ok(note.gap >= 7, JSON.stringify(note));
        await checkOverflow(page, label + ' duplex output');
        await page.locator('#printMarginPreset').selectOption('3');
        assert.equal(await page.locator('#printMarginWarning').isVisible(), false);
        await page.locator('#printMarginPreset').selectOption('0');
        await page.locator('#duplexNote').scrollIntoViewIfNeeded();
        await page.screenshot({ path: 'browser-qa/' + label + '-output.png' });
        await page.locator('label[for="duplexOff"]').click();
        assert.equal(await page.locator('#duplexNote').isVisible(), false);
        await page.locator('label[for="printExact"]').click();
        assert.equal(await page.locator('#printMarginWarning').isVisible(), false);
        await page.locator('#pdfFilename').fill('browser-qa.pdf');
        if (mobile) {
          // Expand the correction fields so the compact output page needs scrolling.
          await page.locator('#printShiftDetails > summary').click();
          await page.locator('#generatePdfButton').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          const outputY = await page.evaluate(() => window.scrollY);
          assert.ok(settingsY > 0 && outputY > 0);
          await openTab(page, mobile, '#mobileSettings', '#settingsPage');
          assert.equal(await page.evaluate(() => window.scrollY), settingsY);
          await openTab(page, mobile, '#mobileOutput', '#outputPage');
          assert.equal(await page.evaluate(() => window.scrollY), outputY);
        }
        const fill = selector => page.locator(selector).evaluate(el => getComputedStyle(el).backgroundColor);
        await page.mouse.move(0, 0);
        const primaryFill = await fill('#generatePdfButton');
        assert.equal(await page.locator('#generatePdfButton').innerText(), 'Create full PDF');
        assert.equal(await page.locator('#generatePdfButton svg').count(), 0);
        const triggerY = (await page.locator('#generatePdfButton').boundingBox()).y;
        await page.locator('#generatePdfButton').click();
        await page.locator('#pdfResult').waitFor({ state: 'visible', timeout: 60000 });
        await page.mouse.move(0, 0);
        await checkVisible(page, '#savePdfButton svg');
        assert.equal(await fill('#savePdfButton'), primaryFill);
        if (!mobile) assert.notEqual(await fill('#generatePdfButton'), primaryFill);
        if (mobile) await checkMobileResult(page, triggerY);
        const downloadPromise = page.waitForEvent('download');
        await page.locator('#savePdfButton').click();
        const download = await downloadPromise;
        assert.equal(download.suggestedFilename(), 'browser-qa.pdf');
        const pdf = await fs.readFile(await download.path());
        assert.match(pdf.subarray(0, 8).toString('ascii'), /^%PDF-/);
        assert.ok(pdf.length > 100);
        assert.equal(await page.locator('#pdfError').isVisible(), false);
        if (mobile) {
          // Also cover a tall phone with no scroll offset to compensate for
          // the full PDF's status message when switching to a trial.
          if (entry === entries[0]) {
            await page.locator('#printShiftDetails > summary').click();
            await page.setViewportSize({ width: 600, height: 960 });
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          }
          const trial = page.locator('#trialPdfButton');
          await trial.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          if (entry === entries[0]) assert.equal(await page.evaluate(() => window.scrollY), 0);
          assert.equal(await page.locator('#pdfResultTitle').innerText(), 'Full PDF ready');
          const trialY = (await trial.boundingBox()).y;
          await trial.press('Enter');
          await checkVisible(page, '#savePdfButton');
          assert.equal(await page.locator('#savePdfLabel').innerText(), 'Save trial PDF');
          assert.equal(await page.locator('#pdfResultTitle').innerText(), 'Trial PDF ready');
          await page.mouse.move(0, 0);
          assert.equal(await fill('#savePdfButton'), primaryFill);
          assert.notEqual(await fill('#generatePdfButton'), primaryFill);
          await checkMobileResult(page, trialY);
          await page.setViewportSize(viewport);
        }
        // A settings change invalidates the previous PDF.
        await page.locator('label[for="printLetter"]').click();
        assert.equal(await page.locator('#savePdfButton').isEnabled(), false);
        assert.equal(await page.locator('#generatePdfButton').isVisible(), true);
        await page.mouse.move(0, 0);
        assert.equal(await fill('#generatePdfButton'), primaryFill);
        assert.deepEqual(requests, [], 'Unexpected network requests');
        assert.deepEqual(errors, [], 'Browser errors');
        console.log('PASS ' + label + ' (JA/EN, help, preview, print settings, PDF, offline)');
      } catch (error) {
        await page.screenshot({ path: 'browser-qa/' + label + '-failure.png' }).catch(() => {});
        throw error;
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
