import { Readable } from 'node:stream';
import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runnerImport } from 'vite';
import { localTracks, musicTracks } from '../src/lib/playlist.ts';

const routes = {};
test('XP boot warms desktop images once and defers project thumbnails until login', async t => {
  const { module: images } = await runnerImport('./src/lib/desktopImages.ts');
  const requests = [];
  const originalImage = globalThis.Image;
  t.after(() => { globalThis.Image = originalImage; });
  globalThis.Image = class {
    async decode() { requests.push(this.src); }
  };
  images.warmDesktopImages('bliss', ['calculator']);
  assert.ok(requests.includes('/xp/wallpapers/bliss.jpg'));
  assert.ok(requests.includes('/xp/icons/calc-xp.svg'));
  assert.ok(requests.includes('/xp/icons/about.svg'));
  assert.ok(requests.every(path => !path.startsWith('/projects/')));
  images.warmDesktopImages('bliss', ['calculator']);
  images.warmMenuImages();
  assert.ok(requests.some(path => path.endsWith('/hero.webp')));
  assert.equal(new Set(requests).size, requests.length);
  for (const path of requests) assert.ok(existsSync('public' + path), path);
});

for (const name of ['browse', 'chat', 'contact', 'search', 'yt-search']) {
  routes[name] = (await runnerImport('./api/' + name + '.ts')).module.default;
}

async function call(path, { method = 'GET', body, raw, env = {} } = {}) {
  const req = Object.assign(Readable.from(raw ? [Buffer.from(raw)] : []), {
    method, url: '/api/' + path, body, headers: { 'content-type': 'application/json' },
  });
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    end(value) { this.data = JSON.parse(value); },
  };
  await routes[path.split('?')[0]](req, res, env);
  assert.match(res.headers['Content-Type'], /application\/json/);
  return res;
}

test('music switches to HTTPS storage without moving covers or changing local playback', () => {
  const remote = musicTracks('https://media.example.org/music/');
  assert.deepEqual(musicTracks(''), localTracks);
  for (const [i, track] of localTracks.entries()) {
    assert.equal(remote[i].audioUrl, track.audioUrl.replace('/xp/', 'https://media.example.org/'));
    assert.equal(remote[i].coverUrl, track.coverUrl);
    assert.ok(existsSync('public' + track.audioUrl));
    assert.ok(existsSync('public' + track.coverUrl));
  }
  assert.throws(() => musicTracks('http://media.example.org'));
  assert.throws(() => musicTracks('https://secret@media.example.org'));
});

test('rejects invalid methods, malformed bodies and missing configuration', async () => {
  assert.equal((await call('chat')).statusCode, 405);
  assert.equal((await call('chat', { method: 'POST', raw: '{' })).statusCode, 400);
  assert.equal((await call('chat', { method: 'POST', raw: 'x'.repeat(64001) })).statusCode, 413);
  const message = { role: 'user', content: 'Hello' };
  const options = { method: 'POST', body: { messages: [message] } };
  assert.equal((await call('chat', options)).statusCode, 503);
  message.role = 'system';
  assert.equal((await call('chat', options)).statusCode, 400);
  assert.equal((await call('contact', { method: 'POST', body: {} })).statusCode, 400);
});

test('Bell uses the server prompt and model with a parsed Vercel body', async t => {
  const outgoing = t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: ['ok'] }));
  const res = await call('chat', { method: 'POST', env: { GROQ_MODEL: 'configured', GROQ_API_KEY: 'mock' },
    body: { model: 'ignored', messages: [{ role: 'user', content: 'Hello' }] } });
  assert.deepEqual(res.data.choices, ['ok']);
  const sent = JSON.parse(outgoing.mock.calls[0].arguments[1].body);
  assert.equal(sent.model, 'configured');
  assert.equal(sent.messages[0].role, 'system');
  assert.equal(sent.messages[1].content, 'Hello');
});

test('Bell spells Kaushal correctly in generated replies and preserves possessives', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { role: 'assistant', content: "I'm Bell, Kaushan's cat. Kaushan Kumar built this. See Kaushan’s projects." } }],
  }));
  const res = await call('chat', { method: 'POST', env: { GROQ_API_KEY: 'mock' },
    body: { messages: [{ role: 'user', content: 'Who are you?' }] } });
  assert.equal(res.data.choices[0].message.content, "I'm Bell, Kaushal's cat. Kaushal Kumar built this. See Kaushal’s projects.");
});

test('contact accepts streamed Vite JSON, escapes HTML and fixes the recipient', async t => {
  const outgoing = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test' }));
  const raw = JSON.stringify({ name: '<me>', email: 'from@example.org', message: 'Hi', to: 'other@example.org' });
  const res = await call('contact', { method: 'POST', raw,
    env: { CONTACT_TO_EMAIL: 'test@example.org', RESEND_API_KEY: 'mock' } });
  assert.equal(res.data.ok, true);
  const sent = JSON.parse(outgoing.mock.calls[0].arguments[1].body);
  assert.match(sent.html, /&lt;me&gt;/);
  assert.deepEqual(sent.to, ['test@example.org']);
});

test('IE6 rejects non-public destinations before requesting a page', async () => {
  assert.equal((await call('browse')).statusCode, 400);
  for (const url of ['http://127.0.0.1', 'http://[::1]', 'file:///test', 'https://localhost']) {
    assert.equal((await call('browse?url=' + encodeURIComponent(url))).statusCode, 403);
  }
});

test('IE6 handles partial provider failure and video results', async t => {
  const item = { videoRenderer: { videoId: 'abcdefghijk', title: { simpleText: 'Sample' } } };
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.includes('wikipedia')) return new Response('', { status: 503 });
    if (url.includes('algolia')) return Response.json({ hits: [{ title: 'Sample', objectID: '1' }] });
    return new Response('var ytInitialData = ' + JSON.stringify(item) + ';</script>');
  });
  const web = await call('search?q=demo');
  assert.deepEqual(web.data.wiki, []);
  assert.equal(web.data.hn[0].title, 'Sample');
  assert.equal((await call('yt-search?q=demo')).data.videos[0].title, 'Sample');
});
