import {execFileSync} from 'node:child_process';
function expandAboutSource() {
  const script = "$t=[IO.File]::ReadAllText((Join-Path $PWD 'src/index.template.html'));" +
    "$s=& ./scripts/expand-app-info.ps1 -Template $t;" +
    "[Console]::Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($s)))";
  const bytes = execFileSync('pwsh', ['-NoProfile','-Command',script],
    {cwd: new URL('../', import.meta.url), encoding:'utf8', maxBuffer: 12 * 1024 * 1024});
  return Buffer.from(bytes, 'base64').toString('utf8');
}

function normalizeAboutBuild(value) {
  return value.replace(/ data-built="\d{4}-\d\d-\d\d \d\d:\d\d UTC" data-revision="(?:[a-f0-9]{40})?"/g, ' data-built="BUILD_TIME" data-revision=""')
    .replace(/(https:\/\/github\.com\/ttomohisa\/htmlapps-planner-refill-maker)\/tree\/[0-9a-f]{40}(?=["<])/g, '$1')
    .replace(/(<span data-bk-en>Built<\/span><\/dt><dd>)\d{4}-\d\d-\d\d \d\d:\d\d UTC<\/dd>/g, '$1BUILD_TIME</dd>');
}

import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

function editableTemplate(html) {
  html = normalizeAboutBuild(html);
  for (const [name, token] of [['APP_CONFIG', '__APP_CONFIG_JSON__'], ['BUILD_MANIFEST', '__BUILD_MANIFEST_JSON__'], ['assetBundle', '__EMBEDDED_ASSET_BUNDLE_JSON__']]) {
    html = html.replace(new RegExp(`(const ${name} = )[\\s\\S]*?;\\r?\\n`), `$1${token};\n`);
  }
  return html.replace(/data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g, '__APP_ICON_DATA_URI__').replace(/\r\n/g, '\n');
}

test('checked-in standalone contains the current source and built release stays in sync', () => {
  const source = normalizeAboutBuild(expandAboutSource()).replace(/\r\n/g, '\n');
  const root = fs.readFileSync('planner-refill-maker.html', 'utf8');
  assert.equal(editableTemplate(root), source, 'Rebuild and copy dist/index.html to planner-refill-maker.html before publishing');
  if (fs.existsSync('dist/index.html')) assert.equal(editableTemplate(fs.readFileSync('dist/index.html', 'utf8')), source);
});
