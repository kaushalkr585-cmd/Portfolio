import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { playlists, type VideoPlaylist } from '../data/videos';

interface Player {
  playVideo(): void;
  pauseVideo(): void;
  loadVideoById(id: string): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getDuration(): number;
  getCurrentTime(): number;
  getPlayerState(): number;
  setVolume(volume: number): void;
  getVolume(): number;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  destroy(): void;
}

interface YouTubeWindow extends Window {
  YT?: { Player: new (frame: HTMLIFrameElement, options: { events: {
    onReady(): void;
    onStateChange(event: { data: number }): void;
    onAutoplayBlocked(): void;
    onError(): void;
  } }) => Player };
  onYouTubeIframeAPIReady?: () => void;
}

let pending: Promise<void> | undefined;
function loadApi() {
  const host = window as YouTubeWindow;
  if (host.YT?.Player) return Promise.resolve();
  return pending ??= new Promise<void>((resolve, reject) => {
    const previous = host.onYouTubeIframeAPIReady;
    host.onYouTubeIframeAPIReady = () => { resolve(); previous?.(); };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { pending = undefined; reject(); };
    document.head.append(script);
  });
}

const initial = { elapsed: 0, duration: 0, playing: false, loading: false };
export function useYouTube(source: VideoPlaylist | 'Music', systemVolume: number, initialId?: string) {
  const container = useRef<HTMLDivElement>(null);
  const api = useRef<Player | null>(null);
  const [positions, setPositions] = useState(() => ({
    'Iron Man': Math.max(0, playlists['Iron Man'].findIndex(c => c.id === initialId)),
    'Music Videos': Math.max(0, playlists['Music Videos'].findIndex(c => c.id === initialId)),
  }));
  const playlist = source === 'Music Videos' ? source : 'Iron Man';
  const clips = playlists[playlist];
  const index = positions[playlist];
  const [retry, setRetry] = useState(0);
  const [issue, setIssue] = useState('');
  const [ready, setReady] = useState(false);
  const [state, setState] = useState({ ...initial, volume: 80, muted: false, shuffle: false, repeat: false });
  const select = (i: number) => {
    setPositions(previous => ({ ...previous, [playlist]: i }));
    setIssue('');
    setState(s => ({ ...s, ...initial }));
    if (container.current?.firstElementChild instanceof HTMLIFrameElement) {
      container.current.firstElementChild.title = clips[i].title;
    }
    if (api.current) api.current.loadVideoById(clips[i].id);
    else setRetry(n => n + 1);
  };
  const next = () => select((index + 1 + (state.shuffle ? Math.floor(Math.random() * (clips.length - 1)) : 0)) % clips.length);
  const ended = useEffectEvent(() => state.repeat ? select(index) : next());
  const currentClip = useEffectEvent(() => clips[index]);

  const applyVolume = (volume: number, muted: boolean) => {
    const p = api.current;
    p?.setVolume(Math.round(volume * systemVolume / 100));
    if (muted || !systemVolume) p?.mute();
    else p?.unMute();
  };
  const setVolume = (volume: number, muted: boolean) => {
    applyVolume(volume, muted);
    setState(s => ({ ...s, volume, muted }));
  };
  const syncVolume = useEffectEvent(() => applyVolume(state.volume, state.muted));

  useEffect(() => {
    const root = container.current;
    if (source === 'Music' || !root) return;
    let alive = true;
    let triedMuted = false;
    let player: Player | undefined;
    const frame = document.createElement('iframe');
    const clip = currentClip();
    frame.title = clip.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube.com/embed/' + clip.id +
      '?enablejsapi=1&playsinline=1&rel=0&origin=' + encodeURIComponent(location.origin);
    root.append(frame);
    const fallback = () => { if (alive) setIssue('Use YouTube controls or open the video directly.'); };
    const timer = window.setTimeout(fallback, 10000);
    loadApi().then(() => {
      const yt = (window as YouTubeWindow).YT;
      if (!alive || !yt) return;
      player = new yt.Player(frame, { events: {
        onReady() {
          if (!alive || !player) return;
          clearTimeout(timer);
          api.current = player;
          setReady(true);
          setIssue('');
          syncVolume();
          player.playVideo();
        },
        onAutoplayBlocked() {
          if (!alive || !player) return;
          if (triedMuted || player.isMuted()) {
            setIssue('Autoplay blocked. Press Play to start the video.');
            return;
          }
          triedMuted = true;
          player.mute();
          setState(s => ({ ...s, muted: true }));
          player.playVideo();
        },
        onStateChange({ data }) {
          if (!alive) return;
          if (data === 0) ended();
          if (data === 1) { triedMuted = false; setIssue(''); }
        },
        onError() {
          if (!alive) return;
          clearTimeout(timer);
          setIssue('Video unavailable here. Try Next or open YouTube.');
          setState(s => ({ ...s, ...initial }));
        },
      } });
    }).catch(fallback);
    return () => {
      alive = false;
      clearTimeout(timer);
      api.current = null;
      player?.destroy();
      frame.remove();
      setReady(false);
      setState(s => ({ ...s, ...initial }));
      setIssue('');
    };
  }, [source, retry]);

  useEffect(() => { syncVolume(); }, [systemVolume]);
  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      const p = api.current;
      if (!p) return;
      const code = p.getPlayerState();
      const elapsed = p.getCurrentTime() || 0;
      const duration = p.getDuration() || 0;
      const level = p.getVolume();
      const muted = p.isMuted();
      if (level > systemVolume) p.setVolume(systemVolume);
      setState(s => {
        const volume = systemVolume && Number.isFinite(level) ? Math.min(100, Math.round(level * 100 / systemVolume)) : s.volume;
        const playing = code === 1, loading = code === 3;
        const isMuted = systemVolume ? muted : s.muted;
        if (s.elapsed === elapsed && s.duration === duration && s.playing === playing &&
          s.loading === loading && s.volume === volume && s.muted === isMuted) return s;
        return { ...s, elapsed, duration, playing, loading, volume, muted: isMuted };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [ready, systemVolume]);

  return {
    container, clips, index, select, next, state, issue, setVolume,
    prev: () => select((index + clips.length - 1) % clips.length),
    togglePlay() {
      const p = api.current;
      if (!p) { setIssue('Press Play in the YouTube video.'); return; }
      if (state.playing || state.loading) p.pauseVideo();
      else p.playVideo();
    },
    seek: (seconds: number) => api.current?.seekTo(Math.max(0, seconds), true),
    stop() { api.current?.pauseVideo(); api.current?.seekTo(0, true); },
    toggleShuffle: () => setState(s => ({ ...s, shuffle: !s.shuffle })),
    toggleRepeat: () => setState(s => ({ ...s, repeat: !s.repeat })),
  };
}
