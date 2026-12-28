// Run with node --test tests/session-recovery.test.mjs (Node 22.18+).
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  get, post, postFormData, downloadFile, setAccessToken, getAccessToken,
  onSessionExpired, resumeAccessToken,
} from '../src/lib/api/client.ts';

const originalFetch = globalThis.fetch;
const token = (id, masjid = 'a') =>
  'header.' + Buffer.from(JSON.stringify({ sub: 'admin', masjid_id: masjid, id })).toString('base64url') + '.sig';
const ok = () => Response.json({ data: 'loaded' });
const error = (status = 401, code = 'AUTHENTICATION_REQUIRED') =>
  Response.json({ error: { code } }, { status });
const fresh = (masjid) => Response.json({ data: { accessToken: token(2, masjid) } });
const path = '/admin/channels';

afterEach(() => {
  globalThis.fetch = originalFetch;
  onSessionExpired(null);
  setAccessToken(null);
});

for (const failure of [() => error(), () => error(400, 'MASJID_REQUIRED')]) {
  test('simultaneous Pages and prayer requests recover with one refresh on ' + failure().status, async () => {
    setAccessToken(token(1));
    let count = 0;
    globalThis.fetch = async (url, options) => {
      if (url.endsWith('/refresh')) {
        count++;
        return fresh();
      }
      return options.headers.Authorization === 'Bearer ' + token(2) ? ok() : failure();
    };
    const results = await Promise.all([get(path), get('/admin/prayer-times')]);
    assert.deepEqual(results.map(r => r.data), ['loaded', 'loaded']);
    assert.equal(count, 1);
  });
}

test('Try again recovers after a temporary refresh failure', async () => {
  setAccessToken(token(1));
  let offline = true;
  globalThis.fetch = async (url) => {
    if (url.endsWith('/refresh')) return offline ? error(503) : fresh();
    return getAccessToken() === token(2) ? ok() : error();
  };
  await assert.rejects(get(path), { code: 'SESSION_UNAVAILABLE' });
  assert.equal(getAccessToken(), token(1));
  offline = false;
  assert.equal((await get(path)).data, 'loaded');
});

test('one prompt restores reads, without resubmitting uploads or downloads', async () => {
  setAccessToken(token(1));
  let prompts = 0;
  onSessionExpired(() => { prompts++; });
  globalThis.fetch = async () => getAccessToken() === token(2) ? ok() : error();
  const read = get(path);
  await Promise.all([
    assert.rejects(postFormData(path, new FormData()), { code: 'SESSION_EXPIRED' }),
    assert.rejects(downloadFile(path, 'test'), { code: 'SESSION_EXPIRED' }),
  ]);
  assert.equal(prompts, 1);
  resumeAccessToken(token(2));
  assert.equal((await read).data, 'loaded');
});

test('no retry for forbidden requests, unrelated errors or authentication failures', async () => {
  setAccessToken(token(1));
  let calls = 0;
  globalThis.fetch = async () => [error(403), error(400, 'VALIDATION'), error()][calls++];
  await assert.rejects(get(path), { status: 403 });
  await assert.rejects(get(path), { code: 'VALIDATION' });
  await assert.rejects(post('/admin/auth/login'), { status: 401 });
  assert.equal(calls, 3);
});

test('a replay cannot trigger another refresh', async () => {
  setAccessToken(token(1));
  let calls = 0;
  globalThis.fetch = async url => { calls++; return url.endsWith('/refresh') ? fresh() : error(); };
  await assert.rejects(get(path), { status: 401 });
  assert.equal(calls, 3);
});

test('a different masjid in the refresh cookie cannot receive the original save', async () => {
  setAccessToken(token(1));
  let saves = 0;
  globalThis.fetch = async url => {
    if (url.endsWith('/refresh')) return fresh('b');
    saves++;
    return error();
  };
  await assert.rejects(post(path), { status: 401 });
  assert.equal(saves, 1);
  assert.equal(getAccessToken(), null);
});

test('a delayed save failure after interactive sign-in is not replayed', async () => {
  setAccessToken(token(1));
  const delayed = Promise.withResolvers();
  let saves = 0;
  globalThis.fetch = async () => { saves++; return delayed.promise; };
  const saving = post(path);
  resumeAccessToken(token(2));
  delayed.resolve(error());
  await assert.rejects(saving, { code: 'SESSION_CHANGED' });
  assert.equal(saves, 1);
});

test('logging out cancels waiting reads even if a different user signs in', async () => {
  setAccessToken(token(1));
  const prompt = Promise.withResolvers();
  onSessionExpired(() => prompt.resolve());
  globalThis.fetch = async () => error();
  const read = get(path);
  await prompt.promise;
  setAccessToken(null);
  setAccessToken(token(3, 'b'));
  await assert.rejects(read, { status: 401 });
  assert.equal(getAccessToken(), token(3, 'b'));
});
