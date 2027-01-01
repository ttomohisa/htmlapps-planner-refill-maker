import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { assetNames, verifyPair, verifyReleaseFiles, verifyDistribution, parseTagRefs, verifyTagState, verifyPagesBytes, distributionNames, versionGreater } from '../scripts/check-publication.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const commit = 'a'.repeat(40), different = 'b'.repeat(40);
const identity = { version: '1.4.3', revision: commit, repository: 'owner/repo' };
const version = identity.version, tag = 'v' + version;
const manifest = { app: { version } };
function bytes() {
  const html = Buffer.from('const APP_CONFIG = {"version":"1.4.3"};\nconst BUILD_MANIFEST = ' + JSON.stringify(manifest) + ';\n<div data-revision="' + commit + '"></div><a data-bk-source href="https://github.com/owner/repo/tree/' + commit + '">Source</a>');
  const compressed = gzipSync(html), wrapper = Buffer.from('<script id="self-extract-payload" type="application/octet-stream">' + compressed.toString('base64') + '</script>');
  return { html, compressed, wrapper };
}
function releaseFiles() {
  const { html, wrapper } = bytes(), [a,b,c] = assetNames(version);
  return { [a]: html, [b]: wrapper, [c]: Buffer.from(hash(html) + '  ' + a + '\n' + hash(wrapper) + '  ' + b + '\n') };
}
function release() {
  return { tag_name: tag, draft: false, prerelease: false, assets: assetNames(version).map(name => ({ name, state: 'uploaded' })) };
}

test('newer release/retry versions are compared numerically, never lexically', () => {
  assert.equal(versionGreater('1.10.0', '1.9.99'), true);
  assert.equal(versionGreater('1.9.99', '1.10.0'), false);
  assert.equal(versionGreater('1.4.3', '1.4.3'), false);
  assert.throws(() => versionGreater('1.4-beta', '1.4.3'));
});
test('tag lookup resolves lightweight and annotated references without moving a tag', () => {
  assert.equal(parseTagRefs('', tag), null);
  assert.equal(parseTagRefs(commit + '\trefs/tags/' + tag + '\n', tag), commit);
  assert.equal(parseTagRefs(different + '\trefs/tags/' + tag + '\n' + commit + '\trefs/tags/' + tag + '^{}\n', tag), commit);
  assert.throws(() => parseTagRefs(commit + '\trefs/tags/old', tag), /Unexpected/);
  assert.throws(() => parseTagRefs(commit + '\trefs/tags/' + tag + '^{}', tag), /direct/);
});

test('only the exact tag and complete stable public Release are idempotent', () => {
  const check = (tagCommit, matchingReleases) => verifyTagState({ tagCommit, matchingReleases, expectedCommit: commit, version });
  assert.equal(check(null, []), null);
  assert.deepEqual(check(commit, [release()]), release());
  assert.throws(() => check(different, [release()]), /different commit/);
  assert.throws(() => check(null, [{ ...release(), draft: true }]), /absent/);
  assert.throws(() => check(commit, []), /no unique Release/);
  assert.throws(() => check(commit, [release(), release()]), /no unique Release/);
  assert.throws(() => check(commit, [{ ...release(), draft: true }]), /draft/);
  assert.throws(() => check(commit, [{ ...release(), prerelease: true }]), /prerelease/);
  const incomplete = release(); incomplete.assets.pop();
  assert.throws(() => check(commit, [incomplete]), /Missing/);
  incomplete.assets.push({ name: assetNames(version).at(-1), state: 'new' });
  assert.throws(() => check(commit, [incomplete]), /Incomplete/);
});

test('Release checksums cover actual normal and compact bytes, source and version', () => {
  const files = releaseFiles();
  assert.equal(verifyReleaseFiles(files, identity).length, 2);
  const [a,b,c] = assetNames(version);
  assert.throws(() => verifyReleaseFiles({ ...files, [a]: Buffer.from('wrong') }, identity), /checksum mismatch/);
  assert.throws(() => verifyReleaseFiles({ ...files, [c]: Buffer.from('') }, identity), /checksum mismatch/);
  assert.throws(() => verifyReleaseFiles({ ...files, [b]: undefined }, identity), /Missing release asset/);
  assert.throws(() => verifyReleaseFiles(files, { ...identity, revision: different }), /revision/);
  assert.throws(() => verifyPair(files[a], files[b], { ...identity, version: '1.4.4' }), /version/);
  assert.throws(() => verifyPair(files[a], Buffer.from('<script id="self-extract-payload" type="application/octet-stream">' + gzipSync(Buffer.from('different')).toString('base64') + '</script>'), identity), /differs/);
});
test('flat transferred site verifies both manifests, sizes, exact wrapper and .nojekyll', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-dist-review-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { html, compressed, wrapper } = bytes();
  const write = (name, content) => fs.writeFileSync(path.join(dir, name), content);
  const record = (bytes, file) => ({ path: file, bytes: bytes.length, sha256: hash(bytes) });
  write('index.html', html);
  write('index.self-extract.html', wrapper);
  write('dependency-manifest.json', JSON.stringify(manifest));
  const self = { source: record(html,'index.html'), output: record(wrapper,'index.self-extract.html'), compressedPayload: record(compressed) };
  write('self-extract-manifest.json', JSON.stringify(self));
  write('build-size-report.json', JSON.stringify({ readableHtmlBytes: html.length, selfExtractHtmlBytes: wrapper.length }));
  write('.nojekyll', '');
  assert.deepEqual(verifyDistribution(dir, identity, { flat: true }), [html, wrapper]);
  write('unexpected.txt','extra');
  assert.throws(() => verifyDistribution(dir, identity, { flat: true }), /flat site/);
  fs.unlinkSync(path.join(dir,'unexpected.txt'));
  write('.nojekyll','bad');
  assert.throws(() => verifyDistribution(dir, identity, { flat: true }));
  write('.nojekyll','');
  self.source.sha256 = different;
  write('self-extract-manifest.json', JSON.stringify(self));
  assert.throws(() => verifyDistribution(dir, identity, { flat: true }));
});
test('Pages must serve both exact files, with bounded propagation retry and no retry on denied access', async () => {
  const { html, wrapper } = bytes();
  const expected = [html, wrapper], url = 'https://example.test/planner/';
  let calls = 0, waits = 0;
  const correct = name => new Response(name.endsWith('index.html') ? html : wrapper);
  await verifyPagesBytes(url, expected, async name => {
    calls++;
    return calls <= 2 ? new Response('not yet', { status: 404 }) : correct(name.pathname);
  }, async () => { waits++; });
  assert.equal(calls, 4); assert.equal(waits, 1);
  await assert.rejects(verifyPagesBytes(url, expected, async () => new Response('denied', { status: 403 }), async () => assert.fail('must not retry forbidden access')), /parity could not be confirmed/);
  await assert.rejects(verifyPagesBytes(url, expected, async () => new Response('wrong'), async () => {}), /parity could not be confirmed/);
});
test('push and manual publication use one immutable build; PR rehearsal verifies transfer without deploying', () => {
  const read = name => fs.readFileSync(new URL('../.github/workflows/' + name + '.yml', import.meta.url), 'utf8');
  const y = read('deploy-pages'), manual = read('release'), pr = read('build-standalone');
  assert.match(y, /push:\s*\n\s*branches:\s*\n\s*- main/);
  assert.match(y, /workflow_call:/);
  assert.match(y, /cancel-in-progress: false/);
  assert.match(y, /queue: max/);
  const [build,tail] = y.split(/^  deploy:$/m);
  const [deploy, publish] = tail.split(/^  release:$/m);
  assert.match(build, /node scripts\/release-intent\.mjs/);
  assert.match(build, /node scripts\/check-publication\.mjs preflight/);
  assert.match(build, /name: standalone-html-\$\{\{ github\.sha \}\}-\$\{\{ github\.run_attempt \}\}/);
  for (const name of distributionNames) assert.ok(build.includes('dist/' + name));
  assert.match(build, /include-hidden-files: true/);
  assert.match(deploy, /actions\/download-artifact@v7/);
  assert.match(publish, /actions\/download-artifact@v7/);
  for (const job of [deploy, publish]) {
    assert.match(job, /name: standalone-html-\$\{\{ github\.sha \}\}-\$\{\{ needs\.build\.outputs\.build-attempt \}\}/);
    assert.match(job, /node scripts\/check-publication\.mjs verify-artifact verified/);
    assert.doesNotMatch(job, /check-repository\.ps1|build-standalone\.ps1/);
  }
  assert.match(deploy, /node scripts\/check-publication\.mjs guard-deploy verified/);
  assert.match(deploy, /steps\.guard\.outputs\.complete != 'true'/);
  assert.match(deploy, /artifact_name: \$\{\{ env\.PAGES_ARTIFACT \}\}/);
  assert.match(publish, /needs: \[build, deploy\]/);
  assert.match(publish, /needs\.deploy\.result == 'success'/);
  assert.match(publish, /node scripts\/check-publication\.mjs publish dist\/release/);
  assert.match(manual, /uses: \.\/\.github\/workflows\/deploy-pages\.yml/);
  assert.doesNotMatch(manual, /\bpush:/);
  assert.match(pr, /verify-transfer:/);
  assert.match(pr, /node scripts\/check-publication\.mjs verify-artifact verified/);
  assert.match(pr, /actions\/upload-pages-artifact@v5/);
  assert.doesNotMatch(pr, /actions\/deploy-pages|release create/);
});
