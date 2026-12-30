import { useEffect, useMemo, useRef, useState } from 'react';
import { AppMenu } from '../components/AppMenu';
import { SearchFoxCompanion } from '../components/SearchFoxCompanion';
import { APP_REGISTRY, resolveAppAlias } from '../data/apps';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import { playlists } from '../data/videos';
import { MUSIC_TRACKS, mediaPlayerEngine } from '../lib/music';
import { scopes, searchRows, type Column, type SearchRequest, type SearchRow } from '../lib/search';
import { XpFlag } from '../components/XpFlag';
import type { AppId, RecycleItem } from '../types/os';
import './SearchCompanion.css';

interface SearchCompanionProps {
  onOpenApp: (id: AppId, props?: Record<string, unknown>) => void;
  onClose: () => void;
  recycleItems: RecycleItem[];
}

const columns: Record<Column, string> = { name: 'Name', folder: 'In Folder', size: 'Size', type: 'Type' };
const searchKey = 'portfolio_xp_search_v1';
const defaults = { character: true, matchCase: false, includeFolders: true, favorites: [] as SearchRequest[] };
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(searchKey) ?? '{}');
    return { ...defaults, ...saved } as typeof defaults;
  } catch {
    return defaults;
  }
}

function title(request: SearchRequest) {
  return (request.folder ?? scopes[request.scope]) + (request.query ? ' — ' + request.query : '');
}

export function SearchCompanion({ onOpenApp, onClose, recycleItems }: SearchCompanionProps) {
  const [pane, setPane] = useState<'search' | 'folders' | 'preferences' | 'hidden'>('search');
  const [history, setHistory] = useState<SearchRequest[]>([]);
  const current = history.at(-1);
  const [query, setQuery] = useState('');
  const [address, setAddress] = useState('Search Results');
  const [options, setOptions] = useState(loadOptions);
  const [column, setColumn] = useState<Column>('name');
  const [descending, setDescending] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { localStorage.setItem(searchKey, JSON.stringify(options)); } catch { /* session only */ }
  }, [options]);

  const catalog = useMemo<SearchRow[]>(() => {
    const apps: SearchRow[] = Object.values(APP_REGISTRY)
      .filter((a) => (a.showInAllPrograms || a.id === 'run') && a.id !== 'search')
      .map((a) => ({
        id: `app-${a.id}`,
        name: a.title, group: 'projects' as const, keywords: a.aliases.join(' '),
        folder: 'C:\\Program Files',
        size: 'Application',
        type: 'Program',
        icon: a.icon,
        action: () => onOpenApp(a.id),
      }));

    const projects: SearchRow[] = PORTFOLIO_PROJECTS.map((p) => ({
      id: `proj-${p.slug}`,
      name: p.title, group: 'projects', keywords: [p.slug, ...p.tech].join(' '),
      folder: `D:\\Portfolio\\${p.category}`,
      size: `${p.slides.length} items`,
      type: 'Project Case Study',
      icon: APP_REGISTRY.projects.icon,
      action: () => onOpenApp('projects', { slug: p.slug }),
    }));

    const wallpapers: SearchRow[] = XP_WALLPAPERS.map((w, idx) => ({
      id: `wp-${w.id}`,
      name: `${w.name}.jpg`,
      folder: 'C:\\WINDOWS\\Web\\Wallpaper',
      size: '64 KB',
      type: 'JPEG Image', group: 'media', keywords: w.src.split('/').pop(),
      icon: '/xp/icons/my-pictures.png',
      action: () => onOpenApp('image-viewer', { initialIndex: idx }),
    }));

    const music: SearchRow[] = MUSIC_TRACKS.map((m, index) => ({
      id: `mus-${m.id}`,
      name: `${m.title}.mp3`,
      folder: 'C:\\My Music',
      size: `${Math.round(m.durationSec)}s`,
      type: 'Audio Track', group: 'media', keywords: m.artist + ' ' + m.album,
      icon: '/xp/icons/my-music.png',
      action: () => { onOpenApp('media-player'); mediaPlayerEngine.selectTrack(index); },
    }));

    const videos: SearchRow[] = PORTFOLIO_PROJECTS.filter(p => p.demoVideoUrl).map(p => ({
      id: 'video-' + p.slug, name: p.slug + '-demo.mp4', keywords: p.title,
      folder: 'D:\\Portfolio\\Videos', size: '—', type: 'Video', group: 'media',
      icon: '/xp/icons/video.png', action: () => onOpenApp('projects', { slug: p.slug }),
    }));

    const docs: SearchRow[] = [
      { group: 'docs', id: 'doc-about', name: 'About_Me.doc', folder: 'C:\\Shared Documents', size: '18 KB', type: 'Bio Document', icon: '/xp/icons/users.png', action: () => onOpenApp('about') },
      { group: 'docs', id: 'doc-resume', name: `${PORTFOLIO.fullName.replace(/\s+/g, '_')}_Resume.pdf`, folder: 'C:\\Shared Documents', size: '124 KB', type: 'Resume PDF', icon: '/xp/icons/checklist.png', action: () => onOpenApp('resume') },
      { group: 'docs', id: 'doc-notes', name: 'Scratch_Notes.txt', folder: 'C:\\My Documents', size: '4 KB', type: 'Text Document', icon: '/xp/icons/notepad-xp.png', action: () => onOpenApp('notepad') },
      ...recycleItems.map((r) => ({
        id: `rb-${r.id}`,
        name: r.name,
        folder: 'Recycle Bin',
        size: r.size,
        type: r.type, group: 'docs' as const,
        icon: r.icon,
        action: () => onOpenApp('recycle'),
      })),
    ];

    const streams = Object.entries(playlists).flatMap(([category, clips]) =>
      clips.map((clip): SearchRow => ({
        id: 'youtube-' + clip.id, name: clip.title, group: 'media', folder: 'My Videos\\' + category,
        size: '—', type: 'YouTube Video', icon: '/xp/icons/youtube-xp.png',
        action: () => {
          mediaPlayerEngine.pause();
          onOpenApp('media-player', { videoId: clip.id, playRequest: Date.now() });
        },
      })));
    return [...apps, ...projects, ...wallpapers, ...music, ...videos, ...streams, ...docs];
  }, [onOpenApp, recycleItems]);

  const folders = [...new Set(catalog.map(item => item.folder))].sort();
  const results = current ? searchRows(catalog, current, options.matchCase, options.includeFolders, column, descending) : [];
  const selected = results.find(row => row.id === selectedId);
  const isFavorite = current && options.favorites.some(item => title(item) === title(current));

  function show(request?: SearchRequest, nextPane: 'search' | 'folders' = 'search') {
    setPane(nextPane);
    setQuery(request?.query ?? '');
    setAddress(request?.folder ?? 'Search Results');
    setSelectedId('');
    if (list.current) list.current.scrollTop = 0;
    if (nextPane === 'search') requestAnimationFrame(() => input.current?.focus());
  }

  function run(request: SearchRequest, nextPane: 'search' | 'folders' = 'search') {
    if (!current || title(current) !== title(request)) setHistory(prev => [...prev, request]);
    show(request, nextPane);
  }

  function reset() {
    setHistory([]);
    show();
  }

  function back() {
    if (pane !== 'search') { setPane('search'); return; }
    setHistory(prev => prev.slice(0, -1));
    show(history.at(-2));
  }

  function go() {
    const value = address.trim().replace(/\\+$/, '');
    if (!value || /^search results$/i.test(value)) {
      run({ scope: current?.scope ?? 'all', query: query.trim() });
      return;
    }
    const folder = folders.find(item => item.toLowerCase() === value.toLowerCase());
    if (folder) return run({ scope: 'all', query: '', folder }, 'folders');
    const exact = catalog.find(row => (row.folder + '\\' + row.name).toLowerCase() === value.toLowerCase());
    if (exact) return exact.action();
    const app = resolveAppAlias(value);
    if (app && app !== 'app-properties') return app === 'search' ? reset() : onOpenApp(app);
    if (/^https?:\/\//i.test(value)) return onOpenApp('internet-explorer', { url: value });
    run({ scope: 'all', query: value });
  }

  function webSearch() {
    onOpenApp('internet-explorer', { url: query.trim() ? 'ie://search?q=' + encodeURIComponent(query.trim()) : 'ie://home' });
  }

  function find() {
    setPane('search');
    requestAnimationFrame(() => input.current?.select());
  }

  function sort(key: Column) {
    setDescending(key === column && !descending);
    setColumn(key);
  }

  const toggleCharacter = () => setOptions({ ...options, character: !options.character });
  const preferences = () => setPane('preferences');
  const help = () => onOpenApp('help');
  const open = selected?.action;
  const showFolders = () => setPane(pane === 'folders' ? 'search' : 'folders');
  const toggleSearch = () => pane === 'search' ? setPane('hidden') : find();

  return (
    <div className="xp-search" onKeyDown={e => {
      if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); find(); }
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    }}>
      <AppMenu menus={{
        File: [
          { label: 'New Search', run: reset },
          { label: 'Open', run: open },
          { label: 'Open Containing Folder', run: selected && (() => run({ scope: 'all', folder: selected.folder, query: '' }, 'folders')) },
          { label: 'Close', run: onClose },
        ],
        Edit: [
          { label: 'Find…', run: find },
          { label: 'Clear Search', run: reset },
          { label: 'Select First Result', run: results.length ? () => list.current?.querySelector<HTMLElement>('tbody tr')?.focus() : undefined },
        ],
        View: [
          { label: 'Search Companion', checked: pane === 'search', run: toggleSearch },
          { label: 'Folders', checked: pane === 'folders', run: showFolders },
          ...Object.entries(columns).map(([key, label]) => ({ label: 'Sort by ' + label, checked: column === key, run: () => sort(key as Column) })),
        ],
        Favorites: [
          { label: isFavorite ? 'Remove from Favorites' : 'Add to Favorites', run: current && (() => {
            const favorites = isFavorite ? options.favorites.filter(item => title(item) !== title(current)) : [current, ...options.favorites];
            setOptions({ ...options, favorites });
          }) },
          ...options.favorites.map(item => ({ label: title(item), run: () => run(item) })),
          { label: 'My Projects', run: () => onOpenApp('projects') },
          { label: 'My Resume', run: () => onOpenApp('resume') },
        ],
        Tools: [
          { label: 'Search the Internet', run: webSearch },
          { label: 'Change preferences', run: preferences },
          { label: 'Animated character', checked: options.character, run: toggleCharacter },
        ],
        Help: [{ label: 'Help and Support', run: help }],
      }} />
      <div className="search-flag"><XpFlag size={16} shadow={false} /></div>

      <div className="xp-toolbar">
        <button className="xp-tb-action" disabled={!current && pane === 'search'} onClick={back}>
          <img src="/xp/icons/go.png" alt="" style={{ transform: 'scaleX(-1)' }} />Back
        </button>
        <div className="xp-tb-sep" />
        <button className="xp-tb-action" aria-pressed={pane === 'search'} onClick={toggleSearch}>
          <img src="/xp/icons/search.png" alt="" />Search
        </button>
        <button className="xp-tb-action" aria-pressed={pane === 'folders'} onClick={showFolders}>
          <img src="/xp/icons/folder.png" alt="" />Folders
        </button>
        <button className="xp-tb-action" disabled={!open} onClick={open}>
          <img src="/xp/icons/folder-open.png" alt="" />Open
        </button>
      </div>

      <form className="xp-addressbar" onSubmit={e => { e.preventDefault(); go(); }}>
        <label className="xp-address-label" htmlFor="search-address">Address</label>
        <div className="xp-address-input-wrap">
          <img src="/xp/icons/search.png" alt="" />
          <input className="xp-address-input" id="search-address" value={address} onFocus={e => e.target.select()}
            onChange={e => setAddress(e.target.value)} title="Enter a folder, application, web address, or search term" />
        </div>
        <button type="submit" className="xp-tb-action"><img src="/xp/icons/go.png" alt="" />Go</button>
      </form>

      <div className="search-workspace">
        {pane !== 'hidden' && <aside className={'search-side ' + pane}>
          <div className="search-side-title">
            {pane === 'folders' ? 'Folders' : pane === 'preferences' ? 'Search Preferences' : 'Search Companion'}
            <button aria-label="Hide sidebar" onClick={() => setPane('hidden')}>×</button>
          </div>
          {pane === 'folders' ? <div className="search-folders">
            <button onClick={() => onOpenApp('computer')}><img src="/xp/icons/computer.png" alt="" />My Computer</button>
            {folders.map(folder => <button key={folder} aria-pressed={folder === current?.folder}
              onClick={() => run({ scope: 'all', folder, query: '' }, 'folders')}>
              <img src="/xp/icons/folder.png" alt="" />{folder}
            </button>)}
          </div> : <div className="search-helper">
            <div className={'search-bubble' + (options.character ? ' with-fox' : '')}>
              {pane === 'preferences' ? <>
                <strong>Change search preferences</strong>
                {([['character', 'Show animated character'], ['matchCase', 'Match case'], ['includeFolders', 'Search in folder names']] as const)
                  .map(([key, label]) => <label key={key}>
                    <input type="checkbox" checked={options[key]} onChange={() => setOptions({ ...options, [key]: !options[key] })} />{label}
                  </label>)}
                <button className="xp-btn" onClick={find}>Done</button>
              </> : <>
                <strong>{current ? current.folder ?? scopes[current.scope] : 'What do you want to search for?'}</strong>
                <form onSubmit={e => {
                  e.preventDefault();
                  run({ scope: current?.scope ?? 'all', folder: current?.folder, query: query.trim() });
                }}>
                  <label htmlFor="xp-search-q">{current ? 'All or part of the file name:' : 'Search all files and folders:'}</label>
                  <input id="xp-search-q" className="xp-input" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Name, app, or file type" />
                  <div>
                    {current && <button type="button" className="xp-btn" onClick={reset}>New Search</button>}
                    <button type="submit" className="xp-btn default">Search</button>
                  </div>
                </form>
                {!current && <>
                  {(Object.keys(scopes) as Array<keyof typeof scopes>).map(scope => (
                    <button className="search-link" key={scope} onClick={() => run({ scope, query: query.trim() })}>
                      <img src="/xp/icons/go.png" alt="" />{scopes[scope]}
                    </button>
                  ))}
                  <button className="search-link" onClick={help}><img src="/xp/icons/help.png" alt="" />Information in Help and Support Center</button>
                </>}
                <span>You may also want to...</span>
                <button className="search-link" onClick={webSearch}><img src="/xp/icons/search.png" alt="" />Search the Internet</button>
                <button className="search-link" onClick={preferences}><img src="/xp/icons/display.png" alt="" />Change preferences</button>
                <button className="search-link" onClick={toggleCharacter}>
                  <img src="/xp/icons/users.png" alt="" />{options.character ? 'Turn off animated character' : 'Show animated character'}
                </button>
              </>}
            </div>
            {options.character && <SearchFoxCompanion active={!!current} size={80} />}
          </div>}
        </aside>}

        <div className="search-list" ref={list}>
          <table aria-label="Search results">
            <thead><tr>
              {(Object.keys(columns) as Column[]).map(key => (
                <th key={key} aria-sort={column !== key ? 'none' : descending ? 'descending' : 'ascending'}>
                  <button onClick={() => sort(key)}>{columns[key]}{column === key && (descending ? ' ▾' : ' ▴')}</button>
                </th>
              ))}
            </tr></thead>
            <tbody>
              {!results.length && <tr><td colSpan={4} className="search-empty">
                {current ? <>No results for “{current.query}”. Try another name or start a new search.</> :
                  <>Enter a name or choose a category in <button onClick={find}>Search Companion</button>.</>}
              </td></tr>}
              {results.map(row => <tr key={row.id} tabIndex={0} aria-selected={selectedId === row.id}
                onFocus={() => setSelectedId(row.id)} onClick={e => {
                  setSelectedId(row.id);
                  if (e.detail === 1 && window.matchMedia('(pointer: coarse)').matches) row.action();
                }}
                onDoubleClick={row.action}
                onKeyDown={e => {
                  if (e.key === 'Enter') { e.preventDefault(); row.action(); }
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const next = e.key === 'ArrowDown' ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling;
                    if (next instanceof HTMLElement) next.focus();
                  }
                }}>
                <td><img src={row.icon} alt="" />{row.name}</td>
                <td>{row.folder}</td><td>{row.size}</td><td>{row.type}</td>
              </tr>)}
            </tbody>
          </table>
          {!current && <img className="search-watermark" src="/xp/icons/search.png" alt="" />}
        </div>
      </div>
      <div className="xp-statusbar">
        <span role="status">{current ? `${results.length} item(s) found` : 'Ready'}</span>
        <span>{selected ? selected.name : current ? 'Double-click or press Enter to open' : 'Search Companion'}</span>
      </div>
    </div>
  );
}
