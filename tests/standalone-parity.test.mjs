import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const config = JSON.parse(fs.readFileSync('app.config.json', 'utf8'));
const repository = `https://github.com/${config.repository.owner}/${config.repository.name}`;

function expandAboutSource(cwd = new URL('../', import.meta.url)) {
  const script = "$t=[IO.File]::ReadAllText((Join-Path $PWD 'src/index.template.html'));" +
    "$s=& ./scripts/expand-app-info.ps1 -Template $t -Variant readable;" +
    "[Console]::Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($s)))";
  const bytes = execFileSync('pwsh', ['-NoProfile', '-Command', script],
    { cwd, encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
  return Buffer.from(bytes, 'base64').toString('utf8').replace(/\r\n/g, '\n');
}

function revisionOf(html) {
  const revision = html.match(/data-revision="([a-f0-9]{40}|)"/)?.[1];
  assert.notEqual(revision, undefined, 'Expected a full Git commit ID or an empty revision');
  const url = revision ? repository + '/tree/' + revision : repository;
  const link = html.match(/<a data-bk-source href="([^"]+)"[^>]*>([^<]+)<\/a>/);
  assert.equal(link?.[1], url, 'Source link must follow the recorded revision');
  assert.equal(link?.[2], url, 'The same URL must be readable offline');
  return revision;
}

function editableTemplate(html) {
  const manifest = JSON.parse(html.match(/const BUILD_MANIFEST = (.*);/)[1]);
  const built = new Date(manifest.generatedAtUtc).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  assert.ok(html.includes(`data-built="${built}"`), 'About time must match the build manifest');
  for (const [name, token] of [['APP_CONFIG', '__APP_CONFIG_JSON__'], ['BUILD_MANIFEST', '__BUILD_MANIFEST_JSON__'], ['assetBundle', '__EMBEDDED_ASSET_BUNDLE_JSON__']]) {
    html = html.replace(new RegExp(`(const ${name} = )[\\s\\S]*?;\\r?\\n`), `$1${token};\n`);
  }
  return html.replace(/data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g, '__APP_ICON_DATA_URI__').replace(/\r\n/g, '\n')
    .replace(`data-built="${built}"`, 'data-built="BUILD_TIME"');
}

test('checked-in standalone contains the current source and built release stays in sync', () => {
  const source = expandAboutSource().replace(/data-built="[^"]*"/, 'data-built="BUILD_TIME"');
  const revision = revisionOf(source);
  if (fs.existsSync('dist/index.html')) {
    assert.equal(editableTemplate(fs.readFileSync('dist/index.html', 'utf8')), source, 'Rebuild dist/index.html');
  }

  const file = 'planner-refill-maker.html';
  let root = editableTemplate(fs.readFileSync(file, 'utf8'));
  const pinned = revisionOf(root);
  assert.ok(pinned, 'Commit build inputs before generating the checked-in standalone');
  if (pinned !== revision) {
    // A source archive has no Git history. A squash or shallow checkout can also
    // put the generated file and its inputs in one commit, with a different ID.
    if (revision) {
      const recordedAt = execFileSync('git', ['log', '-1', '--format=%H', '--', file], { encoding: 'utf8' }).trim();
      assert.equal(recordedAt, revision, 'The standalone points to a different source commit');
    }
    const url = revision ? repository + '/tree/' + revision : repository;
    root = root.replace(`data-revision="${pinned}"`, `data-revision="${revision}"`)
      .replaceAll(repository + '/tree/' + pinned, url);
  }
  assert.equal(root, source, 'Rebuild and copy dist/index.html to planner-refill-maker.html before publishing');
});

test('source links track build inputs, ignoring generated-only commits and falling back for local edits', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-about-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  for (const file of ['app.config.json', 'LICENSE', 'src/app-info.json', 'scripts/expand-app-info.ps1']) {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.copyFileSync(file, path.join(cwd, file));
  }
  const template = path.join(cwd, 'src/index.template.html');
  fs.writeFileSync(template, 'data-bk-license <!--BK:VERSION--> data-revision="<!--BK:REV-->" <!--BK:SOURCELINK-->');
  const buildRevision = () => revisionOf(expandAboutSource(cwd));
  assert.equal(buildRevision(), '', 'Source archive');
  const git = (...args) => execFileSync('git',
    ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], { cwd, encoding: 'utf8' }).trim();
  git('init', '--quiet');
  git('add', '.');
  git('commit', '-qm', 'Inputs');
  const inputs = git('rev-parse', 'HEAD');
  fs.writeFileSync(path.join(cwd, 'planner-refill-maker.html'), 'generated');
  git('add', '.');
  git('commit', '-qm', 'Generated copy');
  assert.equal(buildRevision(), inputs);
  const extra = path.join(cwd, 'src/extra.html');
  fs.writeFileSync(extra, 'local');
  assert.equal(buildRevision(), '', 'Untracked source');
  fs.unlinkSync(extra);
  fs.appendFileSync(template, 'modified');
  assert.equal(buildRevision(), '', 'Uncommitted source');
  git('commit', '-qam', 'Update inputs');
  assert.equal(buildRevision(), git('rev-parse', 'HEAD'));
});
