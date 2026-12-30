import assert from 'node:assert/strict';
import test from 'node:test';
import { runnerImport } from 'vite';

test('Windows sounds preload once, overlap on repeated clicks and retry after a failed request', async t => {
  const { module: { xpSound } } = await runnerImport('./src/lib/sound.ts');
  const requests = [];
  const played = [];
  let decoded = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    requests.push(url);
    if (url.endsWith('/ding.wav') && requests.filter(path => path === url).length === 1) {
      return Response.error();
    }
    return new Response(new Uint8Array([1]));
  });
  class Decoder {
    async decodeAudioData() { return { id: ++decoded }; }
  }
  class Output {
    state = 'running';
    createGain() { return { gain: {}, connect() {} }; }
    createBufferSource() {
      return {
        connect(node) { this.level = node.gain; return node; },
        start() { played.push(this); },
      };
    }
  }
  for (const [name, value] of Object.entries({ OfflineAudioContext: Decoder, AudioContext: Output })) {
    const original = globalThis[name];
    globalThis[name] = value;
    t.after(() => { globalThis[name] = original; });
  }

  xpSound.prepare('login');
  xpSound.prepare('login');
  assert.deepEqual(requests, ['/xp/sounds/startup.wav', '/xp/sounds/start.wav', '/xp/sounds/menu.wav']);
  xpSound.setVolume(50, false);
  await Promise.all([xpSound.play('start', 0.4), xpSound.play('start')]);
  assert.equal(played.length, 2);
  assert.notEqual(played[0], played[1]);
  assert.equal(played[0].buffer, played[1].buffer);
  assert.deepEqual(played.map(source => source.level.value), [0.2, 0.5]);
  assert.equal(await xpSound.play('startup'), true);
  assert.equal(decoded, 3);
  assert.equal(requests.length, 3);
  assert.equal(await xpSound.play('ding'), false);
  assert.equal(await xpSound.play('ding'), true);
  xpSound.setVolume(50, true);
  xpSound.prepare('desktop');
  assert.equal(await xpSound.play('start'), false);
  assert.equal(played.length, 4);
  assert.equal(requests.length, 5);
});
