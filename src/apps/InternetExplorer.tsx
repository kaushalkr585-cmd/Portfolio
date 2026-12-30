import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { xpSound } from '../lib/sound';
import { XpFlag } from '../components/XpFlag';

type ViewMode = 'auto' | 'frame' | 'lite';
type SidePanel = 'none' | 'favorites' | 'history' | 'search';
type HomeSearchTab = 'web' | 'youtube' | 'url';

interface Bookmark {
  title: string;
  url: string;
  icon: string;
  mode?: ViewMode;
}

interface HistoryEntry {
  url: string;
  title: string;
  mode: ViewMode;
  time: string;
}

interface SearchWikiItem {
  title: string;
  snippet: string;
  url: string;
}

interface SearchHnItem {
  title: string;
  url: string;
  author: string;
  points: number;
  comments: number;
}

interface YtVideo {
  id: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  thumbnail: string;
}

const DEFAULT_BOOKMARKS: Bookmark[] = [
  { title: 'MSN', url: 'ie://home', icon: '/xp/icons/home.png', mode: 'auto' },
  { title: 'Search', url: 'ie://search?q=Windows+XP', icon: '/xp/icons/search.png', mode: 'auto' },
  { title: 'YouTube', url: 'ie://youtube?q=windows+xp+tour', icon: '/xp/icons/youtube-xp.png', mode: 'auto' },
  { title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Windows_XP', icon: '/xp/icons/globe.png', mode: 'lite' },
  { title: 'Hacker News', url: 'https://news.ycombinator.com/', icon: '/xp/icons/doc.png', mode: 'lite' },
  { title: 'Ragvion', url: 'https://ragvion.in/', icon: '/xp/icons/web-page.png', mode: 'auto' },
  { title: 'Nexarion', url: 'https://nexarion-4yio.onrender.com/', icon: '/xp/icons/web-page.png', mode: 'auto' },
  { title: 'Editing', url: 'https://editing-portfolio-client.vercel.app/', icon: '/xp/icons/video.png', mode: 'auto' },
  { title: 'CERN', url: 'https://info.cern.ch/', icon: '/xp/icons/web-page.png', mode: 'frame' },
  { title: 'Maps', url: 'https://www.openstreetmap.org/export/embed.html?bbox=-0.2%2C51.48%2C0.02%2C51.55&layer=mapnik', icon: '/xp/icons/net-globe.png', mode: 'frame' },
];

const FAVORITES_KEY = 'portfolio_xp_ie6_favorites_v4';
const HOMEPAGE_KEY = 'portfolio_xp_ie6_homepage_v1';

function extractYouTubeId(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\.|^m\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return parts[1];
      }
    }
  } catch {
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw.trim())) return raw.trim();
  }
  return null;
}

function getIeQuery(url: string): string {
  try {
    const parsed = new URL(url.replace(/^ie:\/\//, 'http://ie.local/'));
    return parsed.searchParams.get('q') || '';
  } catch {
    return '';
  }
}

function normalizeUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return 'ie://home';
  if (s.toLowerCase().startsWith('ie://')) return s;
  const ytId = extractYouTubeId(s);
  if (ytId && !/^https?:\/\//i.test(s)) return `https://www.youtube.com/watch?v=${ytId}`;
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      if ((u.hostname === 'google.com' || u.hostname === 'www.google.com') && u.pathname.startsWith('/search')) {
        const q = u.searchParams.get('q');
        if (q) return `ie://search?q=${encodeURIComponent(q)}`;
      }
      if ((u.hostname === 'youtube.com' || u.hostname === 'www.youtube.com') && u.pathname.startsWith('/results')) {
        const q = u.searchParams.get('search_query');
        if (q) return `ie://youtube?q=${encodeURIComponent(q)}`;
      }
    } catch {
      // ignore
    }
    return s;
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(s)) return `https://${s}`;
  return `ie://search?q=${encodeURIComponent(s)}`;
}

const EMBED_ALLOW_HINTS = ['info.cern.ch', 'openstreetmap.org'];

function decideBaseMode(url: string, pref: ViewMode): 'internal-home' | 'internal-search' | 'internal-yt' | 'yt-embed' | 'frame' | 'lite' {
  const lower = url.toLowerCase();
  if (lower === 'ie://home' || lower === 'about:blank') return 'internal-home';
  if (lower.startsWith('ie://search')) return 'internal-search';
  if (lower.startsWith('ie://youtube')) return 'internal-yt';
  if (extractYouTubeId(url)) return 'yt-embed';
  if (pref === 'frame') return 'frame';
  if (pref === 'lite') return 'lite';
  try {
    const h = new URL(url).hostname.toLowerCase();
    if (EMBED_ALLOW_HINTS.some((d) => h === d || h.endsWith(`.${d}`))) return 'frame';
  } catch {
    return 'lite';
  }
  return 'lite';
}

function loadFavorites(): Bookmark[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (raw) return JSON.parse(raw) as Bookmark[];
  } catch {
    // ignore
  }
  return DEFAULT_BOOKMARKS;
}

function loadHomePage(): string {
  try {
    return localStorage.getItem(HOMEPAGE_KEY) || 'ie://home';
  } catch {
    return 'ie://home';
  }
}

/** Authentic IE6 bevelled vertical drag gripper bar */
const IeGrip: React.FC = () => (
  <span
    aria-hidden="true"
    style={{
      display: 'inline-block',
      width: 3,
      height: 'calc(100% - 6px)',
      minHeight: 16,
      margin: '0 3px 0 2px',
      borderLeft: '1px solid #ffffff',
      borderRight: '1px solid #aca899',
      background: '#e5e2d5',
      flexShrink: 0,
    }}
  />
);

/** Crisp classic IE6 toolbar icons */
const IconBack: React.FC<{ disabled?: boolean }> = ({ disabled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ie6BackG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={disabled ? '#d6d4cd' : '#96eb7d'} />
        <stop offset="55%" stopColor={disabled ? '#b6b4ad' : '#40b034'} />
        <stop offset="100%" stopColor={disabled ? '#98968f' : '#24751c'} />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9.6" fill="url(#ie6BackG)" stroke={disabled ? '#7d7b74' : '#1b5816'} strokeWidth="1.2" />
    <path d="M13 7l-5.5 5L13 17v-3.2h4v-3.6h-4V7z" fill="#fff" />
  </svg>
);

const IconForward: React.FC<{ disabled?: boolean }> = ({ disabled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ie6FwdG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={disabled ? '#d6d4cd' : '#96eb7d'} />
        <stop offset="55%" stopColor={disabled ? '#b6b4ad' : '#40b034'} />
        <stop offset="100%" stopColor={disabled ? '#98968f' : '#24751c'} />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9.6" fill="url(#ie6FwdG)" stroke={disabled ? '#7d7b74' : '#1b5816'} strokeWidth="1.2" />
    <path d="M11 7l5.5 5L11 17v-3.2H7v-3.6h4V7z" fill="#fff" />
  </svg>
);

const IconStop: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="3" width="13" height="17" rx="1" fill="#fff" stroke="#7f9db9" strokeWidth="1.1" />
    <path d="M6.5 7h8M6.5 10h6M6.5 13h4" stroke="#b0c4de" strokeWidth="1.2" />
    <circle cx="15.5" cy="15.5" r="5.5" fill="#d93b2b" stroke="#7e160d" strokeWidth="1" />
    <path d="M13.2 13.2l4.6 4.6M17.8 13.2l-4.6 4.6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

const IconRefresh: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="3" width="14" height="17" rx="1" fill="#fff" stroke="#7f9db9" strokeWidth="1.1" />
    <path d="M7.5 11.5a4.5 4.5 0 0 1 7.6-2.8" fill="none" stroke="#2d8f28" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M15.8 6.4l.4 3.5-3.4-.6z" fill="#2d8f28" />
    <path d="M14.5 13.5a4.5 4.5 0 0 1-7.6 2.8" fill="none" stroke="#2d8f28" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M6.2 18.6l-.4-3.5 3.4.6z" fill="#2d8f28" />
  </svg>
);

const IconPrint: React.FC = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="6" y="3" width="12" height="6" fill="#fff" stroke="#666" strokeWidth="1.2" />
    <rect x="3" y="9" width="18" height="8" rx="1.5" fill="#d4d0c8" stroke="#555" strokeWidth="1.2" />
    <rect x="6" y="14" width="12" height="7" fill="#fff" stroke="#666" strokeWidth="1.2" />
    <circle cx="17.5" cy="11.8" r="1" fill="#2e9b2e" />
  </svg>
);

const IconGoArrow: React.FC = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 17,
      height: 17,
      borderRadius: 2,
      background: 'linear-gradient(180deg, #8ae66e 0%, #3ca82c 55%, #237419 100%)',
      border: '1px solid #1b5c14',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
    }}
  >
    <svg width="11" height="11" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h8M8 4l4 4-4 4" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

interface IE6Props {
  initialUrl?: string;
  onTitleChange?: (title: string) => void;
  onClose: () => void;
}

export const InternetExplorer: React.FC<IE6Props> = ({ initialUrl, onTitleChange, onClose }) => {
  const [homePage, setHomePage] = useState<string>(loadHomePage);
  const startUrl = initialUrl || homePage || 'ie://home';
  const [navStack, setNavStack] = useState<string[]>([startUrl]);
  const [navIdx, setNavIdx] = useState(0);
  const [addrInput, setAddrInput] = useState(startUrl);
  const [modePref, setModePref] = useState<ViewMode>('auto');
  const [resolvedEngine, setResolvedEngine] = useState<'internal-home' | 'internal-search' | 'internal-yt' | 'yt-embed' | 'frame' | 'lite'>(() =>
    decideBaseMode(startUrl, 'auto'),
  );
  const [sidePanel, setSidePanel] = useState<SidePanel>('none');
  const [showLinksBar, setShowLinksBar] = useState(true);
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [favorites, setFavorites] = useState<Bookmark[]>(loadFavorites);
  const [history, setHistory] = useState<HistoryEntry[]>(() => [
    { url: startUrl, title: 'MSN Start Page', mode: 'auto', time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) },
  ]);
  const [todayLabel] = useState(() => new Date().toDateString());
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Done');
  const [hoverUrl, setHoverUrl] = useState('');
  const [infoBar, setInfoBar] = useState<{ text: string; actionLabel?: string; onAction?: () => void } | null>(null);
  const [liteHtml, setLiteHtml] = useState('');
  const [liteSource, setLiteSource] = useState('');
  const [pageTitle, setPageTitle] = useState('MSN Start Page');
  const [textZoom, setTextZoom] = useState<number>(100);
  const [openMenu, setOpenMenu] = useState<'file' | 'edit' | 'view' | 'favorites' | 'tools' | 'help' | null>(null);
  const [showSource, setShowSource] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [optionsHomeInput, setOptionsHomeInput] = useState(homePage);
  const [showFind, setShowFind] = useState(false);
  const [findText, setFindText] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [homeTab, setHomeTab] = useState<HomeSearchTab>('web');
  const [ytInput, setYtInput] = useState('windows xp tour');
  const [searchResults, setSearchResults] = useState<{ q: string; wiki: SearchWikiItem[]; hn: SearchHnItem[]; videos: YtVideo[]; err?: string }>({
    q: '',
    wiki: [],
    hn: [],
    videos: [],
  });
  const [ytResults, setYtResults] = useState<{ q: string; videos: YtVideo[]; err?: string }>({ q: '', videos: [] });
  const [activeYtPlayerId, setActiveYtPlayerId] = useState<string | null>(null);
  const [addrDd, setAddrDd] = useState<'none' | 'recent' | 'back' | 'forward'>('none');
  const [frameKey, setFrameKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const liteFrameRef = useRef<HTMLIFrameElement | null>(null);

  const currentUrl = navStack[navIdx];
  const activeYtId = extractYouTubeId(currentUrl);
  const isLocalZone = resolvedEngine === 'internal-home' || resolvedEngine === 'internal-search' || resolvedEngine === 'internal-yt';

  const updateTitle = (t: string) => {
    setPageTitle(t);
    onTitleChange?.(`${t} - Microsoft Internet Explorer`);
  };

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const navigate = (raw: string, overridePref?: ViewMode) => {
    const normalized = normalizeUrl(raw);
    const nextPref = overridePref ?? modePref;
    if (overridePref) setModePref(overridePref);
    setAddrDd('none');
    setOpenMenu(null);
    setHoverUrl('');
    setAddrInput(normalized);

    if (normalized === currentUrl) {
      setFrameKey((k) => k + 1);
      return;
    }
    const nextStack = navStack.slice(0, navIdx + 1);
    nextStack.push(normalized);
    setNavStack(nextStack);
    setNavIdx(nextStack.length - 1);
    setHistory((h) => [
      { url: normalized, title: normalized, mode: nextPref, time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) },
      ...h.filter((item) => item.url !== normalized).slice(0, 39),
    ]);
    xpSound.play('menu', 0.35);
  };

  // Listen to our sandboxed IE6 bridge inside Lite Reader iframes (strictly verifying window source + protocol)
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (!ev.data || ev.data.__ie6 !== true) return;
      if (liteFrameRef.current && ev.source !== liteFrameRef.current.contentWindow) return;
      const msg = ev.data as { type?: string; url?: string };
      if (msg.type === 'hover') {
        setHoverUrl(typeof msg.url === 'string' && /^https?:\/\//i.test(msg.url) ? msg.url : '');
      } else if (msg.type === 'nav' && typeof msg.url === 'string' && /^https?:\/\//i.test(msg.url)) {
        navigate(msg.url);
      } else if (msg.type === 'post-blocked' && typeof msg.url === 'string' && /^https?:\/\//i.test(msg.url)) {
        const target = msg.url;
        setInfoBar({
          text: 'POST form submissions require a full browser session for security.',
          actionLabel: 'Open in Edge/Chrome ↗',
          onAction: () => window.open(target, '_blank', 'noopener,noreferrer'),
        });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  });

  const runWebSearch = async (q: string) => {
    if (!q.trim()) return;
    setResolvedEngine('internal-search');
    setLoading(true);
    setProgress(35);
    setStatusText(`Searching for "${q}"...`);
    updateTitle(`${q} - Microsoft Internet Explorer Search`);
    setSearchInput(q);
    try {
      const [webRes, ytRes] = await Promise.all([
        fetch(`/api/search?q=${encodeURIComponent(q)}`),
        fetch(`/api/yt-search?q=${encodeURIComponent(q)}`),
      ]);
      const webJson = (await webRes.json()) as { wiki?: SearchWikiItem[]; hn?: SearchHnItem[]; error?: string };
      const ytJson = (await ytRes.json()) as { videos?: YtVideo[]; error?: string };
      setSearchResults({
        q,
        wiki: webJson.wiki || [],
        hn: webJson.hn || [],
        videos: (ytJson.videos || []).slice(0, 4),
        err: webJson.error,
      });
      setStatusText('Done');
    } catch (err) {
      setSearchResults({ q, wiki: [], hn: [], videos: [], err: err instanceof Error ? err.message : 'Search failed' });
      setStatusText('Search error');
    } finally {
      setProgress(100);
      setLoading(false);
      setTimeout(() => setProgress(0), 280);
    }
  };

  const runYouTubeSearch = async (q: string) => {
    if (!q.trim()) return;
    setResolvedEngine('internal-yt');
    setLoading(true);
    setProgress(40);
    setStatusText(`Searching YouTube for "${q}"...`);
    updateTitle(`YouTube - ${q}`);
    setYtInput(q);
    try {
      const res = await fetch(`/api/yt-search?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { ok?: boolean; videos?: YtVideo[]; error?: string };
      setYtResults({ q, videos: data.videos || [], err: data.error });
      if ((data.videos || []).length > 0 && !activeYtPlayerId) {
        setActiveYtPlayerId(data.videos![0].id);
      }
      setStatusText('Done');
    } catch (err) {
      setYtResults({ q, videos: [], err: err instanceof Error ? err.message : 'YouTube search failed' });
      setStatusText('YouTube error');
    } finally {
      setProgress(100);
      setLoading(false);
      setTimeout(() => setProgress(0), 280);
    }
  };

  const makeErrorHtml = (url: string, reason: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
    body { font-family: Tahoma, Arial, sans-serif; color: #000; background: #fff; margin: 36px 44px; font-size: 12px; line-height: 1.5; }
    h1 { font-size: 18px; font-weight: 400; margin: 0 0 12px; display: flex; align-items: center; gap: 10px; }
    hr { border: none; border-top: 1px solid #d4d0c8; margin: 16px 0; }
    ul { padding-left: 20px; margin: 8px 0 14px; }
    li { margin-bottom: 5px; }
    a { color: #0033cc; }
  </style></head><body>
    <h1>&#9432; The page cannot be displayed</h1>
    <p>The page you are looking for is currently unavailable or requires full JavaScript/browser security features not supported inside an embedded IE6 frame.</p>
    <p style="color:#444;">Details: <strong>${reason.replace(/</g, '&lt;')}</strong></p>
    <hr />
    <p>Please try the following:</p>
    <ul>
      <li>Click the <a href="${url.replace(/"/g, '&quot;')}">Refresh</a> link, or try again later.</li>
      <li>Use <strong>Tools &rarr; Compatibility Mode</strong> to switch between Lite Reader and Live Frame.</li>
      <li>If this is an interactive app or login site, open it directly in your browser using the yellow bar above.</li>
    </ul>
    <p style="font-size:11px;color:#555;margin-top:20px;">Cannot find server or DNS Error<br/>Internet Explorer 6.0 SP2</p>
  </body></html>`;

  const loadCurrent = async (url: string, pref: ViewMode) => {
    abortRef.current?.abort();
    const kind = decideBaseMode(url, pref);
    setInfoBar(null);
    setHoverUrl('');

    if (kind === 'internal-home') {
      setResolvedEngine('internal-home');
      setLoading(false);
      setProgress(0);
      setStatusText('Done');
      updateTitle('MSN.com');
      return;
    }
    if (kind === 'internal-search') {
      await runWebSearch(getIeQuery(url) || 'Windows XP');
      return;
    }
    if (kind === 'internal-yt') {
      await runYouTubeSearch(getIeQuery(url) || 'windows xp tour');
      return;
    }
    if (kind === 'yt-embed') {
      setResolvedEngine('yt-embed');
      setLoading(false);
      setProgress(100);
      setStatusText('Done');
      updateTitle('YouTube Video');
      setInfoBar({
        text: 'Playing YouTube video via privacy-enhanced embed.',
        actionLabel: 'Open on YouTube ↗',
        onAction: () => window.open(url, '_blank', 'noopener,noreferrer'),
      });
      setTimeout(() => setProgress(0), 300);
      return;
    }
    if (kind === 'frame') {
      setResolvedEngine('frame');
      setLoading(true);
      setProgress(48);
      setStatusText(`Opening page ${url}...`);
      updateTitle(url.replace(/^https?:\/\//, '').slice(0, 44));
      window.setTimeout(() => {
        setProgress(100);
        setLoading(false);
        setStatusText('Done');
        setTimeout(() => setProgress(0), 280);
      }, 700);
      setInfoBar({
        text: 'Viewing in Live Frame. If the site refuses to connect, switch to Lite Reader or open in a real tab.',
        actionLabel: 'Switch to Lite Reader',
        onAction: () => setModePref('lite'),
      });
      return;
    }

    // Lite Reader + Auto Frame detection
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setProgress(25);
    setStatusText(`Web site found. Waiting for reply... ${url}`);
    setLiteHtml('');
    try {
      const res = await fetch(`/api/browse?meta=1&url=${encodeURIComponent(url)}`, { signal: ac.signal });
      setProgress(76);
      const data = (await res.json()) as {
        ok?: boolean;
        title?: string;
        html?: string;
        source?: string;
        error?: string;
        allowsFraming?: boolean;
        isSpaShell?: boolean;
        url?: string;
      };
      if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);

      // Smart Auto upgrade: if a full JS/SPA site allows iframe embedding, run it natively in Live Frame!
      if (pref === 'auto' && data.allowsFraming && data.isSpaShell) {
        setResolvedEngine('frame');
        updateTitle(data.title || url);
        setLiteSource(data.source || '');
        setProgress(100);
        setStatusText('Done');
        setInfoBar({
          text: 'Running full JavaScript app directly inside IE6 Live Frame.',
          actionLabel: 'Open in New Tab ↗',
          onAction: () => window.open(data.url || url, '_blank', 'noopener,noreferrer'),
        });
        return;
      }

      setResolvedEngine('lite');
      setLiteSource(data.source || '');
      updateTitle(data.title || url);
      setProgress(100);
      setStatusText('Done');

      if (data.isSpaShell) {
        setLiteHtml(
          makeErrorHtml(
            url,
            'This web app relies on client-side JavaScript and sends X-Frame-Options/CSP headers that block embedding inside another webpage.',
          ),
        );
        setInfoBar({
          text: `"${data.title || url}" blocks framing and needs a full JS engine.`,
          actionLabel: 'Open in Edge/Chrome ↗',
          onAction: () => window.open(data.url || url, '_blank', 'noopener,noreferrer'),
        });
      } else {
        setLiteHtml(data.html || '<p>(Empty page)</p>');
        const host = (() => {
          try {
            return new URL(data.url || url).hostname;
          } catch {
            return '';
          }
        })();
        const isGoogle = /(^|\.)google\./i.test(host);
        setInfoBar({
          text: isGoogle
            ? 'Google Search requires a full browser engine. Type keywords directly into the IE6 Address bar to search.'
            : 'Loaded in IE6 Lite Reader (links & GET forms work inside IE6). For logins or heavy JS, open in a real tab.',
          actionLabel: 'Open in Edge/Chrome ↗',
          onAction: () => window.open(data.url || url, '_blank', 'noopener,noreferrer'),
        });
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : 'Unable to load website';
      setResolvedEngine('lite');
      setLiteHtml(makeErrorHtml(url, msg));
      setStatusText('Cannot find server');
      updateTitle('Cannot find server');
      setInfoBar({
        text: 'Could not load this website inside IE6 Lite Reader.',
        actionLabel: 'Open in Edge/Chrome ↗',
        onAction: () => window.open(url, '_blank', 'noopener,noreferrer'),
      });
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 300);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadCurrent(currentUrl, modePref);
    }, 0);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl, modePref, frameKey]);

  const goBack = () => {
    if (navIdx > 0) {
      const i = navIdx - 1;
      setNavIdx(i);
      setAddrInput(navStack[i]);
    }
  };
  const goForward = () => {
    if (navIdx < navStack.length - 1) {
      const i = navIdx + 1;
      setNavIdx(i);
      setAddrInput(navStack[i]);
    }
  };
  const goToHistIndex = (i: number) => {
    setNavIdx(i);
    setAddrInput(navStack[i]);
    setAddrDd('none');
  };
  const stopLoad = () => {
    abortRef.current?.abort();
    setLoading(false);
    setProgress(0);
    setStatusText('Stopped');
  };
  const addFavorite = () => {
    if (favorites.some((f) => f.url === currentUrl)) {
      setInfoBar({ text: `"${pageTitle}" is already in Favorites.` });
      return;
    }
    setFavorites((prev) => [
      ...prev,
      { title: pageTitle.slice(0, 32) || currentUrl, url: currentUrl, icon: '/xp/icons/web-page.png', mode: modePref },
    ]);
    xpSound.play('ding', 0.4);
    setInfoBar({ text: `Added "${pageTitle}" to Favorites.` });
  };
  const removeFavorite = (url: string) => {
    setFavorites((prev) => prev.filter((f) => f.url !== url));
  };
  const saveHomePage = (val: string) => {
    const clean = val.trim() || 'ie://home';
    setHomePage(clean);
    try {
      localStorage.setItem(HOMEPAGE_KEY, clean);
    } catch {
      // ignore
    }
  };

  const focusAddressBar = () => {
    const el = document.getElementById('ie6-address') as HTMLInputElement | null;
    el?.focus();
    el?.select();
  };

  const backList = navStack.slice(0, navIdx).map((u, i) => ({ url: u, idx: i })).reverse().slice(0, 8);
  const fwdList = navStack.slice(navIdx + 1).map((u, i) => ({ url: u, idx: navIdx + 1 + i })).slice(0, 8);

  const tbBtn: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '2px 5px',
    border: '1px solid transparent',
    borderRadius: 2,
    background: 'transparent',
    fontSize: 11,
    color: '#000',
    height: 30,
    flexShrink: 0,
  };

  const zoneLabel = isLocalZone ? 'My Computer' : 'Internet';
  const engineTag =
    resolvedEngine === 'frame' ? 'Live Frame' : resolvedEngine === 'lite' ? 'Lite Reader' : resolvedEngine === 'yt-embed' ? 'Media Embed' : 'Local';

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--xp-window-bg)', position: 'relative', fontFamily: 'Tahoma, Arial, sans-serif' }}
      onClick={() => {
        setOpenMenu(null);
        setAddrDd('none');
      }}
    >
      {/* IE6 Menu Bar + Inset Black Windows Flag Throbber */}
      <div
        className="xp-menubar"
        style={{ background: 'linear-gradient(180deg, #f5f4ea 0%, #eae7d9 100%)', borderBottom: '1px solid #d4d0c8', height: 22, paddingLeft: 1, paddingRight: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <IeGrip />
        {(
          [
            {
              id: 'file',
              label: 'File',
              items: [
                { label: 'Home Page', action: () => navigate(homePage) },
                { label: 'Open Location...', action: focusAddressBar },
                { label: 'Open in Edge/Chrome ↗', action: () => currentUrl.startsWith('http') && window.open(currentUrl, '_blank', 'noopener,noreferrer') },
                { sep: true },
                { label: 'Print...', action: () => window.print() },
                { sep: true },
                { label: 'Close', action: onClose },
              ],
            },
            {
              id: 'edit',
              label: 'Edit',
              items: [
                { label: 'Copy Address', action: () => navigator.clipboard?.writeText(currentUrl).catch(() => {}) },
                { label: 'Select Address', action: focusAddressBar },
                { sep: true },
                { label: 'Find on This Page...', action: () => setShowFind(true) },
              ],
            },
            {
              id: 'view',
              label: 'View',
              items: [
                { label: `${showLinksBar ? '✓ ' : ''}Links Bar`, action: () => setShowLinksBar((v) => !v) },
                { label: `${showStatusBar ? '✓ ' : ''}Status Bar`, action: () => setShowStatusBar((v) => !v) },
                { sep: true },
                { label: 'Search Explorer Bar', action: () => setSidePanel((p) => (p === 'search' ? 'none' : 'search')) },
                { label: 'Favorites Explorer Bar', action: () => setSidePanel((p) => (p === 'favorites' ? 'none' : 'favorites')) },
                { label: 'History Explorer Bar', action: () => setSidePanel((p) => (p === 'history' ? 'none' : 'history')) },
                { sep: true },
                { label: 'Stop', action: () => { setLoading(false); setProgress(0); setStatusText('Stopped'); } },
                { label: 'Refresh', action: () => setFrameKey((k) => k + 1) },
                { sep: true },
                { label: `Text Size: Larger (${textZoom}%)`, action: () => setTextZoom((z) => Math.min(150, z + 15)) },
                { label: 'Text Size: Medium (100%)', action: () => setTextZoom(100) },
                { label: 'Text Size: Smaller', action: () => setTextZoom((z) => Math.max(75, z - 15)) },
                { sep: true },
                { label: 'Source', action: () => setShowSource(true) },
              ],
            },
            {
              id: 'favorites',
              label: 'Favorites',
              items: [
                { label: 'Add to Favorites...', action: addFavorite },
                { label: 'Organize Favorites...', action: () => setSidePanel('favorites') },
                { sep: true },
                ...favorites.slice(0, 10).map((f) => ({ label: f.title, action: () => navigate(f.url, f.mode) })),
              ],
            },
            {
              id: 'tools',
              label: 'Tools',
              items: [
                { label: `${modePref === 'auto' ? '✓ ' : ''}Compatibility: Auto (Recommended)`, action: () => setModePref('auto') },
                { label: `${modePref === 'lite' ? '✓ ' : ''}Compatibility: Lite Reader`, action: () => setModePref('lite') },
                { label: `${modePref === 'frame' ? '✓ ' : ''}Compatibility: Live Frame`, action: () => setModePref('frame') },
                { sep: true },
                { label: 'Open Current Page in Edge/Chrome ↗', action: () => currentUrl.startsWith('http') && window.open(currentUrl, '_blank', 'noopener,noreferrer') },
                { label: 'Clear History', action: () => setHistory([]) },
                { sep: true },
                { label: 'Internet Options...', action: () => { setOptionsHomeInput(homePage); setShowOptions(true); } },
              ],
            },
            {
              id: 'help',
              label: 'Help',
              items: [{ label: 'About Internet Explorer', action: () => setShowAbout(true) }],
            },
          ] as const
        ).map((menu) => (
          <div key={menu.id} style={{ position: 'relative' }}>
            <button
              type="button"
              className={`xp-menu-trigger ${openMenu === menu.id ? 'open' : ''}`}
              onClick={() => setOpenMenu((m) => (m === menu.id ? null : menu.id))}
            >
              {menu.label}
            </button>
            {openMenu === menu.id && (
              <div className="xp-dropdown-menu">
                {menu.items.map((it, idx) =>
                  'sep' in it ? (
                    <div key={idx} className="xp-dropdown-sep" />
                  ) : (
                    <button
                      key={it.label}
                      type="button"
                      className="xp-dropdown-item"
                      onClick={() => {
                        setOpenMenu(null);
                        it.action();
                      }}
                    >
                      {it.label}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        ))}

        {/* Iconic IE6 Black Flag Throbber Box */}
        <div
          title={loading ? 'Loading page...' : 'Microsoft Internet Explorer'}
          style={{
            marginLeft: 'auto',
            width: 38,
            height: 21,
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: '1px solid #808080',
            borderBottom: '1px solid #fff',
          }}
        >
          <div style={{ animation: loading ? 'xp-throb 1s linear infinite' : 'none', display: 'flex' }}>
            <XpFlag size={15} shadow={false} />
          </div>
        </div>
      </div>

      {/* Authentic IE6 Standard Buttons Toolbar */}
      <div
        className="xp-toolbar xp-ie6-toolbar"
        style={{
          gap: 1,
          padding: '2px 4px',
          minHeight: 36,
          background: 'linear-gradient(180deg, #f3f1e6 0%, #e7e3d4 100%)',
          borderTop: '1px solid #fff',
          borderBottom: '1px solid #aca899',
          flexWrap: 'nowrap',
          overflowX: 'auto',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <IeGrip />

        {/* Back + Split History Dropdown */}
        <div style={{ display: 'inline-flex', alignItems: 'center', position: 'relative', flexShrink: 0 }}>
          <button type="button" className="xp-tb-action" style={{ ...tbBtn, paddingRight: 3 }} disabled={navIdx === 0} onClick={goBack} title="Back">
            <IconBack disabled={navIdx === 0} />
            <span style={{ fontWeight: 400 }}>Back</span>
          </button>
          <button
            type="button"
            className="xp-tb-action"
            style={{ ...tbBtn, width: 12, padding: 0, justifyContent: 'center', fontSize: 8 }}
            disabled={backList.length === 0}
            onClick={() => setAddrDd((d) => (d === 'back' ? 'none' : 'back'))}
            aria-label="Back history"
          >
            ▾
          </button>
          {addrDd === 'back' && backList.length > 0 && (
            <div className="xp-dropdown-menu" style={{ top: '100%', left: 0, minWidth: 220 }}>
              {backList.map((item) => (
                <button key={item.idx} type="button" className="xp-dropdown-item" onClick={() => goToHistIndex(item.idx)}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 210, display: 'block' }}>{item.url}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Forward + Split Dropdown */}
        <div style={{ display: 'inline-flex', alignItems: 'center', position: 'relative', flexShrink: 0 }}>
          <button type="button" className="xp-tb-action" style={{ ...tbBtn, paddingRight: 2 }} disabled={navIdx >= navStack.length - 1} onClick={goForward} title="Forward">
            <IconForward disabled={navIdx >= navStack.length - 1} />
          </button>
          <button
            type="button"
            className="xp-tb-action"
            style={{ ...tbBtn, width: 12, padding: 0, justifyContent: 'center', fontSize: 8 }}
            disabled={fwdList.length === 0}
            onClick={() => setAddrDd((d) => (d === 'forward' ? 'none' : 'forward'))}
            aria-label="Forward history"
          >
            ▾
          </button>
          {addrDd === 'forward' && fwdList.length > 0 && (
            <div className="xp-dropdown-menu" style={{ top: '100%', left: 0, minWidth: 220 }}>
              {fwdList.map((item) => (
                <button key={item.idx} type="button" className="xp-dropdown-item" onClick={() => goToHistIndex(item.idx)}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 210, display: 'block' }}>{item.url}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="button" className="xp-tb-action" style={tbBtn} onClick={stopLoad} title="Stop">
          <IconStop />
        </button>
        <button type="button" className="xp-tb-action" style={tbBtn} onClick={() => setFrameKey((k) => k + 1)} title="Refresh">
          <IconRefresh />
        </button>
        <button type="button" className="xp-tb-action" style={tbBtn} onClick={() => navigate(homePage)} title="Home">
          <img src="/xp/icons/home.png" alt="" style={{ width: 20, height: 20 }} />
        </button>

        <div className="xp-tb-sep" style={{ height: 24, margin: '0 3px' }} />

        <button
          type="button"
          className="xp-tb-action"
          style={{ ...tbBtn, background: sidePanel === 'search' ? '#d4d0c8' : undefined, borderColor: sidePanel === 'search' ? '#aca899' : 'transparent' }}
          onClick={() => setSidePanel((p) => (p === 'search' ? 'none' : 'search'))}
          title="Search"
        >
          <img src="/xp/icons/search.png" alt="" style={{ width: 19, height: 19 }} />
          <span>Search</span>
        </button>
        <button
          type="button"
          className="xp-tb-action"
          style={{ ...tbBtn, background: sidePanel === 'favorites' ? '#d4d0c8' : undefined, borderColor: sidePanel === 'favorites' ? '#aca899' : 'transparent' }}
          onClick={() => setSidePanel((p) => (p === 'favorites' ? 'none' : 'favorites'))}
          title="Favorites"
        >
          <img src="/xp/icons/favorites.png" alt="" style={{ width: 19, height: 19 }} />
          <span>Favorites</span>
        </button>
        <button
          type="button"
          className="xp-tb-action"
          style={tbBtn}
          onClick={() => navigate('ie://youtube?q=windows+xp+tour')}
          title="Media / YouTube"
        >
          <img src="/xp/icons/wmp-xp.png" alt="" style={{ width: 19, height: 19 }} />
          <span>Media</span>
        </button>
        <button
          type="button"
          className="xp-tb-action"
          style={{ ...tbBtn, background: sidePanel === 'history' ? '#d4d0c8' : undefined, borderColor: sidePanel === 'history' ? '#aca899' : 'transparent' }}
          onClick={() => setSidePanel((p) => (p === 'history' ? 'none' : 'history'))}
          title="History"
        >
          <img src="/xp/icons/recent-xp.png" alt="" style={{ width: 19, height: 19 }} />
        </button>

        <div className="xp-tb-sep" style={{ height: 24, margin: '0 3px' }} />

        <button
          type="button"
          className="xp-tb-action"
          style={tbBtn}
          title="Mail"
          onClick={() => window.open(`mailto:${PORTFOLIO.email}`, '_self')}
        >
          <img src="/xp/icons/outlook-express.svg" alt="" style={{ width: 19, height: 19 }} />
        </button>
        <button type="button" className="xp-tb-action" style={tbBtn} title="Print" onClick={() => window.print()}>
          <IconPrint />
        </button>
        <button type="button" className="xp-tb-action" style={tbBtn} title="Edit / View Source" onClick={() => setShowSource(true)}>
          <img src="/xp/icons/notepad-xp.png" alt="" style={{ width: 18, height: 18 }} />
        </button>
      </div>

      {/* IE6 Address Bar */}
      <form
        className="xp-addressbar"
        style={{
          height: 26,
          padding: '2px 5px 2px 3px',
          background: 'linear-gradient(180deg, #efede1 0%, #e5e2d5 100%)',
          borderTop: '1px solid #fff',
          borderBottom: '1px solid #aca899',
        }}
        onSubmit={(e) => {
          e.preventDefault();
          navigate(addrInput, 'auto');
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <IeGrip />
        <span className="xp-address-label" style={{ color: '#6b6b63', padding: '0 5px 0 3px', fontSize: 11 }}>Address</span>
        <div
          className="xp-address-input-wrap"
          style={{
            position: 'relative',
            height: 20,
            border: '1px solid #7f9db9',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            minWidth: 0,
            paddingLeft: 4,
          }}
        >
          <img
            src={currentUrl.startsWith('ie://youtube') || activeYtId ? '/xp/icons/youtube-xp.png' : '/xp/icons/ie.png'}
            alt=""
            style={{ width: 14, height: 14, marginRight: 4, flexShrink: 0 }}
          />
          <input
            id="ie6-address"
            name="ie6-address"
            className="xp-address-input"
            value={addrInput}
            onChange={(e) => setAddrInput(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            placeholder="http:// or search keywords..."
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif', background: 'transparent', minWidth: 0 }}
          />
          <button
            type="button"
            onClick={() => setAddrDd((o) => (o === 'recent' ? 'none' : 'recent'))}
            aria-label="Recent URLs"
            style={{
              border: '1px solid #fff',
              borderLeft: '1px solid #b5c7de',
              background: 'linear-gradient(180deg, #dde7f8 0%, #b7ceee 100%)',
              width: 16,
              height: 18,
              padding: 0,
              fontSize: 8,
              color: '#1b3a66',
              flexShrink: 0,
            }}
          >
            ▾
          </button>
          {addrDd === 'recent' && (
            <div style={{ position: 'absolute', left: -1, right: -1, top: '100%', background: '#fff', border: '1px solid #7f9db9', boxShadow: '2px 3px 8px rgba(0,0,0,0.22)', zIndex: 80, maxHeight: 210, overflowY: 'auto' }}>
              {history.length === 0 ? (
                <div style={{ padding: '5px 8px', fontSize: 11, color: '#666' }}>(No recent history)</div>
              ) : (
                history.map((h) => (
                  <button
                    key={h.url}
                    type="button"
                    onClick={() => navigate(h.url, 'auto')}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6, padding: '3px 7px', border: 'none', background: 'none', fontSize: 11, textAlign: 'left' }}
                  >
                    <img src="/xp/icons/web-page.png" alt="" style={{ width: 12, height: 12, flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.url}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        <button
          type="submit"
          className="xp-tb-action"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', height: 21, marginLeft: 3, fontSize: 11, border: '1px solid transparent' }}
        >
          <IconGoArrow />
          <span>Go</span>
        </button>
      </form>

      {/* IE6 Quick Links Bar */}
      {showLinksBar && (
        <div
          className="xp-ie6-links"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            height: 24,
            minHeight: 24,
            padding: '0 6px 0 3px',
            background: 'linear-gradient(180deg, #efede1 0%, #e5e2d5 100%)',
            borderTop: '1px solid #fff',
            borderBottom: '1px solid #aca899',
            fontSize: 11,
            overflowX: 'auto',
            overflowY: 'hidden',
            flexShrink: 0,
          }}
        >
          <IeGrip />
          <span style={{ color: '#6b6b63', margin: '0 4px 0 2px', flexShrink: 0 }}>Links</span>
          {favorites.slice(0, 10).map((b) => (
            <button
              key={b.url}
              type="button"
              onClick={() => navigate(b.url, b.mode)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 3, border: '1px solid transparent', background: 'none', padding: '1px 5px', fontSize: 11, whiteSpace: 'nowrap', borderRadius: 2, height: 18, color: '#000' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#aca899';
                e.currentTarget.style.background = '#f5f4ea';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.background = 'none';
              }}
            >
              <img src={b.icon} alt="" style={{ width: 13, height: 13 }} />
              <span>{b.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Optional Find Bar */}
      {showFind && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 8px', background: '#ece9d8', borderBottom: '1px solid #aca899', fontSize: 11 }}>
          <span>Find:</span>
          <input className="xp-input" style={{ width: 180, height: 20 }} value={findText} onChange={(e) => setFindText(e.target.value)} placeholder="Press Ctrl+F for page search" />
          <span style={{ color: '#555' }}>(Tip: use browser Ctrl+F to highlight text on any loaded page)</span>
          <button type="button" onClick={() => setShowFind(false)} style={{ marginLeft: 'auto', border: 'none', background: 'none', fontSize: 12 }}>×</button>
        </div>
      )}

      {/* Authentic IE6 SP2 Pale-Yellow Information Bar */}
      {infoBar && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '3px 8px', background: '#ffffe1', borderBottom: '1px solid #808080', fontSize: 11, color: '#000', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <img src="/xp/icons/info.png" alt="" style={{ width: 14, height: 14, flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{infoBar.text}</span>
            {infoBar.actionLabel && infoBar.onAction && (
              <button
                type="button"
                onClick={infoBar.onAction}
                style={{ background: 'none', border: 'none', padding: 0, color: '#0033cc', textDecoration: 'underline', fontSize: 11, fontWeight: 700, flexShrink: 0 }}
              >
                {infoBar.actionLabel}
              </button>
            )}
          </div>
          <button type="button" onClick={() => setInfoBar(null)} style={{ border: 'none', background: 'none', fontSize: 12, padding: '0 4px', flexShrink: 0 }}>×</button>
        </div>
      )}

      {/* Main Content Area (Optional Explorer Sidebar + Viewport) */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden', background: '#fff', borderTop: '1px solid #808080' }}>
        {sidePanel !== 'none' && (
          <aside style={{ width: 214, flexShrink: 0, borderRight: '4px solid #ece9d8', outline: '1px solid #aca899', background: '#fff', display: 'flex', flexDirection: 'column' }}>
            <div style={{ background: 'linear-gradient(180deg, #f3f1e6 0%, #e1ded0 100%)', borderBottom: '1px solid #aca899', padding: '4px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: 11 }}>
              <span style={{ textTransform: 'capitalize' }}>{sidePanel}</span>
              <button type="button" onClick={() => setSidePanel('none')} style={{ border: 'none', background: 'none', fontSize: 13, padding: 0, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {sidePanel === 'favorites' && (
                <>
                  <button type="button" className="xp-btn" style={{ marginBottom: 6 }} onClick={addFavorite}>Add Current Page...</button>
                  {favorites.map((f) => (
                    <div key={f.url} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <button type="button" onClick={() => navigate(f.url, f.mode)} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'none', padding: '3px 4px', fontSize: 11, textAlign: 'left' }}>
                        <img src={f.icon} alt="" style={{ width: 14, height: 14, flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.title}</span>
                      </button>
                      <button type="button" title="Remove favorite" onClick={() => removeFavorite(f.url)} style={{ border: 'none', background: 'none', color: '#888', fontSize: 11, padding: '0 4px' }}>×</button>
                    </div>
                  ))}
                </>
              )}
              {sidePanel === 'history' && (
                <>
                  <button type="button" className="xp-btn" style={{ marginBottom: 6 }} onClick={() => setHistory([])}>Clear History</button>
                  {history.map((h) => (
                    <button key={`${h.url}-${h.time}`} type="button" onClick={() => navigate(h.url, 'auto')} style={{ display: 'flex', flexDirection: 'column', border: 'none', background: 'none', padding: '4px 4px', fontSize: 11, textAlign: 'left', borderBottom: '1px solid #ececec' }}>
                      <span style={{ fontWeight: 700, color: '#003399', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>{h.url}</span>
                      <span style={{ fontSize: 10, color: '#6b7280' }}>{h.time}</span>
                    </button>
                  ))}
                </>
              )}
              {sidePanel === 'search' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchInput.trim()) navigate(`ie://search?q=${encodeURIComponent(searchInput.trim())}`);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 7 }}
                >
                  <label htmlFor="ie6-side-search" style={{ fontSize: 11, fontWeight: 700 }}>Search the Internet:</label>
                  <input id="ie6-side-search" name="ie6-side-search" className="xp-input" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Type words or URL..." />
                  <button type="submit" className="xp-btn default">Search</button>
                  <button type="button" className="xp-btn" onClick={() => navigate(`ie://youtube?q=${encodeURIComponent(searchInput.trim() || 'windows xp')}`)}>Search YouTube</button>
                  <button type="button" className="xp-btn" onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(searchInput.trim())}`, '_blank', 'noopener,noreferrer')}>Google in New Tab ↗</button>
                </form>
              )}
            </div>
          </aside>
        )}

        {/* Viewport */}
        <div style={{ flex: 1, minWidth: 0, overflow: 'auto', position: 'relative', background: '#fff' }}>
          {/* Authentic 2003 Retro MSN Portal Start Page */}
          {resolvedEngine === 'internal-home' && (
            <div style={{ minHeight: '100%', background: '#ffffff', fontFamily: 'Arial, Verdana, Tahoma, sans-serif', fontSize: `${textZoom}%`, color: '#000' }}>
              {/* Top Royal-Blue MSN Header Band */}
              <div style={{ background: 'linear-gradient(180deg, #003399 0%, #2b6cd3 100%)', color: '#fff', padding: '10px 20px', borderBottom: '3px solid #ffcc00' }}>
                <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src="/xp/icons/ie.png" alt="" style={{ width: 32, height: 32 }} />
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1 }}>
                        MSN <span style={{ fontWeight: 400, fontSize: 16 }}>Internet Start</span>
                      </div>
                      <div style={{ fontSize: 10, opacity: 0.9 }}>Microsoft Internet Explorer 6.0 SP2 — {PORTFOLIO.osLabel}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 10.5, lineHeight: 1.4 }}>
                    <div>{todayLabel}</div>
                    <button
                      type="button"
                      onClick={() => { saveHomePage('ie://home'); setInfoBar({ text: 'MSN Start Page is set as your Home page.' }); }}
                      style={{ background: 'none', border: 'none', padding: 0, color: '#ffe57f', textDecoration: 'underline', fontSize: 10.5 }}
                    >
                      Make MSN my home page
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ maxWidth: 820, margin: '0 auto', padding: '16px 20px 24px' }}>
                {/* Retro 2003 Tabbed Search Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = searchInput.trim();
                    if (!q) return;
                    if (homeTab === 'youtube') navigate(`ie://youtube?q=${encodeURIComponent(q)}`);
                    else if (homeTab === 'url') navigate(q, 'auto');
                    else navigate(q, 'auto');
                  }}
                  style={{ border: '1px solid #91b2e1', background: '#e8f0fa', padding: '10px 12px', marginBottom: 16 }}
                >
                  <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
                    {(
                      [
                        { id: 'web', label: 'Web Search' },
                        { id: 'youtube', label: 'YouTube Videos' },
                        { id: 'url', label: 'Go to Website' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHomeTab(t.id)}
                        style={{
                          padding: '3px 10px',
                          fontSize: 11,
                          fontWeight: homeTab === t.id ? 700 : 400,
                          background: homeTab === t.id ? '#fff' : '#d2e2f7',
                          border: '1px solid #91b2e1',
                          borderBottom: homeTab === t.id ? '1px solid #fff' : '1px solid #91b2e1',
                          color: '#003399',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <input
                      id="ie6-home-q"
                      name="ie6-home-q"
                      className="xp-input"
                      style={{ flex: '1 1 280px', height: 24, fontSize: 12 }}
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={
                        homeTab === 'youtube'
                          ? 'Search YouTube videos or paste a YouTube URL...'
                          : homeTab === 'url'
                            ? 'Enter web address (e.g. ragvion.in, en.wikipedia.org)...'
                            : 'Search the web or enter any website address...'
                      }
                    />
                    <button type="submit" className="xp-btn default" style={{ minWidth: 80 }}>
                      {homeTab === 'youtube' ? 'Find Videos' : homeTab === 'url' ? 'Go' : 'Search'}
                    </button>
                    <button
                      type="button"
                      className="xp-btn"
                      onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(searchInput.trim() || 'Windows XP')}`, '_blank', 'noopener,noreferrer')}
                    >
                      Google ↗
                    </button>
                  </div>
                </form>

                {/* Two-Column Classic 2003 Portal Tables */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #b5c7e3', fontSize: 11.5 }}>
                    <thead>
                      <tr>
                        <th style={{ background: '#dce8f8', color: '#003399', textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #b5c7e3' }}>
                          Favorites &amp; Channels
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {favorites.filter((b) => b.url !== 'ie://home').map((b) => (
                        <tr key={b.url} style={{ borderBottom: '1px solid #edf2f8' }}>
                          <td style={{ padding: '5px 8px' }}>
                            <button
                              type="button"
                              onClick={() => navigate(b.url, b.mode)}
                              onMouseEnter={() => setHoverUrl(b.url)}
                              onMouseLeave={() => setHoverUrl('')}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', padding: 0, color: '#0000cc', textDecoration: 'underline', fontSize: 11.5 }}
                            >
                              <img src={b.icon} alt="" style={{ width: 14, height: 14 }} />
                              <span>{b.title}</span>
                            </button>
                            <span style={{ color: '#6b7280', fontSize: 10, marginLeft: 6 }}>{b.url.replace(/^https?:\/\//, '').slice(0, 44)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #b5c7e3', fontSize: 11.5 }}>
                      <thead>
                        <tr>
                          <th style={{ background: '#dce8f8', color: '#003399', textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #b5c7e3' }}>
                            Popular Searches
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { label: 'Windows XP history & Luna theme', url: 'ie://search?q=Windows+XP' },
                          { label: 'Retrieval-Augmented Generation (RAG)', url: 'ie://search?q=Retrieval+Augmented+Generation' },
                          { label: 'FastAPI & Python backend guides', url: 'ie://search?q=FastAPI' },
                          { label: 'Watch: Windows XP Tour (YouTube)', url: 'ie://youtube?q=windows+xp+tour' },
                        ].map((s) => (
                          <tr key={s.label} style={{ borderBottom: '1px solid #edf2f8' }}>
                            <td style={{ padding: '5px 8px' }}>
                              <button type="button" onClick={() => navigate(s.url)} style={{ background: 'none', border: 'none', padding: 0, color: '#0000cc', textDecoration: 'underline', fontSize: 11.5, textAlign: 'left' }}>
                                &raquo; {s.label}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #c9d6a3', fontSize: 11 }}>
                      <thead>
                        <tr>
                          <th style={{ background: '#f5f7e6', color: '#334d00', textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #c9d6a3' }}>
                            Compatibility Tips
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ padding: '6px 8px', color: '#333', lineHeight: 1.45 }}>
                            • <strong>Any URL</strong> opens via IE6 Lite Reader (links &amp; GET forms stay inside IE6 and update Back/Forward &amp; Address Bar).<br />
                            • Use <strong>Tools → Compatibility</strong> to swap between <em>Auto</em>, <em>Lite Reader</em>, and <em>Live Frame</em>.<br />
                            • Sites with logins or strict <code>X-Frame-Options</code> can always be popped open in Edge/Chrome via the yellow bar.
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Classic 2003 Search Results */}
          {resolvedEngine === 'internal-search' && (
            <div style={{ minHeight: '100%', padding: '14px 20px', background: '#fff', fontFamily: 'Arial, Tahoma, sans-serif', fontSize: `${textZoom}%` }}>
              <div style={{ maxWidth: 840, margin: '0 auto' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchInput.trim()) navigate(`ie://search?q=${encodeURIComponent(searchInput.trim())}`);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '2px solid #003399', paddingBottom: 10, marginBottom: 14, flexWrap: 'wrap' }}
                >
                  <strong style={{ fontSize: 17, color: '#003399' }}>IE6 Search</strong>
                  <input id="ie6-srch-top" name="ie6-srch-top" className="xp-input" style={{ flex: '1 1 260px', height: 24, fontSize: 12 }} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                  <button type="submit" className="xp-btn default">Search</button>
                  <button type="button" className="xp-btn" onClick={() => navigate(`ie://youtube?q=${encodeURIComponent(searchInput.trim())}`)}>Videos</button>
                  <button type="button" className="xp-btn" onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(searchInput.trim())}`, '_blank', 'noopener,noreferrer')}>Google ↗</button>
                </form>

                {searchResults.err && <div style={{ color: '#b91c1c', fontSize: 12, marginBottom: 10 }}>Search error: {searchResults.err}</div>}

                {searchResults.videos.length > 0 && (
                  <section style={{ marginBottom: 18 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#cc181e', borderBottom: '1px solid #e5e7eb', paddingBottom: 3, marginBottom: 8 }}>
                      Video results for &ldquo;{searchResults.q}&rdquo;
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
                      {searchResults.videos.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => navigate(`https://www.youtube.com/watch?v=${v.id}`)}
                          style={{ border: '1px solid #d4d0c8', background: '#f9f9f6', padding: 4, textAlign: 'left' }}
                        >
                          <img src={v.thumbnail} alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }} />
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#0000cc', textDecoration: 'underline', marginTop: 4, lineHeight: 1.25 }}>{v.title}</div>
                          <div style={{ fontSize: 10, color: '#555' }}>{v.channel} · {v.duration}</div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                  <section>
                    <h3 style={{ margin: '0 0 8px', fontSize: 12.5, color: '#003399', borderBottom: '1px solid #b5c7e3', paddingBottom: 3 }}>Wikipedia</h3>
                    {searchResults.wiki.length === 0 ? (
                      <div style={{ fontSize: 11, color: '#666' }}>No Wikipedia results.</div>
                    ) : (
                      searchResults.wiki.map((w) => (
                        <div key={w.url} style={{ marginBottom: 11 }}>
                          <button
                            type="button"
                            onClick={() => navigate(w.url, 'lite')}
                            onMouseEnter={() => setHoverUrl(w.url)}
                            onMouseLeave={() => setHoverUrl('')}
                            style={{ background: 'none', border: 'none', padding: 0, color: '#0000cc', textDecoration: 'underline', fontSize: 13, fontWeight: 700, textAlign: 'left' }}
                          >
                            {w.title}
                          </button>
                          <div style={{ fontSize: 10.5, color: '#006621' }}>{w.url}</div>
                          <div style={{ fontSize: 11.5, color: '#222', lineHeight: 1.4 }}>{w.snippet}</div>
                        </div>
                      ))
                    )}
                  </section>

                  <section>
                    <h3 style={{ margin: '0 0 8px', fontSize: 12.5, color: '#003399', borderBottom: '1px solid #b5c7e3', paddingBottom: 3 }}>Web &amp; Tech Discussions (HN)</h3>
                    {searchResults.hn.length === 0 ? (
                      <div style={{ fontSize: 11, color: '#666' }}>No discussion results.</div>
                    ) : (
                      searchResults.hn.map((h) => (
                        <div key={`${h.url}-${h.title}`} style={{ marginBottom: 11 }}>
                          <button
                            type="button"
                            onClick={() => navigate(h.url, 'lite')}
                            onMouseEnter={() => setHoverUrl(h.url)}
                            onMouseLeave={() => setHoverUrl('')}
                            style={{ background: 'none', border: 'none', padding: 0, color: '#0000cc', textDecoration: 'underline', fontSize: 13, fontWeight: 700, textAlign: 'left' }}
                          >
                            {h.title}
                          </button>
                          <div style={{ fontSize: 10.5, color: '#006621', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.url}</div>
                          <div style={{ fontSize: 11, color: '#555' }}>{h.points} pts · {h.comments} comments · by {h.author}</div>
                        </div>
                      ))
                    )}
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* Classic YouTube Player inside IE6 */}
          {resolvedEngine === 'internal-yt' && (
            <div style={{ minHeight: '100%', background: '#ffffff', padding: '14px 18px', fontFamily: 'Arial, Tahoma, sans-serif' }}>
              <div style={{ maxWidth: 920, margin: '0 auto' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const raw = ytInput.trim();
                    const id = extractYouTubeId(raw);
                    if (id) {
                      setActiveYtPlayerId(id);
                      setInfoBar({ text: 'Playing YouTube video inside Internet Explorer 6.' });
                    } else if (raw) {
                      navigate(`ie://youtube?q=${encodeURIComponent(raw)}`);
                    }
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '2px solid #cc181e', paddingBottom: 10, marginBottom: 14, flexWrap: 'wrap' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 15, color: '#1e293b' }}>
                    <img src="/xp/icons/youtube-xp.png" alt="YouTube" style={{ width: 28, height: 28, objectFit: 'contain' }} />
                    <span>YouTube</span>
                  </span>
                  <input id="ie6-yt-input" name="ie6-yt-input" className="xp-input" style={{ flex: '1 1 260px', height: 24, fontSize: 12 }} value={ytInput} onChange={(e) => setYtInput(e.target.value)} placeholder="Search YouTube or paste a video URL..." />
                  <button type="submit" className="xp-btn default" style={{ minWidth: 82 }}>Search / Play</button>
                </form>

                {ytResults.err && <div style={{ color: '#b91c1c', fontSize: 12, marginBottom: 10 }}>YouTube error: {ytResults.err}</div>}

                <div style={{ display: 'grid', gridTemplateColumns: activeYtPlayerId ? 'minmax(0, 1.6fr) minmax(220px, 1fr)' : '1fr', gap: 14 }}>
                  {activeYtPlayerId && (
                    <div>
                      <div style={{ aspectRatio: '16/9', background: '#000', border: '1px solid #808080' }}>
                        <iframe
                          key={`${activeYtPlayerId}-${frameKey}`}
                          title="YouTube Player"
                          src={`https://www.youtube-nocookie.com/embed/${activeYtPlayerId}?autoplay=0&rel=0`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ width: '100%', height: '100%', border: 'none' }}
                        />
                      </div>
                      <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: '#111' }}>
                        {ytResults.videos.find((v) => v.id === activeYtPlayerId)?.title || `Playing ID: ${activeYtPlayerId}`}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: activeYtPlayerId ? '1fr' : 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8, maxHeight: activeYtPlayerId ? 440 : undefined, overflowY: activeYtPlayerId ? 'auto' : undefined }}>
                    {ytResults.videos.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveYtPlayerId(v.id)}
                        style={{
                          display: 'flex',
                          flexDirection: activeYtPlayerId ? 'row' : 'column',
                          gap: 8,
                          border: activeYtPlayerId === v.id ? '2px solid #cc181e' : '1px solid #d4d0c8',
                          background: activeYtPlayerId === v.id ? '#fff5f5' : '#fafafa',
                          padding: 4,
                          textAlign: 'left',
                        }}
                      >
                        <img src={v.thumbnail} alt="" style={{ width: activeYtPlayerId ? 104 : '100%', aspectRatio: '16/9', objectFit: 'cover', flexShrink: 0, display: 'block' }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#0000cc', textDecoration: 'underline', lineHeight: 1.25 }}>{v.title}</div>
                          <div style={{ fontSize: 10, color: '#555', marginTop: 2 }}>{v.channel} · {v.duration}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {resolvedEngine === 'yt-embed' && activeYtId && (
            <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', flexDirection: 'column' }}>
              <iframe
                key={`${activeYtId}-${frameKey}`}
                title="YouTube Player"
                src={`https://www.youtube-nocookie.com/embed/${activeYtId}?autoplay=0&rel=0`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', flex: 1, border: 'none' }}
              />
            </div>
          )}

          {resolvedEngine === 'frame' && (
            <iframe
              key={`${currentUrl}-${frameKey}`}
              title={pageTitle}
              src={currentUrl}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }}
            />
          )}

          {resolvedEngine === 'lite' && (
            <iframe
              ref={liteFrameRef}
              key={`lite-${currentUrl}-${frameKey}`}
              title={pageTitle}
              srcDoc={liteHtml}
              sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
              style={{
                width: textZoom !== 100 ? `${10000 / textZoom}%` : '100%',
                height: textZoom !== 100 ? `${10000 / textZoom}%` : '100%',
                border: 'none',
                background: '#fff',
                transform: textZoom !== 100 ? `scale(${textZoom / 100})` : undefined,
                transformOrigin: 'top left',
              }}
            />
          )}
        </div>
      </div>

      {/* Authentic 4-Pane IE6 Status Bar */}
      {showStatusBar && (
        <div className="xp-statusbar" style={{ padding: 0, gap: 0, height: 22, background: '#ece9d8', borderTop: '1px solid #aca899' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 5, padding: '0 6px', overflow: 'hidden', whiteSpace: 'nowrap', borderRight: '1px solid #aca899' }}>
            <img src="/xp/icons/web-page.png" alt="" style={{ width: 13, height: 13, flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{hoverUrl || statusText}</span>
          </div>
          <div className="xp-ie6-prog" style={{ width: 120, height: '100%', borderLeft: '1px solid #fff', borderRight: '1px solid #aca899', display: 'flex', alignItems: 'center', padding: '0 4px' }}>
            {progress > 0 && (
              <div style={{ width: '100%', height: 12, border: '1px solid #7f9db9', background: '#fff', padding: 1 }}>
                <div style={{ height: '100%', width: `${progress}%`, background: 'repeating-linear-gradient(90deg, #32cd32 0px, #32cd32 6px, #fff 6px, #fff 8px)', transition: 'width 0.15s ease' }} />
              </div>
            )}
          </div>
          <button
            type="button"
            title="Click to cycle Compatibility Mode (Auto / Lite Reader / Live Frame)"
            onClick={() => setModePref((m) => (m === 'auto' ? 'lite' : m === 'lite' ? 'frame' : 'auto'))}
            style={{ width: 82, height: '100%', border: 'none', borderLeft: '1px solid #fff', borderRight: '1px solid #aca899', background: 'transparent', fontSize: 10.5, color: '#333', padding: '0 4px', whiteSpace: 'nowrap' }}
          >
            {engineTag}
          </button>
          <div style={{ width: 104, height: '100%', borderLeft: '1px solid #fff', display: 'flex', alignItems: 'center', gap: 5, padding: '0 8px' }}>
            <img src={isLocalZone ? '/xp/icons/computer.png' : '/xp/icons/globe.png'} alt="" style={{ width: 13, height: 13 }} />
            <span>{zoneLabel}</span>
          </div>
        </div>
      )}

      {/* View Source Modal */}
      {showSource && (
        <div style={{ position: 'absolute', inset: 28, background: '#ece9d8', border: '2px solid #0054e3', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', zIndex: 100 }}>
          <div style={{ background: '#0054e3', color: '#fff', padding: '4px 8px', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 11 }}>
            <span>View Source — Notepad</span>
            <button type="button" onClick={() => setShowSource(false)} style={{ border: 'none', background: '#dc4a2a', color: '#fff', width: 18, height: 18, padding: 0 }}>×</button>
          </div>
          <textarea readOnly value={liteSource || '(No HTML source captured — open an external website to inspect its HTML.)'} style={{ flex: 1, fontFamily: 'var(--xp-mono)', fontSize: 11, border: 'none', padding: 8 }} />
        </div>
      )}

      {/* Classic XP Internet Options Dialog */}
      {showOptions && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120 }} onClick={() => setShowOptions(false)}>
          <div style={{ width: 390, background: '#ece9d8', border: '2px solid #0054e3', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ background: 'linear-gradient(180deg, #0a68eb, #0046c7)', color: '#fff', padding: '4px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: 11 }}>
              <span>Internet Options</span>
              <button type="button" onClick={() => setShowOptions(false)} style={{ border: 'none', background: '#dc4a2a', color: '#fff', width: 18, height: 18, padding: 0 }}>×</button>
            </div>
            <div style={{ padding: 14, fontSize: 11 }}>
              <fieldset style={{ border: '1px solid #d0ccc0', padding: '8px 10px 10px', margin: '0 0 10px' }}>
                <legend>Home page</legend>
                <div style={{ marginBottom: 6 }}>You can change which page to use for your home page.</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <label htmlFor="ie6-opt-home">Address:</label>
                  <input id="ie6-opt-home" className="xp-input" style={{ flex: 1, height: 21 }} value={optionsHomeInput} onChange={(e) => setOptionsHomeInput(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="xp-btn" onClick={() => setOptionsHomeInput(currentUrl)}>Use Current</button>
                  <button type="button" className="xp-btn" onClick={() => setOptionsHomeInput('ie://home')}>Use Default</button>
                  <button type="button" className="xp-btn" onClick={() => setOptionsHomeInput('about:blank')}>Use Blank</button>
                </div>
              </fieldset>
              <fieldset style={{ border: '1px solid #d0ccc0', padding: '8px 10px 10px', margin: '0 0 12px' }}>
                <legend>History</legend>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span>{history.length} pages stored in this session.</span>
                  <button type="button" className="xp-btn" onClick={() => setHistory([])}>Clear History</button>
                </div>
              </fieldset>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                <button
                  type="button"
                  className="xp-btn default"
                  onClick={() => {
                    saveHomePage(optionsHomeInput);
                    setShowOptions(false);
                  }}
                >
                  OK
                </button>
                <button type="button" className="xp-btn" onClick={() => setShowOptions(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About IE6 Modal */}
      {showAbout && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120 }} onClick={() => setShowAbout(false)}>
          <div style={{ width: 360, background: '#ece9d8', border: '2px solid #0054e3', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', padding: 14 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
              <img src="/xp/icons/ie.png" alt="" style={{ width: 42, height: 42 }} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Microsoft Internet Explorer 6</div>
                <div style={{ fontSize: 11, color: '#555' }}>Version 6.0.2900.2180.xpsp_sp2</div>
              </div>
            </div>
            <div style={{ fontSize: 11, lineHeight: 1.5, color: '#222', marginBottom: 12 }}>
              Retro 2003 Internet Explorer 6 shell with smart proxy browsing (link &amp; GET form navigation + hover URL status bar), live Wikipedia/HN search, YouTube player, and honest new-tab fallback for framing-restricted web apps.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="xp-btn default" onClick={() => setShowAbout(false)}>OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
