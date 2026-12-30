import { playbackContext } from './audioContext';

export type XpSoundKey =
  | 'startup'
  | 'shutdown'
  | 'logon'
  | 'logoff'
  | 'error'
  | 'critical'
  | 'exclamation'
  | 'ding'
  | 'default'
  | 'balloon'
  | 'menu'
  | 'minimize'
  | 'restore'
  | 'notify'
  | 'recycle'
  | 'start'
  | 'infobar'
  | 'popup'
  | 'print'
  | 'hw-insert'
  | 'hw-remove'
  | 'tada'
  | 'chimes'
  | 'chord'
  | 'ringin';

const loginSounds: XpSoundKey[] = ['startup', 'start', 'menu'];
const desktopSounds: XpSoundKey[] = [
  'start', 'menu', 'minimize', 'restore', 'notify', 'default', 'ding', 'balloon',
  'error', 'critical', 'exclamation', 'recycle', 'print', 'tada', 'shutdown', 'logoff',
];

class XpSoundEngine {
  private volume = 0.7;
  private muted = false;
  private decoder?: OfflineAudioContext;
  private buffers = new Map<XpSoundKey, Promise<AudioBuffer | null>>();

  setVolume(pct: number, muted: boolean) {
    this.volume = Math.max(0, Math.min(1, pct / 100));
    this.muted = muted;
  }

  unlock() {
    try {
      const ctx = playbackContext();
      if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    } catch {
      // Older browsers can still play WAV files through the audio element below.
    }
  }

  private load(key: XpSoundKey) {
    const existing = this.buffers.get(key);
    if (existing) return existing;
    // Decode before the login gesture without opening the device's audio output.
    const pending = fetch(`/xp/sounds/${key}.wav`)
      .then(async response => {
        if (!response.ok) throw new Error('Sound unavailable');
        const decoder = this.decoder ??= new OfflineAudioContext(2, 1, 44100);
        return decoder.decodeAudioData(await response.arrayBuffer());
      })
      .catch(() => {
        this.buffers.delete(key);
        return null;
      });
    this.buffers.set(key, pending);
    return pending;
  }

  prepare(phase: 'login' | 'desktop') {
    if (this.muted || !this.volume || typeof OfflineAudioContext === 'undefined') return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const sounds = phase === 'login' ? loginSounds : desktopSounds;
    for (const key of saveData ? sounds.slice(0, 3) : sounds) void this.load(key);
  }

  async play(key: XpSoundKey, gain = 1): Promise<boolean> {
    if (this.muted || !this.volume) return false;
    try {
      if (typeof OfflineAudioContext === 'undefined' || typeof AudioContext === 'undefined') {
        const audio = new Audio(`/xp/sounds/${key}.wav`);
        audio.volume = Math.max(0, Math.min(1, this.volume * gain));
        await audio.play();
        return true;
      }
      const ctx = playbackContext();
      // Don't queue automatic notifications until the first tap on a restored session.
      if (ctx.state !== 'running' && navigator.userActivation?.hasBeenActive === false) return false;
      const ready = ctx.state === 'running' ? undefined : ctx.resume();
      const [buffer] = await Promise.all([this.load(key), ready]);
      if (!buffer || this.muted || !this.volume) return false;
      const source = ctx.createBufferSource();
      const level = ctx.createGain();
      level.gain.value = Math.max(0, Math.min(1, this.volume * gain));
      source.buffer = buffer;
      source.connect(level).connect(ctx.destination);
      source.start();
      return true;
    } catch {
      return false;
    }
  }
}

export const xpSound = new XpSoundEngine();
