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
    currentTime = 1;
    createGain() { return { gain: { setTargetAtTime(v) { this.value = v; } }, connect() {} }; }
    createBufferSource() {
      return {
        playbackRate: {},
        stop() { this.stopped = true; },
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

  // Bell has a single reaction channel independent of Windows sound effects.
  xpSound.prepare('bell');
  assert.equal(requests.length, 5);
  xpSound.setVolume(50, false);
  xpSound.prepare('bell');
  xpSound.prepare('bell');
  assert.equal(requests.length, 10);
  const first = xpSound.play('bell-meow');
  const latest = xpSound.play('bell-purr', 0.5, 0.82);
  assert.equal(await first, false);
  assert.equal(await latest, true);
  const purr = played.at(-1);
  assert.equal(purr.playbackRate.value, 0.82);
  assert.equal(purr.level.value, 0.25);
  xpSound.setVolume(20, false);
  assert.equal(purr.level.value, 0.1);
  await xpSound.play('start');
  assert.equal(purr.stopped, undefined);
  await xpSound.play('bell-chirp');
  assert.equal(purr.stopped, true);
  purr.onended();
  const chirp = played.at(-1);
  xpSound.setVolume(20, true);
  assert.equal(chirp.stopped, true);
  assert.equal(await xpSound.play('bell-mew'), false);
  assert.equal(requests.length, 10);
});
