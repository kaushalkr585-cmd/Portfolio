import { useEffect, useRef, useState } from 'react';
import { MUSIC_TRACKS, mediaPlayerEngine } from '../lib/music';
import { warmMusic } from '../lib/musicCache';
import { Visualizer } from '../components/Visualizer';
import { musicVideos, type VideoPlaylist } from '../data/videos';
import { useYouTube } from './useYouTube';
import './MediaPlayer.css';

const presets = ['Battery', 'Bars', 'Scope', 'Alchemy'] as const;

const paths = {
  Play: 'M6 3L21 12 6 21Z',
  Pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  Stop: 'M5 5h14v14H5z',
  Previous: 'M2 4h2v16H2zM13 5L4 12l9 7zM22 5l-9 7 9 7z',
  Next: 'M20 4h2v16h-2zM11 5l9 7-9 7zM2 5l9 7-9 7z',
  Mute: 'M2 9h4l6-5v16l-6-5H2zM15 8q5 4 0 8l-1-1q3-3 0-6zM18 5q8 7 0 14l-1-1q6-6 0-12z',
  Unmute: 'M2 9h4l6-5v16l-6-5H2zM15 8l3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3-3-3z',
  Library: 'M2 4h3v3H2zm5 0h15v3H7zM2 11h3v3H2zm5 0h15v3H7zM2 18h3v3H2zm5 0h15v3H7z',
  Fullscreen: 'M2 3h8v2H4v5H2zM14 3h8v7h-2V5h-6zM2 14h2v5h6v2H2zM20 14h2v7h-8v-2h6z',
  Repeat: 'M6 5h10V2l6 4-6 4V7H6Q3 7 4 13H2Q1 5 6 5M18 19H8v3l-6-4 6-4v3h10q3 0 2-6h2q1 8-4 8',
  Shuffle: 'M2 5h3c6 0 8 12 12 12v-3l6 4-6 4v-3C10 19 9 7 5 7H2zM2 17h3q2 0 4-4l1 2q-2 4-5 4H2zM12 9q3-4 5-4V2l6 4-6 4V7q-2 0-4 4z',
};

function Control({ icon, action, active, label = icon }: {
  icon: keyof typeof paths; action: () => void; active?: boolean; label?: string;
}) {
  return <button type="button" title={label} aria-label={label} aria-pressed={active}
    className={'wmp-' + icon.toLowerCase()} onClick={action}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={paths[icon]} /></svg>
  </button>;
}

function time(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function MediaPlayer({ systemVolume, initialId }: { systemVolume: number; initialId?: string }) {
  const [audio, setAudio] = useState(mediaPlayerEngine.state);
  const [source, setSource] = useState<VideoPlaylist | 'Music'>(() => {
    if (audio.playing || audio.loading) return 'Music';
    return musicVideos.some(clip => clip.id === initialId) ? 'Music Videos' : 'Iron Man';
  });
  const video = source !== 'Music';
  const youtube = useYouTube(source, systemVolume, initialId);
  const { clips } = youtube;
  const engine = video ? youtube : mediaPlayerEngine;
  const state = video ? youtube.state : audio;
  const [list, setList] = useState(false);
  const [query, setQuery] = useState('');
  const [viz, setViz] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [tip, setTip] = useState('');
  const player = useRef<HTMLDivElement>(null);
  const [targetTrack, setTargetTrack] = useState<number | null>(null);
  const track = MUSIC_TRACKS[audio.trackIndex];
  const nearEnd = audio.duration - audio.elapsed <= 15;
  const playing = state.playing || state.loading;
  const status = state.loading ? 'Opening…' : state.playing ? 'Playing' : state.elapsed ? 'Paused' : 'Stopped';
  const visibleTracks = MUSIC_TRACKS.map((entry, index) => ({ entry, index })).filter(({entry}) =>
    [entry.title, entry.album, entry.artist].some(value => value.toLowerCase().includes(query.toLowerCase().trim())));

  useEffect(() => mediaPlayerEngine.subscribe(snapshot => {
    setAudio(snapshot);
    if (snapshot.playing || snapshot.loading) setSource('Music');
  }), []);
  useEffect(() => {
    if (!video) warmMusic(true);
  }, [video]);
  useEffect(() => {
    if (video) {
      mediaPlayerEngine.discardPrepared();
      return;
    }
    if (list && targetTrack !== null && targetTrack !== audio.trackIndex) {
      // Ignore rows passed over while scrolling the library.
      const timer = window.setTimeout(() => mediaPlayerEngine.prepare(targetTrack), 220);
      return () => window.clearTimeout(timer);
    }
    if (audio.loading) return;
    if (!audio.playing) {
      mediaPlayerEngine.prepare(audio.trackIndex, 'auto');
    } else if (!audio.shuffle && (audio.repeat || audio.trackIndex + 1 < MUSIC_TRACKS.length)) {
      mediaPlayerEngine.prepare((audio.trackIndex + 1) % MUSIC_TRACKS.length, nearEnd ? 'auto' : 'metadata');
    }
  }, [video, list, targetTrack, audio.trackIndex, audio.loading, audio.playing, audio.shuffle, audio.repeat, nearEnd]);
  useEffect(() => {
    const update = () => setExpanded(document.fullscreenElement === player.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === player.current) await document.exitFullscreen();
      else await player.current?.requestFullscreen();
    } catch {
      setTip('Full screen is unavailable. Use the window’s Maximize button.');
    }
  };

  const preset = presets[viz];
  return (
    <div className="wmp" ref={player} tabIndex={0} onKeyDown={event => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === 'Escape') { setTip(''); setList(false); }
      if (event.key === ' ' && event.target === event.currentTarget) {
        event.preventDefault();
        engine.togglePlay();
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        engine.seek(state.elapsed + (event.key === 'ArrowRight' ? 5 : -5));
      }
    }}>
      <div className="wmp-source">
        {(['Iron Man', 'Music Videos', 'Music'] as const).map(name => (
          <button key={name} aria-pressed={source === name}
            onPointerDown={() => { if (video && name === 'Music') mediaPlayerEngine.prepare(audio.trackIndex, 'auto'); }}
            onClick={() => {
            setTargetTrack(null);
            if (name !== 'Music') mediaPlayerEngine.pause();
            setSource(name);
          }}>{name}</button>
        ))}
        {video && <>
          <select aria-label={source === 'Iron Man' ? 'Iron Man videos' : 'Music videos'} value={youtube.index} onChange={e => youtube.select(Number(e.target.value))}>
            {clips.map((clip, i) => <option key={clip.id} value={i}>{i + 1}. {clip.title}</option>)}
          </select>
          <a href={'https://www.youtube.com/watch?v=' + clips[youtube.index].id} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
        </>}
      </div>
      {video && youtube.issue && <div className="wmp-notice" role="status">{youtube.issue}</div>}
      {tip && <button className="wmp-notice" onClick={() => setTip('')}>{tip} ×</button>}
      <div className="wmp-body">
        {video ? <div className="wmp-video" ref={youtube.container} /> : <>
        <div className="wmp-stage">
          <header>
            <img src="/xp/icons/wmp-xp.png" alt="" />
            <div className="wmp-description">
              <strong>{track.title}</strong>
              <span>{track.artist}</span>
            </div>
            <div className="wmp-options">
              <Control icon="Library" active={list} action={() => setList(!list)} label={list ? 'Hide playlist' : 'Show playlist'} />
              <span>{audio.trackIndex + 1} / {MUSIC_TRACKS.length}</span>
            </div>
          </header>
          <div className="wmp-picture" onClick={() => player.current?.focus()} onDoubleClick={toggleFullscreen}>
            <Visualizer preset={preset} playing={state.playing} trackId={track.id} stopped={!playing && state.elapsed === 0} />
          </div>
          <footer>
            <span role="status">{audio.error || status}</span>
            <div className="wmp-presets">
              <button aria-label="Previous visualization" onClick={() => setViz((viz + presets.length - 1) % presets.length)}>‹</button>
              <select aria-label="Visualization" value={viz} onChange={e => setViz(Number(e.target.value))}>
                {presets.map((p,i) => <option key={p} value={i}>{p}</option>)}
              </select>
              <button aria-label="Next visualization" onClick={() => setViz((viz + 1) % presets.length)}>›</button>
            </div>
          </footer>

        </div>

        {list && <aside className="wmp-list">
          <header>Now Playing List<button aria-label="Close playlist" title="Close playlist" onClick={() => setList(false)}>×</button></header>
          <input aria-label="Search library" type="search" placeholder="Search library" value={query} onChange={e => { setTargetTrack(null); setQuery(e.target.value); }} />
          <div className="wmp-songs">
            {visibleTracks.map(({ entry, index }) => (
              <button key={entry.id} aria-current={audio.trackIndex === index} title={entry.title + ' — ' + entry.album}
                onPointerDown={() => mediaPlayerEngine.prepare(index, 'auto')}
                onMouseEnter={() => setTargetTrack(index)} onMouseLeave={() => setTargetTrack(null)}
                onFocus={() => setTargetTrack(index)} onBlur={() => setTargetTrack(null)}
                onClick={() => { setTargetTrack(null); mediaPlayerEngine.selectTrack(index); }}>
                <span>{audio.trackIndex === index && playing ? '▶ ' : ''}{entry.title}</span>
                <span>{time(Math.round(entry.durationSec))}</span>
              </button>
            ))}
            {!visibleTracks.length && <p>No matching tracks</p>}
          </div>
          <footer>
            <span>{visibleTracks.length} tracks</span>
            <span>{time(Math.round(visibleTracks.reduce((total, item) => total + item.entry.durationSec, 0)))}</span>
          </footer>
        </aside>}
        </>}
      </div>
      <div className="wmp-deck">
        <input className="wmp-seek" type="range" min={0} max={state.duration || 1} disabled={!state.duration} step={0.01}
          value={Math.min(state.elapsed,state.duration)} aria-label="Seek position"
          aria-valuetext={time(state.elapsed)} onChange={e => engine.seek(e.target.valueAsNumber)}
          style={{ '--progress': state.elapsed / (state.duration || 1) * 100 + '%' } as React.CSSProperties} />
        <div className="wmp-transport">
          <div className="wmp-left">
            <Control icon="Shuffle" active={state.shuffle} action={() => engine.toggleShuffle()} />
            <Control icon="Repeat" active={state.repeat} action={() => engine.toggleRepeat()} />
            <output>{time(state.elapsed)} / {time(Math.round(state.duration))}</output>
          </div>
          <div className="wmp-center">
            <Control icon="Previous" action={() => engine.prev()} />
            <Control icon={playing ? 'Pause' : 'Play'} action={() => engine.togglePlay()} />
            <Control icon="Next" action={() => engine.next()} />
          </div>
          <div className="wmp-right">
            <Control icon="Stop" action={() => engine.stop()} />
            <Control icon={state.muted ? 'Unmute' : 'Mute'} action={() => engine.setVolume(state.volume, !state.muted)} />
            <input type="range" min={0} max={100} value={state.muted ? 0 : state.volume} aria-label="Player volume"
              onChange={e => engine.setVolume(e.target.valueAsNumber, false)}
              style={{ '--progress': (state.muted ? 0 : state.volume) + '%' } as React.CSSProperties} />
            <Control icon="Fullscreen" label={expanded ? 'Exit full screen' : 'Full screen'} action={toggleFullscreen} />
          </div>
        </div>
      </div>
    </div>
  );
}
