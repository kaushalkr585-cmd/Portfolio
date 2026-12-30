import { musicTracks } from './playlist';
export type { MusicTrack } from './playlist';

export const MUSIC_TRACKS = musicTracks(import.meta.env.VITE_MUSIC_BASE_URL);

type MusicState = {
  trackIndex: number;
  playing: boolean;
  elapsed: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: boolean;
  loading: boolean;
  error: string;
};

type Listener = (s: MusicState) => void;

export const FFT_SIZE = 1024;

class SharedMusicEngine {
  private context?: AudioContext;
  private analyser?: AnalyserNode;
  private gain?: GainNode;
  private audio?: HTMLAudioElement;
  private mediaSource?: MediaElementAudioSourceNode;
  private loadedUrl = '';
  private generation = 0;
  private listeners = new Set<Listener>();
  private systemLevel = 1;
  private remaining?: number[];

  state: MusicState = {
    trackIndex: 0,
    playing: false,
    elapsed: 0,
    duration: MUSIC_TRACKS[0].durationSec,
    volume: 80,
    muted: false,
    shuffle: false,
    repeat: false,
    error: '',
    loading: false,
  };

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snapshot = { ...this.state };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureAudio(): { ctx: AudioContext; audio: HTMLAudioElement } {
    if (!this.audio) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.crossOrigin = 'anonymous';
      audio.volume = 1;

      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          this.state.duration = audio.duration;
          this.emit();
        }
      });
      audio.addEventListener('timeupdate', () => {
        this.state.elapsed = audio.currentTime;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          this.state.duration = audio.duration;
        }
        this.emit();
      });
      audio.addEventListener('waiting', () => {
        if (this.state.playing) {
          this.state.loading = true;
          this.emit();
        }
      });
      audio.addEventListener('playing', () => {
        this.state.loading = false;
        this.state.playing = true;
        this.state.error = '';
        this.emit();
      });
      audio.addEventListener('pause', () => {
        this.state.loading = false;
        this.state.playing = false;
        this.emit();
      });
      audio.addEventListener('ended', () => {
        this.advance(true);
      });
      audio.addEventListener('error', () => {
        this.state.loading = false;
        this.state.playing = false;
        this.state.error = 'Unable to play this track. Press Play to retry.';
        this.emit();
      });
      this.audio = audio;
    }

    if (!this.context) {
      const ctx = new AudioContext();
      this.context = ctx;
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = FFT_SIZE;
      this.analyser.smoothingTimeConstant = 0.74;
      this.analyser.maxDecibels = -12;
      this.gain = ctx.createGain();
      this.analyser.connect(this.gain).connect(ctx.destination);
      if (!this.mediaSource) {
        this.mediaSource = ctx.createMediaElementSource(this.audio);
        this.mediaSource.connect(this.analyser);
      }
      this.applyGain();
    }

    return { ctx: this.context, audio: this.audio };
  }

  private loadCurrentSrc(audio: HTMLAudioElement) {
    const track = MUSIC_TRACKS[this.state.trackIndex];
    if (this.loadedUrl !== track.audioUrl) {
      this.loadedUrl = track.audioUrl;
      audio.src = track.audioUrl;
      audio.currentTime = this.state.elapsed || 0;
    }
  }

  getFrequencyData(target: Uint8Array<ArrayBuffer>) {
    this.analyser?.getByteFrequencyData(target);
  }

  getWaveformData(target: Uint8Array<ArrayBuffer>) {
    this.analyser?.getByteTimeDomainData(target);
  }

  private applyGain() {
    if (!this.gain || !this.context) return;
    const level = this.state.muted ? 0 : (this.systemLevel * this.state.volume) / 100;
    const now = this.context.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    if (this.state.playing) this.gain.gain.setTargetAtTime(level, now, 0.015);
    else this.gain.gain.setValueAtTime(level, now);
  }

  setSystemVolume(volume: number, muted: boolean) {
    this.systemLevel = muted ? 0 : volume / 100;
    this.applyGain();
  }

  setVolume(volume: number, muted: boolean) {
    this.state.volume = Math.max(0, Math.min(100, volume));
    this.state.muted = muted;
    this.applyGain();
    this.emit();
  }

  toggleShuffle() {
    this.state.shuffle = !this.state.shuffle;
    this.remaining = undefined;
    this.emit();
  }

  toggleRepeat() {
    this.state.repeat = !this.state.repeat;
    this.emit();
  }

  selectTrack(index: number, autoPlay = true) {
    this.remaining = undefined;
    this.changeTrack(index, autoPlay);
  }

  private changeTrack(index: number, autoPlay = true) {
    this.generation++;
    const count = MUSIC_TRACKS.length;
    const next = ((index % count) + count) % count;
    const changed = next !== this.state.trackIndex;
    this.state.trackIndex = next;
    this.state.elapsed = 0;
    this.state.error = '';
    this.state.duration = MUSIC_TRACKS[next].durationSec;
    if (this.audio) {
      if (changed) {
        this.audio.pause();
        this.loadedUrl = '';
      } else {
        this.audio.currentTime = 0;
      }
    }
    if (autoPlay) void this.play();
    else this.emit();
  }

  async play() {
    const gen = ++this.generation;
    this.state.error = '';
    this.state.loading = true;
    this.emit();
    try {
      const { ctx, audio } = this.ensureAudio();
      if (ctx.state !== 'running') await ctx.resume();
      if (gen !== this.generation) return;
      this.loadCurrentSrc(audio);
      if (this.state.elapsed >= this.state.duration) {
        this.state.elapsed = 0;
        audio.currentTime = 0;
      }
      this.applyGain();
      await audio.play();
      if (gen !== this.generation) return;
      this.state.loading = false;
      this.state.playing = true;
    } catch {
      if (gen !== this.generation) return;
      this.state.loading = false;
      this.state.playing = false;
      this.state.error = 'Unable to play this track. Press Play to retry.';
    }
    this.emit();
  }

  pause() {
    this.generation++;
    if (this.audio) {
      this.audio.pause();
      this.state.elapsed = this.audio.currentTime;
    }
    this.state.loading = false;
    this.state.playing = false;
    this.emit();
  }

  stop() {
    this.generation++;
    if (this.audio) {
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch {
        // ignore if metadata not loaded
      }
    }
    this.state.loading = false;
    this.state.playing = false;
    this.state.elapsed = 0;
    this.state.error = '';
    this.remaining = undefined;
    this.emit();
  }

  togglePlay() {
    if (this.state.playing || this.state.loading) this.pause();
    else void this.play();
  }

  private advance(automatic: boolean) {
    const { trackIndex, shuffle, repeat } = this.state;
    if (shuffle) {
      if (!this.remaining?.length) {
        if (this.remaining && automatic && !repeat) return this.stop();
        this.remaining = MUSIC_TRACKS.map((_, i) => i).filter((i) => i !== trackIndex);
      }
      const [index] = this.remaining.splice(Math.floor(Math.random() * this.remaining.length), 1);
      this.changeTrack(index);
    } else if (automatic && !repeat && trackIndex === MUSIC_TRACKS.length - 1) {
      this.stop();
    } else {
      this.changeTrack(trackIndex + 1);
    }
  }

  next() {
    this.advance(false);
  }

  prev() {
    if (this.state.elapsed > 3) this.seek(0);
    else this.selectTrack(this.state.trackIndex - 1);
  }

  seek(sec: number) {
    const target = Math.max(0, Math.min(this.state.duration, sec));
    this.state.elapsed = target;
    if (this.audio && this.loadedUrl) {
      try {
        this.audio.currentTime = target;
      } catch {
        // ignore if not seekable yet
      }
    }
    this.emit();
  }
}

export const musicEngine = new SharedMusicEngine();
