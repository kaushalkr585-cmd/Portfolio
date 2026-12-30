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

class XpSoundEngine {
  private volume = 0.7;
  private muted = false;
  private unlocked = false;
  private cache = new Map<XpSoundKey, HTMLAudioElement>();

  setVolume(pct: number, muted: boolean) {
    this.volume = Math.max(0, Math.min(1, pct / 100));
    this.muted = muted;
  }

  unlock() {
    this.unlocked = true;
  }

  isUnlocked() {
    return this.unlocked;
  }

  private getAudio(key: XpSoundKey): HTMLAudioElement {
    let el = this.cache.get(key);
    if (!el) {
      el = new Audio(`/xp/sounds/${key}.wav`);
      el.preload = 'auto';
      this.cache.set(key, el);
    }
    return el;
  }

  play(key: XpSoundKey, gain = 1): Promise<boolean> {
    if (this.muted || this.volume <= 0) return Promise.resolve(false);
    try {
      const base = this.getAudio(key);
      const clone = base.cloneNode(true) as HTMLAudioElement;
      clone.volume = Math.max(0, Math.min(1, this.volume * gain));
      const p = clone.play();
      if (p) {
        return p
          .then(() => {
            this.unlocked = true;
            return true;
          })
          .catch(() => false);
      }
      return Promise.resolve(true);
    } catch {
      return Promise.resolve(false);
    }
  }
}

export const xpSound = new XpSoundEngine();
