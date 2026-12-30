import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MUSIC_TRACKS, ipodEngine, type MusicTrack } from '../lib/music';
import { playbackContext } from '../lib/audioContext';

type ViewKind = 'root' | 'music' | 'artists' | 'albums' | 'artist-songs' | 'album-songs' | 'songs' | 'settings' | 'about' | 'now';

interface NavFrame {
  view: ViewKind;
  title: string;
  cursor: number;
  filter?: string;
}

interface ListItem {
  id: string;
  label: string;
  rightText?: string;
  hasChevron?: boolean;
  isPlaying?: boolean;
  action: () => void;
}

/** Synthesizes the crisp mechanical Apple iPod click-wheel tick (zero external files). */
function playWheelClick(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = playbackContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.011);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.016);
  } catch {
    // ignore audio restrictions
  }
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function wrapAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

const STEP_RAD = (24 * Math.PI) / 180; // ~24 degrees per click tick

export const IPodClassic: React.FC = () => {
  const [music, setMusic] = useState(ipodEngine.state);
  const [stack, setStack] = useState<NavFrame[]>([{ view: 'root', title: 'iPod', cursor: 0 }]);
  const [clickerOn, setClickerOn] = useState(true);
  const [backlightDim, setBacklightDim] = useState(false);
  const [finish, setFinish] = useState<'silver' | 'black'>('silver');
  const [nowMode, setNowMode] = useState<'volume' | 'scrub'>('volume');
  const [showVolBar, setShowVolBar] = useState(false);
  const [wheelActive, setWheelActive] = useState(false);
  const [pressedBtn, setPressedBtn] = useState<'menu' | 'prev' | 'next' | 'play' | 'select' | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLDivElement | null>(null);
  const wheelStepRef = useRef<(dir: 1 | -1) => void>(() => {});
  const volTimerRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    lastAngle: number;
    accum: number;
    totalAbs: number;
    downBtn: 'menu' | 'prev' | 'next' | 'play' | null;
    heldTriggered: boolean;
  }>({ active: false, pointerId: -1, lastAngle: 0, accum: 0, totalAbs: 0, downBtn: null, heldTriggered: false });
  const menuHoldRef = useRef<number | undefined>(undefined);

  useEffect(() => ipodEngine.subscribe(setMusic), []);
  useEffect(() => () => {
    window.clearTimeout(volTimerRef.current);
    window.clearTimeout(menuHoldRef.current);
  }, []);

  const top = stack[stack.length - 1];
  const currentTrack: MusicTrack = MUSIC_TRACKS[music.trackIndex] ?? MUSIC_TRACKS[0];

  const artists = useMemo(() => Array.from(new Set(MUSIC_TRACKS.map((t) => t.artist))), []);
  const albums = useMemo(() => Array.from(new Set(MUSIC_TRACKS.map((t) => t.album))), []);
  const totalSec = useMemo(() => MUSIC_TRACKS.reduce((acc, t) => acc + t.durationSec, 0), []);

  const pushFrame = (frame: NavFrame) => {
    setStack((s) => [...s, frame]);
  };
  const popFrame = () => {
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  };
  const goRoot = () => {
    setStack([{ view: 'root', title: 'iPod', cursor: 0 }]);
  };
  const setCursor = (next: number) => {
    setStack((s) => {
      const copy = [...s];
      copy[copy.length - 1] = { ...copy[copy.length - 1], cursor: next };
      return copy;
    });
  };

  const flashVolumeOverlay = () => {
    setShowVolBar(true);
    window.clearTimeout(volTimerRef.current);
    volTimerRef.current = window.setTimeout(() => setShowVolBar(false), 1400);
  };

  const buildItems = (frame: NavFrame): ListItem[] => {
    switch (frame.view) {
      case 'root':
        return [
          { id: 'music', label: 'Music', hasChevron: true, action: () => pushFrame({ view: 'music', title: 'Music', cursor: 0 }) },
          { id: 'artists', label: 'Artists', hasChevron: true, action: () => pushFrame({ view: 'artists', title: 'Artists', cursor: 0 }) },
          { id: 'albums', label: 'Albums', hasChevron: true, action: () => pushFrame({ view: 'albums', title: 'Albums', cursor: 0 }) },
          { id: 'songs', label: 'Songs', hasChevron: true, action: () => pushFrame({ view: 'songs', title: 'Songs', cursor: music.trackIndex }) },
          {
            id: 'shuffle',
            label: 'Shuffle Songs',
            action: () => {
              if (!music.shuffle) ipodEngine.toggleShuffle();
              ipodEngine.next();
              pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
            },
          },
          { id: 'settings', label: 'Settings', hasChevron: true, action: () => pushFrame({ view: 'settings', title: 'Settings', cursor: 0 }) },
          { id: 'now', label: 'Now Playing', hasChevron: true, action: () => pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 }) },
        ];
      case 'music':
        return [
          { id: 'songs', label: 'Songs', hasChevron: true, action: () => pushFrame({ view: 'songs', title: 'Songs', cursor: music.trackIndex }) },
          { id: 'artists', label: 'Artists', hasChevron: true, action: () => pushFrame({ view: 'artists', title: 'Artists', cursor: 0 }) },
          { id: 'albums', label: 'Albums', hasChevron: true, action: () => pushFrame({ view: 'albums', title: 'Albums', cursor: 0 }) },
          {
            id: 'shuffle',
            label: 'Shuffle Songs',
            action: () => {
              if (!music.shuffle) ipodEngine.toggleShuffle();
              ipodEngine.next();
              pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
            },
          },
          { id: 'now', label: 'Now Playing', hasChevron: true, action: () => pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 }) },
        ];
      case 'artists':
        return artists.map((artist) => ({
          id: `art-${artist}`,
          label: artist,
          rightText: String(MUSIC_TRACKS.filter((t) => t.artist === artist).length),
          hasChevron: true,
          action: () => pushFrame({ view: 'artist-songs', title: artist, cursor: 0, filter: artist }),
        }));
      case 'albums':
        return albums.map((album) => ({
          id: `alb-${album}`,
          label: album,
          hasChevron: true,
          action: () => pushFrame({ view: 'album-songs', title: album, cursor: 0, filter: album }),
        }));
      case 'artist-songs':
        return MUSIC_TRACKS.map((t, idx) => ({ t, idx }))
          .filter(({ t }) => t.artist === frame.filter)
          .map(({ t, idx }) => ({
            id: t.id,
            label: t.title,
            rightText: fmtTime(t.durationSec),
            isPlaying: idx === music.trackIndex && (music.playing || music.loading),
            action: () => {
              ipodEngine.selectTrack(idx, true);
              pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
            },
          }));
      case 'album-songs':
        return MUSIC_TRACKS.map((t, idx) => ({ t, idx }))
          .filter(({ t }) => t.album === frame.filter)
          .map(({ t, idx }) => ({
            id: t.id,
            label: t.title,
            rightText: fmtTime(t.durationSec),
            isPlaying: idx === music.trackIndex && (music.playing || music.loading),
            action: () => {
              ipodEngine.selectTrack(idx, true);
              pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
            },
          }));
      case 'songs':
        return MUSIC_TRACKS.map((t, idx) => ({
          id: t.id,
          label: t.title,
          rightText: fmtTime(t.durationSec),
          isPlaying: idx === music.trackIndex && (music.playing || music.loading),
          action: () => {
            ipodEngine.selectTrack(idx, true);
            pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
          },
        }));
      case 'settings':
        return [
          { id: 'shuffle', label: 'Shuffle', rightText: music.shuffle ? 'Songs' : 'Off', action: () => ipodEngine.toggleShuffle() },
          { id: 'repeat', label: 'Repeat', rightText: music.repeat ? 'All' : 'Off', action: () => ipodEngine.toggleRepeat() },
          { id: 'clicker', label: 'Clicker', rightText: clickerOn ? 'On' : 'Off', action: () => setClickerOn((v) => !v) },
          { id: 'backlight', label: 'Backlight', rightText: backlightDim ? 'Dim' : 'Bright', action: () => setBacklightDim((v) => !v) },
          { id: 'finish', label: 'Case Finish', rightText: finish === 'silver' ? 'Silver' : 'Black', action: () => setFinish((f) => (f === 'silver' ? 'black' : 'silver')) },
          { id: 'about', label: 'About', hasChevron: true, action: () => pushFrame({ view: 'about', title: 'About', cursor: 0 }) },
        ];
      default:
        return [];
    }
  };

  const items = buildItems(top);
  const safeCursor = items.length > 0 ? Math.min(Math.max(0, top.cursor), items.length - 1) : 0;
  const highlighted = MUSIC_TRACKS.findIndex(track => track.id === items[safeCursor]?.id);
  const nearEnd = music.duration - music.elapsed <= 15;
  useEffect(() => {
    if (highlighted >= 0 && highlighted !== music.trackIndex) {
      // Avoid starting a download for every song passed during wheel scrolling.
      const timer = window.setTimeout(() => ipodEngine.prepare(highlighted, 'metadata', true), 220);
      return () => window.clearTimeout(timer);
    }
    if (music.loading) return;
    if (!music.playing) ipodEngine.prepare(music.trackIndex, 'auto', true);
    else if (!music.shuffle && (music.repeat || music.trackIndex + 1 < MUSIC_TRACKS.length)) {
      ipodEngine.prepare((music.trackIndex + 1) % MUSIC_TRACKS.length, nearEnd ? 'auto' : 'metadata', true);
    }
  }, [highlighted, music.trackIndex, music.loading, music.playing, music.shuffle, music.repeat, nearEnd]);

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [safeCursor, top.view]);

  const handleWheelStep = (dir: 1 | -1) => {
    playWheelClick(clickerOn);
    if (top.view === 'now') {
      if (nowMode === 'scrub') {
        const next = Math.max(0, Math.min(music.duration || 1, music.elapsed + dir * 4));
        ipodEngine.seek(next);
      } else {
        const nextVol = Math.max(0, Math.min(100, music.volume + dir * 4));
        ipodEngine.setVolume(nextVol, false);
        flashVolumeOverlay();
      }
      return;
    }
    if (items.length === 0) return;
    const next = Math.max(0, Math.min(items.length - 1, safeCursor + dir));
    if (next !== safeCursor) setCursor(next);
  };

  const handleSelectPress = () => {
    playWheelClick(clickerOn);
    if (top.view === 'now') {
      setNowMode((m) => (m === 'volume' ? 'scrub' : 'volume'));
      setShowVolBar(false);
      return;
    }
    if (top.view === 'about') {
      popFrame();
      return;
    }
    const chosen = items[safeCursor];
    chosen?.action();
  };

  const handleMenuPress = () => {
    playWheelClick(clickerOn);
    if (stack.length > 1) popFrame();
  };

  const handlePlayPause = () => {
    playWheelClick(clickerOn);
    if (!music.playing && !music.loading && top.view === 'root') {
      pushFrame({ view: 'now', title: 'Now Playing', cursor: 0 });
    }
    ipodEngine.togglePlay();
  };

  // Rotational Click Wheel pointer tracking (unified with button tap vs drag detection)
  const onWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    if ((e.target as HTMLElement).closest('[data-ipod-center="1"]')) return;
    const rect = wheel.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const r = Math.hypot(dx, dy);
    if (r < 32 || r > rect.width * 0.56) return;

    const btnAttr = (e.target as HTMLElement).closest('[data-ipod-btn]')?.getAttribute('data-ipod-btn') as
      | 'menu' | 'prev' | 'next' | 'play' | null | undefined;
    const downBtn = btnAttr ?? null;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastAngle: Math.atan2(dy, dx),
      accum: 0,
      totalAbs: 0,
      downBtn,
      heldTriggered: false,
    };
    setWheelActive(true);
    if (downBtn) setPressedBtn(downBtn);
    if (downBtn === 'menu') {
      window.clearTimeout(menuHoldRef.current);
      menuHoldRef.current = window.setTimeout(() => {
        if (dragRef.current.active && dragRef.current.downBtn === 'menu' && dragRef.current.totalAbs <= 0.18) {
          dragRef.current.heldTriggered = true;
          playWheelClick(clickerOn);
          goRoot();
        }
      }, 550);
    }
    wheel.setPointerCapture(e.pointerId);
  };

  const onWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    const wheel = wheelRef.current;
    if (!st.active || st.pointerId !== e.pointerId || !wheel) return;
    const rect = wheel.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    if (Math.hypot(dx, dy) < 20) return;

    const angle = Math.atan2(dy, dx);
    const delta = wrapAngleDelta(angle - st.lastAngle);
    st.lastAngle = angle;
    st.accum += delta;
    st.totalAbs += Math.abs(delta);
    if (st.totalAbs > 0.18) {
      window.clearTimeout(menuHoldRef.current);
      setPressedBtn(null);
    }

    while (st.accum >= STEP_RAD) {
      st.accum -= STEP_RAD;
      handleWheelStep(1); // clockwise = down / louder / forward
    }
    while (st.accum <= -STEP_RAD) {
      st.accum += STEP_RAD;
      handleWheelStep(-1); // counter-clockwise = up / quieter / back
    }
  };

  const endWheelDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    st.active = false;
    setWheelActive(false);
    setPressedBtn(null);
    window.clearTimeout(menuHoldRef.current);
    if (wheelRef.current?.hasPointerCapture(e.pointerId)) {
      wheelRef.current.releasePointerCapture(e.pointerId);
    }
    // Fire button press reliably only if pointer did NOT drag around the wheel
    if (st.totalAbs <= 0.18 && st.downBtn && !st.heldTriggered) {
      if (st.downBtn === 'menu') handleMenuPress();
      else if (st.downBtn === 'prev') { playWheelClick(clickerOn); ipodEngine.prev(); }
      else if (st.downBtn === 'next') { playWheelClick(clickerOn); ipodEngine.next(); }
      else if (st.downBtn === 'play') handlePlayPause();
    }
  };

  useEffect(() => {
    wheelStepRef.current = handleWheelStep;
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 4) return;
      wheelStepRef.current(e.deltaY > 0 ? 1 : -1);
    };
    root.addEventListener('wheel', onWheel, { passive: false });
    return () => root.removeEventListener('wheel', onWheel);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleWheelStep(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleWheelStep(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectPress();
    } else if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      handleMenuPress();
    } else if (e.key === ' ') {
      e.preventDefault();
      handlePlayPause();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      ipodEngine.next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      ipodEngine.prev();
    }
  };

  const isBlack = finish === 'black';
  const bodyBg = isBlack
    ? 'linear-gradient(145deg, #2e3239 0%, #1c1f24 45%, #111317 100%)'
    : 'linear-gradient(145deg, #eef0f3 0%, #d9dde2 48%, #c4c9d0 100%)';
  const wheelBg = isBlack ? 'radial-gradient(circle at 35% 30%, #2a2e35 0%, #17191d 70%, #0f1114 100%)' : 'radial-gradient(circle at 35% 30%, #ffffff 0%, #f3f4f6 70%, #e5e7eb 100%)';
  const wheelBorder = isBlack ? '#3d424c' : '#cbd0d7';
  const wheelText = isBlack ? '#d1d5db' : '#6b7280';
  const centerBg = isBlack
    ? 'radial-gradient(circle at 35% 30%, #373b44 0%, #1f2228 100%)'
    : 'radial-gradient(circle at 35% 30%, #eceff2 0%, #cfd4db 100%)';

  const statusText = music.error ? 'Track error' : music.loading ? 'Loading…' : music.playing ? 'Playing' : 'Paused';
  const progressPct = Math.min(100, (music.elapsed / Math.max(1, music.duration)) * 100);
  const splitRoot = top.view === 'root';

  return (
    <div
      ref={rootRef}
      className="xp-ipod-root"
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{
        height: '100%',
        width: '100%',
        background: bodyBg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 18px 20px',
        boxShadow: isBlack
          ? 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 8px rgba(0,0,0,0.65)'
          : 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -2px 6px rgba(0,0,0,0.15)',
        outline: 'none',
        userSelect: 'none',
        fontFamily: '"Helvetica Neue", Arial, Tahoma, sans-serif',
      }}
    >
      {/* Classic 6th-Gen Glossy LCD Screen */}
      <div
        className="xp-ipod-lcd"
        style={{
          width: '100%',
          height: 222,
          borderRadius: 9,
          border: '3px solid #16181d',
          background: '#0d0f13',
          padding: 1,
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.35)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 5,
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            filter: backlightDim ? 'brightness(0.76)' : 'none',
            transition: 'filter 0.2s ease',
          }}
        >
          {/* Title Status Bar */}
          <div
            style={{
              height: 22,
              flexShrink: 0,
              background: 'linear-gradient(180deg, #f7f8fa 0%, #d4dae3 52%, #bcc5d1 100%)',
              borderBottom: '1px solid #8f99a8',
              padding: '0 7px',
              display: 'grid',
              gridTemplateColumns: '44px 1fr 44px',
              alignItems: 'center',
              fontSize: 10.5,
              fontWeight: 700,
              color: '#1f2937',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 9 }}>
              {music.playing ? (
                <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
                  <path d="M1 0.5L7.5 4.5 1 8.5z" fill="#1e40af" />
                </svg>
              ) : (
                <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
                  <rect x="0.8" y="1" width="2.2" height="7" fill="#475569" />
                  <rect x="4.6" y="1" width="2.2" height="7" fill="#475569" />
                </svg>
              )}
              {music.shuffle && <span title="Shuffle">⇄</span>}
              {music.repeat && <span title="Repeat">↻</span>}
            </div>
            <div style={{ textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{top.title}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              {/* Authentic green iPod battery SVG */}
              <svg width="20" height="10" viewBox="0 0 22 11" aria-label="Battery full">
                <rect x="0.8" y="1" width="18" height="9" rx="1.2" fill="#e5e7eb" stroke="#475569" strokeWidth="1" />
                <rect x="2.2" y="2.4" width="13.5" height="6.2" rx="0.6" fill="url(#ipodBat)" />
                <rect x="19" y="3.5" width="2.2" height="4" rx="0.5" fill="#475569" />
                <defs>
                  <linearGradient id="ipodBat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#86efac" />
                    <stop offset="50%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#15803d" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* LCD Body */}
          {top.view === 'now' ? (
            <div style={{ flex: 1, padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', background: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 9.5, color: '#64748b', fontWeight: 700 }}>
                <span>{music.trackIndex + 1} of {MUSIC_TRACKS.length}</span>
                <span style={{ color: music.error ? '#b91c1c' : '#475569' }}>{statusText}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: -4 }}>
                {/* Subtle tilted 3D album cover with glossy reflection */}
                <div style={{ perspective: 260, flexShrink: 0 }}>
                  <div
                    className="xp-ipod-art-now"
                    style={{
                      width: 86,
                      height: 86,
                      borderRadius: 4,
                      background: `linear-gradient(135deg, ${currentTrack.color} 0%, #0f172a 100%)`,
                      transform: 'rotateY(14deg)',
                      boxShadow: '0 8px 16px rgba(15,23,42,0.34), inset 0 1px 0 rgba(255,255,255,0.4)',
                      border: '1px solid rgba(15,23,42,0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={currentTrack.coverUrl}
                      alt={`${currentTrack.title} cover`}
                      draggable={false}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 45%)', pointerEvents: 'none' }} />
                  </div>
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentTrack.title}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentTrack.artist}</div>
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentTrack.album}</div>
                  <div style={{ marginTop: 6, display: 'inline-block', fontSize: 8.5, fontWeight: 700, color: '#1d4ed8', background: '#dbeafe', padding: '1px 6px', borderRadius: 99 }}>
                    Wheel: {nowMode === 'scrub' ? 'Scrub Time' : 'Volume'} (Center toggles)
                  </div>
                </div>
              </div>

              {/* Progress / Scrub / Volume Overlay Bar */}
              {showVolBar ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span aria-hidden="true" style={{ fontFamily: 'var(--xp-font)', fontSize: 14 }}>🔊</span>
                    <div style={{ flex: 1, height: 10, background: '#e2e8f0', border: '1px solid #94a3b8', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${music.muted ? 0 : music.volume}%`, background: 'linear-gradient(180deg, #74b9ff 0%, #2563eb 52%, #1d4ed8 100%)', transition: 'width 0.06s linear' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: 9.5, fontWeight: 700, color: '#334155', marginTop: 4 }}>
                    Volume {music.muted ? 'Muted' : `${music.volume}%`}
                  </div>
                </div>
              ) : (
                <div>
                  <div
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      ipodEngine.seek(frac * (music.duration || 1));
                    }}
                    title="Click to seek"
                    style={{ height: 10, background: '#e2e8f0', border: '1px solid #94a3b8', borderRadius: 2, position: 'relative', cursor: 'pointer' }}
                  >
                    <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(180deg, #74b9ff 0%, #2563eb 52%, #1d4ed8 100%)' }} />
                    {nowMode === 'scrub' && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: `${progressPct}%`,
                          width: 9,
                          height: 9,
                          background: '#1e3a8a',
                          border: '1px solid #fff',
                          transform: 'translate(-50%, -50%) rotate(45deg)',
                        }}
                      />
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, color: '#334155', marginTop: 4 }}>
                    <span>{fmtTime(music.elapsed)}</span>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>{nowMode === 'scrub' ? '◆ Scrubbing' : 'Slide wheel for vol'}</span>
                    <span>-{fmtTime(Math.max(0, music.duration - music.elapsed))}</span>
                  </div>
                </div>
              )}
            </div>
          ) : top.view === 'about' ? (
            <div style={{ flex: 1, padding: '12px 14px', fontSize: 11, color: '#1f2937', display: 'flex', flexDirection: 'column', gap: 7, background: '#fff' }}>
              <div style={{ fontWeight: 800, fontSize: 13, borderBottom: '1px solid #cbd5e1', paddingBottom: 4 }}>Kaushal&apos;s iPod Classic</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Songs</span><strong>{MUSIC_TRACKS.length}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Time</span><strong>{fmtTime(totalSec)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Capacity</span><strong>80 GB</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Format</span><strong>MP3 Stereo</strong></div>
              <div style={{ marginTop: 'auto', fontSize: 9.5, color: '#64748b', textAlign: 'center' }}>Press MENU or Select to return</div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
              {/* Left Menu List */}
              <div style={{ flex: splitRoot ? '0 0 54%' : 1, overflowY: 'auto', borderRight: splitRoot ? '1px solid #cbd5e1' : 'none', padding: '2px 0' }}>
                {items.map((item, i) => {
                  const active = i === safeCursor;
                  return (
                    <div
                      key={item.id}
                      ref={active ? activeItemRef : undefined}
                      onPointerDown={() => {
                        if (item.isPlaying !== undefined) {
                          ipodEngine.prepare(MUSIC_TRACKS.findIndex(track => track.id === item.id), 'auto', true);
                        }
                      }}
                      onMouseEnter={() => {
                        if (item.isPlaying !== undefined) setCursor(i);
                      }}
                      onClick={() => {
                        setCursor(i);
                        playWheelClick(clickerOn);
                        item.action();
                      }}
                      style={{
                        height: 24,
                        padding: '0 8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: active ? 'linear-gradient(180deg, #5ba4f5 0%, #2b79e0 52%, #1759c4 100%)' : 'transparent',
                        color: active ? '#ffffff' : '#111827',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.isPlaying ? '♪ ' : ''}
                        {item.label}
                      </span>
                      <span style={{ fontSize: 10, opacity: active ? 0.95 : 0.65, flexShrink: 0, fontWeight: 600 }}>
                        {item.rightText ? `${item.rightText}${item.hasChevron ? ' ›' : ''}` : item.hasChevron ? '›' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Right Split Preview Pane on Classic 6th-Gen Main Menu */}
              {splitRoot && (
                <div style={{ flex: 1, background: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 10, textAlign: 'center', overflow: 'hidden' }}>
                  <div
                    className="xp-ipod-art-root"
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 5,
                      background: `linear-gradient(135deg, ${currentTrack.color} 0%, #0f172a 100%)`,
                      boxShadow: '0 8px 16px rgba(15,23,42,0.28)',
                      border: '1px solid rgba(15,23,42,0.18)',
                      marginBottom: 8,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={currentTrack.coverUrl}
                      alt={`${currentTrack.title} cover`}
                      draggable={false}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(155deg, rgba(255,255,255,0.2) 0%, transparent 45%)', pointerEvents: 'none' }} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 10.5, color: '#0f172a', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentTrack.title}
                  </div>
                  <div style={{ fontSize: 9.5, color: '#475569', marginTop: 1 }}>{currentTrack.artist}</div>
                  <div style={{ fontSize: 8.5, color: '#64748b', marginTop: 6, fontWeight: 700 }}>
                    {MUSIC_TRACKS.length} Songs · {fmtTime(totalSec)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Subtle glossy diagonal screen reflection */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 36%)',
          }}
        />
      </div>

      {/* Tactile hint caption */}
      <div className="xp-ipod-hint" style={{ fontSize: 9.5, fontWeight: 700, color: isBlack ? '#9ca3af' : '#64748b', letterSpacing: 0.2 }}>
        Slide around the wheel to scroll · Click center to select
      </div>

      {/* Authentic Rotational Apple Click Wheel */}
      <div
        ref={wheelRef}
        className="xp-ipod-wheel"
        role="group"
        aria-label="iPod Click Wheel"
        onPointerDown={onWheelPointerDown}
        onPointerMove={onWheelPointerMove}
        onPointerUp={endWheelDrag}
        onPointerCancel={endWheelDrag}
        style={{
          width: 214,
          height: 214,
          borderRadius: '50%',
          background: wheelBg,
          border: `1.5px solid ${wheelBorder}`,
          boxShadow: wheelActive
            ? '0 4px 12px rgba(0,0,0,0.2), inset 0 0 0 2px rgba(59,130,246,0.35)'
            : isBlack
              ? '0 8px 20px rgba(0,0,0,0.45), inset 0 2px 5px rgba(255,255,255,0.06)'
              : '0 6px 18px rgba(0,0,0,0.14), inset 0 2px 6px rgba(0,0,0,0.05)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          cursor: wheelActive ? 'grabbing' : 'grab',
          transition: 'box-shadow 0.12s ease',
        }}
      >
        {/* MENU (top) — tap goes back; hold jumps to root menu */}
        <button
          type="button"
          data-ipod-btn="menu"
          aria-label="Menu"
          title="Menu (hold for Main Menu)"
          onClick={(e) => {
            if (e.detail === 0) handleMenuPress(); // keyboard activation only
          }}
          style={{
            position: 'absolute',
            top: 15,
            left: '50%',
            transform: `translateX(-50%) scale(${pressedBtn === 'menu' ? 0.9 : 1})`,
            border: 'none',
            background: 'none',
            fontWeight: 800,
            fontSize: 12.5,
            letterSpacing: 1.2,
            color: wheelText,
            padding: '4px 14px',
            cursor: 'pointer',
          }}
        >
          MENU
        </button>

        {/* Next / Forward (right) */}
        <button
          type="button"
          data-ipod-btn="next"
          aria-label="Next track"
          title="Next"
          onClick={(e) => {
            if (e.detail === 0) { playWheelClick(clickerOn); ipodEngine.next(); }
          }}
          style={{
            position: 'absolute',
            right: 12,
            top: '50%',
            transform: `translateY(-50%) scale(${pressedBtn === 'next' ? 0.88 : 1})`,
            border: 'none',
            background: 'none',
            color: wheelText,
            padding: 10,
            display: 'flex',
            cursor: 'pointer',
          }}
        >
          <svg width="20" height="12" viewBox="0 0 22 12" aria-hidden="true">
            <path d="M1 1l8 5-8 5V1zM10 1l8 5-8 5V1zM19 1h2v10h-2z" fill="currentColor" />
          </svg>
        </button>

        {/* Previous / Back (left) */}
        <button
          type="button"
          data-ipod-btn="prev"
          aria-label="Previous track"
          title="Previous"
          onClick={(e) => {
            if (e.detail === 0) { playWheelClick(clickerOn); ipodEngine.prev(); }
          }}
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: `translateY(-50%) scale(${pressedBtn === 'prev' ? 0.88 : 1})`,
            border: 'none',
            background: 'none',
            color: wheelText,
            padding: 10,
            display: 'flex',
            cursor: 'pointer',
          }}
        >
          <svg width="20" height="12" viewBox="0 0 22 12" aria-hidden="true">
            <path d="M1 1h2v10H1zM12 1L4 6l8 5V1zM21 1l-8 5 8 5V1z" fill="currentColor" />
          </svg>
        </button>

        {/* Play / Pause (bottom) */}
        <button
          type="button"
          data-ipod-btn="play"
          aria-label="Play or Pause"
          title="Play / Pause"
          onClick={(e) => {
            if (e.detail === 0) handlePlayPause();
          }}
          style={{
            position: 'absolute',
            bottom: 13,
            left: '50%',
            transform: `translateX(-50%) scale(${pressedBtn === 'play' ? 0.88 : 1})`,
            border: 'none',
            background: 'none',
            color: wheelText,
            padding: '8px 14px',
            display: 'flex',
            cursor: 'pointer',
          }}
        >
          <svg width="20" height="12" viewBox="0 0 22 12" aria-hidden="true">
            <path d="M2 1l8 5-8 5V1zM13 1h2.4v10H13zM17.6 1H20v10h-2.4z" fill="currentColor" />
          </svg>
        </button>

        {/* Center Select Button */}
        <button
          type="button"
          className="xp-ipod-center"
          data-ipod-center="1"
          aria-label="Select"
          title="Select"
          onPointerDown={() => setPressedBtn('select')}
          onPointerUp={() => setPressedBtn(null)}
          onPointerLeave={() => setPressedBtn(null)}
          onClick={handleSelectPress}
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            border: `1.5px solid ${wheelBorder}`,
            background: centerBg,
            boxShadow: pressedBtn === 'select'
              ? 'inset 0 3px 8px rgba(0,0,0,0.28)'
              : 'inset 0 1px 3px rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.12)',
            transform: `scale(${pressedBtn === 'select' ? 0.96 : 1})`,
            cursor: 'pointer',
          }}
        />
      </div>
    </div>
  );
};
