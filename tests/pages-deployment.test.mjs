import { test } from 'node:test';
import assert from 'node:assert/strict';
import pages from '../scripts/check-pages.cjs';
const { pagesReady } = pages;
const api = 'https://api.github.test';
function fixture(...answers) {
  const calls = [], waits = [];
  return { calls, waits, result: pagesReady({
    api, repository: 'owner/repo', token: 'test', wait: async ms => { waits.push(ms); },
    request: async (url, { headers }) => {
      assert.equal(headers.Authorization, 'Bearer test');
      calls.push(url.slice((api + '/repos/owner/repo').length));
      const answer = answers.shift();
      assert.ok(answer, 'unexpected API request');
      if (answer instanceof Error) throw answer;
      const [status, body = status === 200 ? { html_url: 'https://owner.github.io/repo/' } : {}, extraHeaders] = answer;
      return new Response(JSON.stringify(body), { status, headers: extraHeaders });
    }
  }) };
}

test('enabled Pages does not require a second API call', async () => {
  const f = fixture([200]); assert.equal(await f.result, true); assert.deepEqual(f.calls, ['/pages']);
});
test('only a confirmed missing Pages site is skipped', async () => {
  const f = fixture([404], [200, { has_pages: false }]);
  assert.equal(await f.result, false); assert.deepEqual(f.calls, ['/pages', '']);
  await assert.rejects(fixture([200, {}]).result, /malformed/);
  for (const repo of [[404], [200, {}], [200, { has_pages: true }]]) {
    await assert.rejects(fixture([404], repo).result, /did not confirm/);
  }
});
test('auth errors fail directly; metadata failures cannot masquerade as disabled Pages', async () => {
  for (const status of [401, 403]) {
    const f = fixture([status]);
    await assert.rejects(f.result, new RegExp('HTTP ' + status)); assert.deepEqual(f.waits, []);
    await assert.rejects(fixture([404], [status]).result, new RegExp('HTTP ' + status));
  }
});
test('network and temporary HTTP errors retry within a bounded budget', async () => {
  for (const first of [new Error('timeout'), [408], [429], [503], [403, {}, { 'retry-after': '2' }]]) {
    const f = fixture(first, [200]);
    assert.equal(await f.result, true); assert.equal(f.waits.length, 1);
  }
  const f = fixture([502], [503], [504]);
  await assert.rejects(f.result, /HTTP 504/); assert.equal(f.calls.length, 3); assert.equal(f.waits.length, 2);
  await assert.rejects(fixture([429, {}, { 'retry-after': '60' }]).result, /Retry the job later/);
  await assert.rejects(fixture(new Error(), new Error(), new Error()).result, /3 attempts/);
});
