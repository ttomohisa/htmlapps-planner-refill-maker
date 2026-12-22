import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { loadPlanner } from './helpers/planner-harness.mjs';

const source = fs.readFileSync(new URL('../src/index.template.html', import.meta.url), 'utf8');

test('paper choices show the width and height that the selected orientation will print', async () => {
  const h = loadPlanner();
  const size = key => h.context.document.querySelector('[data-paper-size="' + key + '"]').textContent;
  assert.equal(size('a5'), '148 × 210 mm');
  await h.radio('orientation', 'landscape');
  assert.equal(size('a5'), '210 × 148 mm');
  assert.equal(size('bible'), '170 × 95 mm');
  await h.radio('plannerSize', 'custom');
  await h.input('customWidth', '91.5');
  await h.input('customHeight', '170');
  assert.equal(size('custom'), '170 × 91.5 mm');
  assert.equal(size('custom'), h.get('effectiveSizeText').textContent);
  await h.radio('orientation', 'portrait');
  assert.equal(size('custom'), '91.5 × 170 mm');
  await h.radio('plannerSize', 'bible');
  assert.equal(size('custom'), 'Enter dimensions');
  assert.equal(size('bible'), h.get('effectiveSizeText').textContent);
});

test('the range shortcut and PDF summary follow dated, undated and two-page layouts', async () => {
  const h = loadPlanner(undefined, { language: 'ja', savedSettings: {
    sizeKey: 'bible', startMonth: '2027-12', endMonth: '2028-02',
    weeklyStartDate: '2027-12-28', weeklyEndDate: '2028-01-02',
    dailyStartDate: '2028-02-01', dailyEndDate: '2028-02-29', dailyWeekdays: [1, 2, 3, 4, 5]
  } });
  function check(range, count) {
    assert.equal(h.get('contentShortcutText').textContent, range);
    assert.equal(h.get('contentValue').textContent, range);
    assert.ok(h.get('contentShortcut').attributes['aria-label'].includes(range));
    assert.equal(h.get('pageCountText').textContent, count);
    assert.equal(h.get('outputRange').textContent, range + ' · ' + count);
  }
  await h.radio('layout', 'monthly-spread');
  check('2027年12月〜2028年2月', '6 ページ');
  assert.equal(h.get('outputRefill').textContent, 'バイブル · 95 × 170 mm · 月間 見開き');
  await h.radio('orientation', 'landscape');
  assert.match(h.get('outputRefill').textContent, /170 × 95 mm/);
  await h.radio('refillType', 'yearly');
  check('2027〜2028年', '2 ページ');
  await h.radio('refillType', 'daily');
  check('2028/2/1〜2/29', '21 ページ');
  await h.radio('refillType', 'weekly');
  check('2027/12/28〜2028/1/2', '1 ページ');
  await h.get('languageButton').click();
  check('Dec 28, 2027 – Jan 2, 2028', '1 page');
  await h.radio('refillType', 'monthly');
  check('Dec 2027 – Feb 2028', '6 pages');
  await h.radio('dateMode', 'undated');
  await h.input('undatedCount', '3');
  check('Undated · 3 months', '6 pages');
  assert.equal(h.get('contentShortcut').dataset.pages, 'true');
});

test('jumping to content opens the right section and an incomplete edit hides stale export information', async () => {
  const h = loadPlanner(undefined, { savedSettings: { startMonth: '2027-08', endMonth: '2027-08' } });
  assert.equal(h.get('contentShortcutText').textContent, 'Aug 2027');
  await h.get('contentShortcut').click();
  assert.equal(h.get('dateContentSection').open, true);
  assert.equal(h.context.document.activeElement, h.get('contentSummary'));
  await h.input('endMonth', '2027-07');
  assert.equal(h.get('contentShortcutText').textContent, 'Check input');
  assert.equal(h.get('outputSelection').hidden, true);
  await h.input('endMonth', '2027-12');
  assert.equal(h.get('contentShortcutText').textContent, 'Aug – Dec 2027');
  assert.equal(h.get('outputSelection').hidden, false);
  for (const [type, count, label] of [['notes', '4', 'Pages & ruling'], ['purpose', '2', 'Tracker pages']]) {
    await h.radio('refillType', type);
    await h.input(type + 'Count', '');
    assert.equal(h.get('outputSelection').hidden, true);
    await h.input(type + 'Count', count);
    assert.equal(h.get('outputSelection').hidden, false);
    assert.equal(h.get('contentHeading').textContent, label);
    assert.equal(h.get('outputRange').textContent, count + ' pages');
    assert.equal(h.get('contentShortcutText').textContent, count + ' pages');
  }
  await h.radio('plannerSize', 'custom');
  await h.input('customWidth', '');
  assert.equal(h.get('outputSelection').hidden, true);
  await h.radio('plannerSize', 'a5');
  assert.equal(h.get('outputSelection').hidden, false);
});

test('illustrated note choices follow the spacing of each pattern in both languages', async () => {
  const h = loadPlanner();
  const spacing = pattern => h.context.document.querySelector('[data-ruling="' + pattern + '"]').textContent;
  await h.radio('refillType', 'notes');
  assert.equal(spacing('lined'), '7 mm spacing');
  await h.input('spacingLined', '6.5');
  await h.radio('layout', 'notes-grid');
  await h.input('spacingGridPreset', '4', 'change');
  assert.equal(spacing('lined'), '6.5 mm spacing');
  assert.equal(spacing('grid'), '4 mm spacing');
  assert.equal(spacing('dot'), '5 mm spacing');
  await h.get('languageButton').click();
  assert.equal(spacing('lined'), '6.5 mm 間隔');
  assert.equal(spacing('grid'), '4 mm 間隔');
  await h.input('spacingGridPreset', 'default', 'change');
  assert.equal(spacing('grid'), '5 mm 間隔');
});

test('print calibration errors stay below their own input without blank reserved rows', async () => {
  assert.match(source, /\.print-shift-fields \{[^}]*align-items:start/);
  assert.match(source, /\.print-shift-fields \.text-field \{[^}]*grid-template-rows:auto auto;align-content:start/);
  assert.match(source, /\.print-shift-fields \.field-error \{[^}]*overflow-wrap:anywhere/);
  assert.match(source, /\.print-shift-fields \.field-error:empty \{ display:none; \}/);
  assert.doesNotMatch(source, /\.print-shift-fields[^}]*3\.3em/);
  assert.match(source, /\.print-shift-fields \.numeric-control input \{[^}]*border:0/);
  assert.match(source, /printShiftRange:'各 ±10 mm（0\.1 mm刻み）'/);
  assert.match(source, /printShiftRange:'Each ±10 mm \(0\.1 mm steps\)'/);
  const h=loadPlanner();
  await h.input('printShiftFrontX', '');
  assert.match(h.get('printShiftFrontXError').textContent, /-10.*\+10/);
  assert.equal(h.get('printShiftFrontX').attributes['aria-invalid'], 'true');
  assert.equal(h.get('printShiftFrontYError').textContent, '');
  assert.equal(h.get('generatePdfButton').disabled, true);
  await h.input('printShiftFrontX', '1.3');
  assert.equal(h.get('printShiftFrontX').attributes['aria-invalid'], 'false');
  assert.equal(h.get('printShiftFrontXError').textContent, '');
  assert.equal(h.get('generatePdfButton').disabled, false);
  await h.input('printShiftFrontY', '11');
  assert.equal(h.get('printShiftFrontY').attributes['aria-invalid'], 'true');
  await h.input('printShiftFrontY', '1.2', 'blur');
  assert.equal(h.get('printShiftFrontY').attributes['aria-invalid'], 'false');
  assert.equal(h.errors.length, 0);
});

test('day quick actions are grouped separately from day checkboxes and keep their active states synchronized', async () => {
  assert.match(source, /class="weekday-quick-select" role="group" aria-labelledby="dailyWeekdayQuickLabel"/);
  assert.match(source, /class="weekday-filters" role="group" aria-labelledby="dailyWeekdaysLabel"/);
  assert.match(source, /@container weekday-selector \(max-width:360px\)/);
  const h=loadPlanner();
  await h.radio('refillType','daily');
  await h.input('dailyStartDate','2026-11-09');
  await h.input('dailyEndDate','2026-11-15');
  assert.equal(h.get('dailyWeekdayCount').textContent,'7 days selected');
  assert.equal(h.get('dailyAllDays').attributes['aria-pressed'],'true');
  assert.equal(h.get('dailyWorkdays').attributes['aria-pressed'],'false');
  await h.get('dailyWorkdays').click();
  assert.deepEqual(Array.from(h.app.state.dailyWeekdays),[1,2,3,4,5]);
  assert.equal(h.get('dailyAllDays').attributes['aria-pressed'],'false');
  assert.equal(h.get('dailyWorkdays').attributes['aria-pressed'],'true');
  assert.equal(h.get('dailyWeekdayCount').textContent,'5 days selected');
  const monday=h.get('dailyWeekday1');
  monday.checked=false;await monday.emit('change');await h.drain();
  assert.equal(h.get('dailyAllDays').attributes['aria-pressed'],'false');
  assert.equal(h.get('dailyWorkdays').attributes['aria-pressed'],'false');
  assert.equal(h.get('dailyWeekdayCount').textContent,'4 days selected');
  await h.get('dailyAllDays').click();
  assert.equal(h.get('dailyWeekdayCount').textContent,'7 days selected');
  assert.equal(h.get('dailyAllDays').attributes['aria-pressed'],'true');
  assert.ok(h.app.allPageSpecs().length>0);
  await h.get('languageButton').click();
  assert.equal(h.get('dailyWeekdayCount').textContent,'7日選択中');
  assert.equal(h.get('dailyAllDays').attributes['aria-pressed'],'true');
  assert.equal(h.errors.length,0);
});


test('print notes are plain text, and the live settings summary uses five label/value rows', () => {
  const note = source.match(/\.duplex-note \{([^}]+)\}/)[1];
  assert.doesNotMatch(note, /background|border-radius/);
  assert.match(note, /margin:8px 0 0/);
  assert.match(note, /padding:0/);
  assert.match(source, /\.print-shift-warning \{[^}]*color:var\(--danger\)/);
  const summary = source.match(/<dl class="current-summary" aria-live="polite">([\s\S]*?)<\/dl>/)[1];
  assert.equal((summary.match(/class="summary-item"/g) || []).length, 5);
  assert.equal((summary.match(/<dt\b/g) || []).length, 5);
  assert.equal((summary.match(/<dd\b/g) || []).length, 5);
  for (const id of ['selectedSizeName','effectiveSizeText','ringMarginSummaryText','selectedLayoutText','pageCountText','printOutputSummaryText']) {
    assert.ok(summary.includes(`id="${id}"`), id);
  }
  assert.doesNotMatch(source, /\.summary-item\s*\+\s*\.summary-item\s*\{[^}]*border-top/);
  assert.doesNotMatch(source, /\.summary-item\s*\{[^}]*background/);
});

test('single-day and one-page summaries use the correct units in both languages', async () => {
  const h = loadPlanner(undefined, { savedSettings: {
    refillType: 'daily', dailyStartDate: '2026-11-09', dailyEndDate: '2026-11-09', dailyWeekdays: [1]
  } });
  assert.equal(h.get('dailyWeekdayCount').textContent, '1 day selected');
  assert.match(h.get('printOutputSummaryText').textContent, /1 content page · 1 PDF face$/);
  await h.get('languageButton').click();
  assert.equal(h.get('dailyWeekdayCount').textContent, '1日選択中');
  assert.match(h.get('printOutputSummaryText').textContent, /内容1ページ · PDF 1面$/);
});

test('only layouts with a weekday grid or flexible first page offer the respective settings', async () => {
  const h = loadPlanner();
  await h.radio('weekStart', 'sunday');
  await h.radio('firstPageSide', 'left');
  for (const [layout, noWeekStart, fixed] of [
    ['monthly-list', true, false], ['monthly-list-spread', true, true],
    ['monthly-spread', false, true], ['monthly-single', false, false]
  ]) {
    await h.radio('layout', layout);
    assert.equal(h.get('weekStartSettingGroup').hidden, noWeekStart, layout);
    assert.equal(h.get('adjacentRow').hidden, noWeekStart, layout);
    assert.equal(h.get('firstPageGroup').hidden, fixed, layout);
  }
  assert.equal(h.get('weekSunday').checked, true);
  assert.equal(h.get('firstPageLeft').checked, true);
});

for (const language of ['ja','en']) {
  test(`${language}: duplex and zero-margin guidance follow active print settings`, async () => {
    const h=loadPlanner(undefined,{language});
    await h.radio('printMode','letter');
    await h.radio('duplexMode','short');
    assert.equal(h.get('duplexNote').hidden,false);
    assert.match(h.get('duplexNote').textContent, language==='ja' ? /プリンター側でも同じとじ方向/ : /same flip edge/);
    assert.equal(h.get('printMarginWarning').hidden,false);
    await h.radio('duplexMode','off');
    assert.equal(h.get('duplexNote').hidden,true);
    assert.equal(h.get('duplexNote').textContent,'');
    await h.radio('printMode','exact');
    assert.equal(h.get('printMarginWarning').hidden,true);
    assert.equal(h.errors.length,0);
  });
}
