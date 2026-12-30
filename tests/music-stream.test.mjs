import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { runnerImport } from 'vite';

const script = readFileSync('public/music-sw.js', 'utf8');
const origin = 'https://example.test';
const url = origin + '/xp/music/example.mp3?intro=0123456789abcdef';
const data = '0123456789';

function worker(fetch, cached = true) {
  const events = {};
  runInNewContext(script, {
    self: { location: { origin }, addEventListener: (type, fn) => { events[type] = fn; } },
    caches: { match: async () => cached ? new Response(data.slice(0, 4), {
      headers: { 'X-Track-Length': String(data.length) },
    }) : undefined },
    URL, Headers, Request, Response, ReadableStream, AbortController, fetch,
  });
  return (range, destination = 'audio', src = url) => {
    const request = new Request(src, { headers: range ? { Range: range } : {} });
    Object.defineProperty(request, 'destination', { value: destination });
    let result;
    events.fetch({ request, respondWith(response) { result = response; } });
    return result;
  };
}

test('the cached opening is readable before the network answers and the join is byte-exact', async () => {
  let respond;
  const pending = new Promise(resolve => { respond = resolve; });
  const requests = [];
  const play = worker(request => { requests.push(request.headers.get('Range')); return pending; });
  const response = await play('bytes=0-');
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('Content-Range'), 'bytes 0-9/10');
  const reader = response.body.getReader();
  const first = await reader.read();
  assert.equal(Buffer.from(first.value).toString(), '0123');
  respond(new Response('456789', { status: 206, headers: { 'Content-Range': 'bytes 4-9/10' } }));
  assert.equal(Buffer.from((await reader.read()).value).toString(), '456789');
  assert.equal((await reader.read()).done, true);
  assert.deepEqual(requests, ['bytes=4-9']);
});

test('small probes stay local and servers ignoring range do not duplicate audio', async () => {
  let network = 0;
  const play = worker(async () => { network++; return new Response(data); });
  assert.equal(await (await play('bytes=0-1')).text(), '01');
  assert.equal(network, 0);
  assert.equal(await (await play('bytes=2-6')).text(), '23456');
  const full = await play();
  assert.equal(full.status, 200);
  assert.equal(await full.text(), data);
  assert.equal(network, 2);
});

test('uncached playback, seeking, non-audio and external requests keep native behavior', async () => {
  const play = worker(async req => new Response(req.headers.get('Range')), false);
  assert.equal(await (await play('bytes=0-')).text(), 'bytes=0-');
  assert.equal(play('bytes=400000-'), undefined);
  assert.equal(play('bytes=0-1,3-4'), undefined);
  assert.equal(play('bytes=0-', 'video'), undefined);
  assert.equal(play('bytes=0-', 'audio', url.replace('example.test', 'elsewhere.test')), undefined);
  assert.equal(play('bytes=0-', 'audio', url.split('?')[0]), undefined);
});

test('deployment copies drop only valid leading artwork tags and preserve every audio frame', async () => {
  const { module: { audioFrames } } = await runnerImport('./tools/music-build.ts');
  const tag = Buffer.from([73, 68, 51, 4, 0, 0, 0, 0, 1, 0]);
  const frames = Buffer.from([255, 251, 0, 1, 2, 3]);
  const original = Buffer.concat([tag, Buffer.alloc(128), frames]);
  assert.deepEqual(audioFrames(original), frames);
  assert.equal(audioFrames(frames), frames);
  assert.equal(audioFrames(tag), tag);
  assert.equal(original.length, 144);
});
