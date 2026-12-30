import assert from 'node:assert/strict';
import test from 'node:test';
import { runnerImport } from 'vite';

test('iPod prepares one song and keeps playback independent of Media Player', async t => {
  const elements = [];
  class MockAudio extends EventTarget {
    currentTime = 0;
    paused = true;
    constructor() {
      super();
      elements.push(this);
    }
    removeAttribute() { this.src = ''; }
    load() {}
    async play() { this.paused = false; this.dispatchEvent(new Event('playing')); }
    pause() { this.paused = true; this.dispatchEvent(new Event('pause')); }
  }
  class MockContext {
    state = 'running';
    createAnalyser() { return { connect: node => node }; }
    createGain() {
      return { connect() {}, gain: { cancelScheduledValues() {}, setTargetAtTime() {}, setValueAtTime() {} } };
    }
    createMediaElementSource() { return { connect() {}, disconnect() {} }; }
  }
  for (const [name, value] of Object.entries({ Audio: MockAudio, AudioContext: MockContext, Image: class {} })) {
    const original = globalThis[name];
    globalThis[name] = value;
    t.after(() => { globalThis[name] = original; });
  }
  const { module: { ipodEngine: ipod, mediaPlayerEngine: player } } = await runnerImport('./src/lib/music.ts');
  ipod.prepare(1);
  ipod.prepare(1);
  assert.equal(elements.length, 1);
  assert.equal(elements[0].preload, 'metadata');
  ipod.prepare(2);
  assert.equal(elements[0].src, '');
  ipod.selectTrack(2);
  assert.equal(elements.length, 2);
  assert.equal(elements[1].paused, false);
  assert.equal(player.state.trackIndex, 0);
  assert.equal(player.state.playing, false);
  assert.equal(player.state.loading, false);
  ipod.toggleShuffle();
  ipod.toggleRepeat();
  ipod.setVolume(20, false);
  ipod.seek(42);
  await player.play();
  assert.equal(player.state.shuffle, false);
  assert.equal(player.state.repeat, false);
  assert.equal(player.state.volume, 80);
  assert.equal(player.state.elapsed, 0);
  assert.equal(ipod.state.elapsed, 42);
  player.pause();
  assert.equal(ipod.state.playing, true);
  await player.play();
  ipod.close();
  assert.equal(ipod.state.playing, false);
  assert.equal(elements[1].src, '');
  assert.equal(player.state.playing, true);
  assert.equal(elements[2].paused, false);
  player.close();
});
