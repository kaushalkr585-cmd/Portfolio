import { useCallback, useEffect, useRef, useState } from 'react';
import { BUDDIES } from './data/buddies';
import { APP_REGISTRY, INITIAL_DESKTOP_ICONS } from './data/apps';
import { INITIAL_RECYCLE_ITEMS, PORTFOLIO } from './data/portfolio';
import { getWallpaperById } from './data/wallpapers';
import { warmDesktopImages, warmMenuImages } from './lib/desktopImages';
import { ipodEngine, mediaPlayerEngine } from './lib/music';
import { warmMusic } from './lib/musicCache';
import { xpSound } from './lib/sound';
import type {
  AppId,
  ContextMenuItem,
  DesktopIconConfig,
  PowerState,
  RecycleItem,
  ScreenSaverId,
  SystemSettings,
  ThemeId,
  WindowInstance,
} from './types/os';

import { AltTabOverlay } from './components/AltTabOverlay';
import { BalloonTip } from './components/BalloonTip';
import { BellToast } from './components/BellToast';
import { useBellConversation } from './lib/useBellConversation';
import { BootScreen } from './components/BootScreen';
import { ContextMenu } from './components/ContextMenu';
import { LoginScreen } from './components/LoginScreen';
import { BsodScreen, LogOffDialog, PoweredOffScreen, ShutDownDialog, StandByScreen } from './components/PowerScreens';
import { ScreenSaver } from './components/ScreenSaver';
import { StartMenu } from './components/StartMenu';
import { Taskbar } from './components/Taskbar';
import { WindowFrame } from './components/WindowFrame';

import { AboutMe } from './apps/AboutMe';
import { Calculator } from './apps/Calculator';
import { CommandPrompt } from './apps/CommandPrompt';
import { ContactMe } from './apps/ContactMe';
import { DisplayProperties } from './apps/DisplayProperties';
import { HelpCenter } from './apps/HelpCenter';
import { InternetExplorer } from './apps/InternetExplorer';
import { IPodClassic } from './apps/IPodClassic';

import { Minesweeper } from './apps/Minesweeper';
import { MyComputer } from './apps/MyComputer';
import { MyProjects } from './apps/MyProjects';
import { MyResume } from './apps/MyResume';
import { Notepad } from './apps/Notepad';
import { RecycleBin } from './apps/RecycleBin';
import { RunDialog } from './apps/RunDialog';
import { SystemProperties } from './apps/SystemProperties';
import { WinverDialog } from './apps/WinverDialog';

// Ship the window interfaces with the desktop. Content still loads on demand.
import { Paint } from './apps/Paint';
import { SearchCompanion } from './apps/SearchCompanion';
import { TaskManager } from './apps/TaskManager';
import { AppProperties } from './apps/AppProperties';
import { BellQuickChat } from './components/BellQuickChat';
import { ImageViewer } from './apps/ImageViewer';
import { LiveMessengerChat, LiveMessengerList } from './apps/LiveMessenger';
import { MediaPlayer } from './apps/MediaPlayer';

const SETTINGS_KEY = 'portfolio_xp_settings_v1';
const ICONS_KEY = 'portfolio_xp_icons_v2';
const RECYCLE_KEY = 'portfolio_xp_recycle_v1';
const PINNED_KEY = 'portfolio_xp_pinned_v2';
const SESSION_USER = 'portfolio_xp_session_user';

function returningUser(): 'primary' | 'guest' | null {
  try {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const user = sessionStorage.getItem(SESSION_USER);
    if (navigation?.type === 'reload' && (user === 'primary' || user === 'guest')) return user;
  } catch {
    // A private browser may disable session storage.
  }
  return null;
}
const DEFAULT_PINNED: AppId[] = ['internet-explorer', 'projects', 'calculator', 'media-player'];

const DEFAULT_SETTINGS: SystemSettings = {
  theme: 'luna-blue',
  wallpaperId: 'hills',
  wallpaperFit: 'cover',
  backgroundColor: '#3a6ea5',
  screenSaver: 'starfield',
  screenSaverMinutes: 5,
  volume: 70,
  muted: false,
  crtScanlines: false,
  largeIcons: false,
  showDesktopIcons: true,
  autoArrangeIcons: false,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}


export default function App() {
  const [power, setPower] = useState<PowerState>('boot');
  const [resumeUser, setResumeUser] = useState(returningUser);
  const [userType, setUserType] = useState<'primary' | 'guest'>(resumeUser ?? 'primary');
  useEffect(() => {
    try {
      if (power === 'desktop') sessionStorage.setItem(SESSION_USER, userType);
      else if (power !== 'boot' && power !== 'standby') sessionStorage.removeItem(SESSION_USER);
    } catch {
      // Always use the full startup sequence if storage is unavailable.
    }
  }, [power, userType]);
  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = loadJson<Partial<SystemSettings>>(SETTINGS_KEY, {});
    // Upgrade the old default once, preserving other wallpaper choices.
    if (!loadJson(ICONS_KEY, null) && saved.wallpaperId === 'bliss') delete saved.wallpaperId;
    return { ...DEFAULT_SETTINGS, ...saved };
  });
  const [storedIcons, setIcons] = useState<DesktopIconConfig[]>(() => {
    const saved = loadJson<DesktopIconConfig[]>(ICONS_KEY, INITIAL_DESKTOP_ICONS);
    return saved.map(ic => INITIAL_DESKTOP_ICONS.find(item => item.id === ic.id))
      .filter((ic): ic is DesktopIconConfig => !!ic)
      .map(ic => ({ ...ic, ...saved.find(item => item.id === ic.id), icon: ic.icon }));
  });
  const [viewport, setViewport] = useState(() => ({ width: innerWidth, height: innerHeight }));
  const step = settings.largeIcons ? 132 : 116;
  const rows = Math.max(1, Math.floor((viewport.height - 34) / step));
  const icons = storedIcons.map((icon, index) => {
    const manual = icon.customPosition && !settings.autoArrangeIcons;
    return {
      ...icon,
      x: Math.max(0, Math.min(viewport.width - 108, manual ? icon.x : 24 + Math.floor(index / rows) * step)),
      y: Math.max(0, Math.min(viewport.height - 132, manual ? icon.y : 30 + (index % rows) * step)),
    };
  });
  const [recycleItems, setRecycleItems] = useState<RecycleItem[]>(() => loadJson(RECYCLE_KEY, INITIAL_RECYCLE_ITEMS));
  const [pinnedAppIds, setPinnedAppIds] = useState<AppId[]>(() => {
    // v1 saved an empty list on first visit. Add defaults once, then respect removals.
    const saved = loadJson<AppId[] | null>(PINNED_KEY, null);
    const legacy = loadJson<AppId[]>('portfolio_xp_pinned_v1', []);
    const pins = Array.isArray(saved) ? saved : [...(Array.isArray(legacy) ? legacy : []), ...DEFAULT_PINNED];
    return [...new Set(pins)].filter(id => Object.hasOwn(APP_REGISTRY, id));
  });
  useEffect(() => {
    if (power === 'boot') {
      warmDesktopImages(settings.wallpaperId, pinnedAppIds);
      warmMusic();
    }
    if (power === 'login') warmMenuImages();
  }, [power, settings.wallpaperId, pinnedAppIds]);

  const [selectedIconIds, setSelectedIconIds] = useState<string[]>([]);
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [desktopFocused, setDesktopFocused] = useState(false);
  const desktopFocusedState = desktopFocused;
  const zCounterRef = useRef(20);
  const lastIconTapRef = useRef<{ id: string; time: number } | null>(null);
  const lastIconOpenRef = useRef(0);
  const windowsRef = useRef(windows);
  useEffect(() => {
    windowsRef.current = windows;
  }, [windows]);
  const winTimersRef = useRef<Map<string, number>>(new Map());

  const clearWinTimer = useCallback((id: string) => {
    const t = winTimersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      winTimersRef.current.delete(id);
    }
  }, []);

  const clearAllWinTimers = useCallback(() => {
    winTimersRef.current.forEach((t) => window.clearTimeout(t));
    winTimersRef.current.clear();
  }, []);

  useEffect(() => clearAllWinTimers, [clearAllWinTimers]);

  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [balloonVisible, setBalloonVisible] = useState(false);
  const [bellToastOpen, setBellToastOpen] = useState(false);
  const [bellQuickOpen, setBellQuickOpen] = useState(false);
  const bellPromptedRef = useRef(false);
  const [powerModal, setPowerModal] = useState<'none' | 'logoff' | 'shutdown'>('none');
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; bottomAnchor?: boolean; items: ContextMenuItem[] } | null>(null);
  const [activeScreenSaver, setActiveScreenSaver] = useState<ScreenSaverId | null>(null);
  const [altTab, setAltTab] = useState<{ open: boolean; idx: number }>({ open: false, idx: 0 });
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const lastActivityRef = useRef(0);
  const [recent, setRecent] = useState<AppId[]>([]);
  const [hiddenWindows, setHiddenWindows] = useState<string[]>([]);

  const activeWinId = desktopFocusedState ? null : windows.reduce<WindowInstance | null>((top, w) => !w.minimized && !w.minimizing && !w.closing && (!top || w.zIndex > top.zIndex) ? w : top, null)?.id ?? null;
  const activeUserName = userType === 'primary' ? PORTFOLIO.fullName : 'Guest Visitor';

  // Sync settings to theme attr, sound engine, localStorage
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    xpSound.setVolume(settings.volume, settings.muted);
    ipodEngine.setSystemVolume(settings.volume, settings.muted);
    mediaPlayerEngine.setSystemVolume(settings.volume, settings.muted);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    if (settings.muted || settings.volume === 0) return;
    if (power === 'boot' || power === 'login') xpSound.prepare(resumeUser ? 'desktop' : 'login');
    if (power === 'logging-on' || power === 'desktop') xpSound.prepare('desktop');
  }, [power, resumeUser, settings.muted, settings.volume]);

  useEffect(() => {
    const activate = () => xpSound.unlock();
    window.addEventListener('pointerdown', activate, { capture: true, once: true });
    window.addEventListener('keydown', activate, { capture: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', activate, true);
      window.removeEventListener('keydown', activate, true);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ICONS_KEY, JSON.stringify(storedIcons));
    } catch {
      // ignore
    }
  }, [storedIcons]);

  useEffect(() => {
    try {
      localStorage.setItem(RECYCLE_KEY, JSON.stringify(recycleItems));
    } catch {
      // ignore
    }
  }, [recycleItems]);

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_KEY, JSON.stringify(pinnedAppIds));
    } catch {
      // ignore
    }
  }, [pinnedAppIds]);

  const togglePinApp = useCallback((appId: AppId) => {
    xpSound.play('menu', 0.4);
    setPinnedAppIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId],
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<SystemSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const focusWindow = useCallback((id: string) => {
    zCounterRef.current += 1;
    const z = zCounterRef.current;
    const target = windowsRef.current.find((w) => w.id === id);
    const shouldRestore = Boolean(target && (target.minimized || target.minimizing));
    if (shouldRestore) {
      clearWinTimer(`min:${id}`);
      clearWinTimer(`res:${id}`);
      const t = window.setTimeout(() => {
        winTimersRef.current.delete(`res:${id}`);
        setWindows((cur) => cur.map((w) => (w.id === id ? { ...w, restoring: false } : w)));
      }, 180);
      winTimersRef.current.set(`res:${id}`, t);
    }
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: z, minimized: false, minimizing: false, ...(shouldRestore ? { restoring: true } : {}) } : w)),
    );
    setDesktopFocused(false);
  }, [setWindows, clearWinTimer]);

  const openApp = useCallback((appId: AppId, props?: Record<string, unknown>) => {
    const def = APP_REGISTRY[appId];
    if (!def) return;
    if (appId === 'ipod') {
      ipodEngine.prepare(ipodEngine.state.trackIndex, 'auto', true);
      warmMusic(true);
    }
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCtxMenu(null);

    setSelectedIconIds([]);
    setDesktopFocused(false);
    const zIndex = ++zCounterRef.current;
    const id = appId + '-' + zIndex;
    const contact = appId === 'messenger-chat' && BUDDIES.find(b => b.id === props?.buddyId);
    const propTargetId = appId === 'app-properties' ? (props?.targetAppId as AppId | undefined) : undefined;
    const propTargetDef = propTargetId ? APP_REGISTRY[propTargetId] : undefined;
    const title = propTargetDef
      ? `${propTargetDef.title} Properties`
      : contact ? 'Conversation with ' + contact.name : def.title;
    const openedAt = Date.now();
    if (appId !== 'app-properties') {
      setRecent(prev => [appId, ...prev.filter(id => id !== appId)].slice(0, 8));
    }
    const existingPropWin = propTargetId
      ? windowsRef.current.find((w) => w.appId === 'app-properties' && w.props?.targetAppId === propTargetId && !w.closing)
      : undefined;
    const existingSingle = existingPropWin ?? (def.singleInstance
      ? windowsRef.current.find((w) => w.appId === appId && !w.closing)
      : undefined);
    const shouldRestoreSingle = Boolean(existingSingle && (existingSingle.minimized || existingSingle.minimizing));
    if (existingSingle && shouldRestoreSingle) {
      clearWinTimer(`min:${existingSingle.id}`);
      clearWinTimer(`res:${existingSingle.id}`);
      const t = window.setTimeout(() => {
        winTimersRef.current.delete(`res:${existingSingle.id}`);
        setWindows((cur) => cur.map((w) => (w.id === existingSingle.id ? { ...w, restoring: false } : w)));
      }, 180);
      winTimersRef.current.set(`res:${existingSingle.id}`, t);
    }
    setWindows((prev) => {
      if (propTargetId) {
        const existingProp = prev.find((w) => w.appId === 'app-properties' && w.props?.targetAppId === propTargetId && !w.closing);
        if (existingProp) {
          return prev.map((w) =>
            w.id === existingProp.id
              ? { ...w, minimized: false, minimizing: false, ...(shouldRestoreSingle ? { restoring: true } : {}), zIndex, title }
              : w,
          );
        }
      }
      if (def.singleInstance) {
        const existing = prev.find((w) => w.appId === appId && !w.closing);
        if (existing) {
          return prev.map((w) =>
            w.id === existing.id
              ? { ...w, minimized: false, minimizing: false, ...(shouldRestoreSingle ? { restoring: true } : {}), zIndex, title: contact ? title : w.title, props: props ?? w.props }
              : w,
          );
        }
      }
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight - 34 : 720;
      const offset = (prev.length % 6) * 26;
      const w = Math.min(def.width, vw - (appId === 'about' && vw > 680 ? 156 : 16));
      const h = Math.min(def.height, vh - 16);
      const x = appId === 'run' ? 8 : appId === 'about' ? Math.max(vw > 680 ? 136 : 8, Math.round((vw - w) / 2)) : Math.max(8, Math.min(vw - w - 8, Math.round((vw - w) / 2) + offset - 30));
      const y = appId === 'run' ? vh - h - 8 : appId === 'about' ? Math.round((vh-h)/2) : Math.max(8, Math.min(vh - h - 8, Math.round((vh - h) / 2) + offset - 20));
      const win: WindowInstance = {
        id,
        appId,
        title,
        icon: propTargetDef
          ? (propTargetId === 'recycle' ? (recycleItems.length ? '/xp/icons/recycle-full.png' : '/xp/icons/recycle-empty.png') : propTargetDef.icon)
          : appId === 'recycle' ? (recycleItems.length ? '/xp/icons/recycle-full.png' : '/xp/icons/recycle-empty.png') : def.icon,
        x: appId === 'messenger' ? Math.max(8, vw - w - 30) :
          appId === 'messenger-chat' && prev.some(item => item.appId === 'messenger' && !item.minimized)
            ? Math.max(8, vw - w - APP_REGISTRY.messenger.width - 40) : x,
        y: appId === 'messenger' || appId === 'messenger-chat' ? Math.min(30, vh - h - 8) : y,
        width: w,
        height: h,
        minWidth: Math.min(def.minWidth, vw - 16),
        minHeight: Math.min(def.minHeight, vh - 16),
        zIndex,
        minimized: false,
        maximized: false,
        resizable: def.resizable,
        singleInstance: def.singleInstance,
        props,
        openedAt,
      };
      return [...prev, win];
    });
  }, [recycleItems.length, setStartMenuOpen, setVolumeOpen, setCtxMenu, setWindows, clearWinTimer]);

  const bell = useBellConversation(openApp);
  const bellVisible = bellQuickOpen || windows.some(w => !w.minimized && !w.closing &&
    w.appId === 'messenger-chat' && (w.props?.buddyId ?? 'bot') === 'bot');
  useEffect(() => {
    if (power === 'desktop' && bellVisible && !settings.muted) xpSound.prepare('bell');
    else xpSound.stopBell();
  }, [power, bellVisible, settings.muted, settings.volume]);
  const hasPlayer = windows.some(w => w.appId === 'media-player');
  const hasIpod = windows.some(w => w.appId === 'ipod');
  useEffect(() => {
    if (!hasPlayer) mediaPlayerEngine.close();
  }, [hasPlayer]);
  useEffect(() => {
    if (!hasIpod) ipodEngine.close();
  }, [hasIpod]);

  const closeWindow = useCallback((id: string) => {
    if (winTimersRef.current.has(`close:${id}`)) return;
    clearWinTimer(`min:${id}`);
    clearWinTimer(`res:${id}`);
    clearWinTimer(`zoom:${id}`);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWindows((prev) => prev.filter((w) => w.id !== id));
      return;
    }
    setWindows((prev) =>
      prev.map((w) => (w.id === id && !w.closing ? { ...w, closing: true, minimizing: false } : w)),
    );
    const t = window.setTimeout(() => {
      winTimersRef.current.delete(`close:${id}`);
      setWindows((prev) => prev.filter((w) => w.id !== id));
    }, 135);
    winTimersRef.current.set(`close:${id}`, t);
  }, [setWindows, clearWinTimer]);

  const minimizeWindow = useCallback((id: string) => {
    if (winTimersRef.current.has(`min:${id}`) || winTimersRef.current.has(`close:${id}`)) return;
    xpSound.play('minimize', 0.45);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimizing: false, minimized: true } : w)));
      return;
    }
    setWindows((prev) =>
      prev.map((w) => (w.id === id && !w.minimized && !w.closing ? { ...w, minimizing: true, restoring: false } : w)),
    );
    const t = window.setTimeout(() => {
      winTimersRef.current.delete(`min:${id}`);
      setWindows((prev) => prev.map((w) => (w.id === id && w.minimizing ? { ...w, minimizing: false, minimized: true } : w)));
    }, 165);
    winTimersRef.current.set(`min:${id}`, t);
  }, [setWindows]);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id || !w.resizable) return w;
        if (!w.maximized) {
          return { ...w, maximized: true, zooming: true, restoreRect: { x: w.x, y: w.y, width: w.width, height: w.height } };
        }
        return {
          ...w,
          maximized: false,
          zooming: true,
          x: w.restoreRect?.x ?? w.x,
          y: w.restoreRect?.y ?? w.y,
          width: w.restoreRect?.width ?? w.width,
          height: w.restoreRect?.height ?? w.height,
        };
      }),
    );
    clearWinTimer(`zoom:${id}`);
    const t = window.setTimeout(() => {
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, zooming: false } : w)));
      winTimersRef.current.delete(`zoom:${id}`);
    }, 150);
    winTimersRef.current.set(`zoom:${id}`, t);
    focusWindow(id);
  }, [focusWindow, setWindows, clearWinTimer]);

  const triggerNudge = useCallback((winId: string) => {
    setWindows((prev) => prev.map((w) => (w.id === winId ? { ...w, nudging: true } : w)));
    window.setTimeout(() => {
      setWindows((prev) => prev.map((w) => (w.id === winId ? { ...w, nudging: false } : w)));
    }, 520);
  }, [setWindows]);

  // Power transitions
  const transitionPower = useCallback((next: PowerState) => {
    if (next === 'restarting' || next === 'shutting-down' || next === 'logging-off') setResumeUser(null);
    setPowerModal('none');
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCtxMenu(null);
    setActiveScreenSaver(null);

    if (next === 'logging-off' || next === 'shutting-down' || next === 'restarting' || next === 'bsod') {
      ipodEngine.close();
      mediaPlayerEngine.close();
    }
    if (next === 'logging-off') {
      xpSound.play('logoff');
      clearAllWinTimers();
      setPower('logging-off');
      window.setTimeout(() => {
        setWindows([]);
        setDesktopFocused(true);
        setBalloonVisible(false);
        setPower('login');
      }, 2100);
      return;
    }

    if (next === 'shutting-down') {
      xpSound.play('shutdown');
      clearAllWinTimers();
      setPower('shutting-down');
      window.setTimeout(() => {
        setWindows([]);
        setDesktopFocused(true);
        setBalloonVisible(false);
        setPower('powered-off');
      }, 2700);
      return;
    }

    if (next === 'restarting') {
      xpSound.play('shutdown');
      clearAllWinTimers();
      setPower('restarting');
      window.setTimeout(() => {
        setWindows([]);
        setDesktopFocused(true);
        setBalloonVisible(false);
        setPower('boot');
      }, 2400);
      return;
    }

    if (next === 'bsod') {
      xpSound.play('critical');
      setPower('bsod');
      return;
    }

    setPower(next);
  }, [setPowerModal, setStartMenuOpen, setVolumeOpen, setCtxMenu, setActiveScreenSaver, setWindows, setBalloonVisible, clearAllWinTimers]);

  const finishBoot = useCallback(() => {
    setPower(resumeUser ? 'desktop' : 'login');
    if (resumeUser) openApp('about');
  }, [resumeUser, openApp]);

  const handleLogin = useCallback((type: 'primary' | 'guest') => {
    xpSound.unlock();
    setUserType(type);
    setPower('logging-on');
    xpSound.play('startup');
    window.setTimeout(() => {
      setPower('desktop');
      openApp('about');
    }, 2500);
  }, [openApp]);

  useEffect(() => {
    if (!balloonVisible) return;
    const timer = window.setTimeout(() => setBalloonVisible(false), 7500);
    return () => clearTimeout(timer);
  }, [balloonVisible]);

  // Pop Bell's MSN toast up from the notification area shortly after login
  useEffect(() => {
    if (power !== 'desktop' || bellPromptedRef.current) return;
    const timer = window.setTimeout(() => {
      bellPromptedRef.current = true;
      setBalloonVisible(false);
      setBellToastOpen(true);
      xpSound.play('notify', 0.45);
    }, 3500);
    return () => clearTimeout(timer);
  }, [power]);

  useEffect(() => {
    if (!bellToastOpen) return;
    const timer = window.setTimeout(() => setBellToastOpen(false), 9000);
    return () => clearTimeout(timer);
  }, [bellToastOpen]);

  // Idle screensaver & global shortcuts
  useEffect(() => {
    if (power !== 'desktop') return;
    lastActivityRef.current = Date.now();
    const bump = () => {
      lastActivityRef.current = Date.now();
    };
    const onKey = (e: KeyboardEvent) => {
      bump();
      if (activeScreenSaver) return;
      if (e.ctrlKey && !e.shiftKey && e.key === 'Escape') {
        e.preventDefault();
        if (powerModal === 'none') setStartMenuOpen(v => !v);
        setVolumeOpen(false);
        setCtxMenu(null);
        return;
      }
      if (e.key === 'Escape') {
        if (bellQuickOpen) {
          setBellQuickOpen(false);
          return;
        }
        const focused = windows.find(w => w.id === activeWinId);
        if (!startMenuOpen && !ctxMenu && !volumeOpen && powerModal === 'none' && focused && ['display', 'run', 'winver', 'system-properties', 'app-properties'].includes(focused.appId)) closeWindow(focused.id);
        setAltTab({ open: false, idx: 0 });
        setStartMenuOpen(false);
        setVolumeOpen(false);
        setCtxMenu(null);
        setPowerModal('none');
      }
      if (powerModal !== 'none') return;
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key.toLowerCase() === 'b' || e.code === 'KeyB')) {
        e.preventDefault();
        setBellQuickOpen((prev) => {
          const next = !prev;
          if (next) {
            setBellToastOpen(false);
            setBalloonVisible(false);
            setVolumeOpen(false);
            setStartMenuOpen(false);
            setCtxMenu(null);
            xpSound.play('notify', 0.35);
          }
          return next;
        });
        return;
      }
      if (e.key === 'F1') { e.preventDefault(); openApp('help'); }
      if (e.altKey && e.key === 'F4' && activeWinId) { e.preventDefault(); closeWindow(activeWinId); }
      if ((e.ctrlKey && e.shiftKey && e.key === 'Escape') || (e.ctrlKey && e.altKey && e.key === 'Delete')) {
        e.preventDefault();
        openApp('task-manager');
      }
      if (e.altKey && e.key === 'Tab' && windows.length > 0) {
        e.preventDefault();
        setAltTab((prev) => ({ open: true, idx: ((prev.open ? prev.idx : 0) + (e.shiftKey ? -1 : 1) + windows.length) % windows.length }));
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt' && altTab.open) {
        const picked = [...windows].sort((a, b) => b.zIndex - a.zIndex)[altTab.idx];
        setAltTab({ open: false, idx: 0 });
        if (picked) focusWindow(picked.id);
      }
    };
    const idleCheck = window.setInterval(() => {
      if (settings.screenSaver === 'none' || activeScreenSaver) return;
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= settings.screenSaverMinutes * 60 * 1000) {
        setActiveScreenSaver(settings.screenSaver);
      }
    }, 15000);

    window.addEventListener('mousemove', bump);
    window.addEventListener('mousedown', bump);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      clearInterval(idleCheck);
      window.removeEventListener('mousemove', bump);
      window.removeEventListener('mousedown', bump);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [power, settings.screenSaver, settings.screenSaverMinutes, activeScreenSaver, windows, altTab, openApp, focusWindow, activeWinId, closeWindow, powerModal, startMenuOpen, ctxMenu, volumeOpen, bellQuickOpen]);

  const arrangeIcons = (sort = false) => {
    setIcons(prev => {
      const ordered = sort ? [...prev].sort((a,b) => a.label.localeCompare(b.label)) : prev;
      return ordered.map(icon => ({ ...icon, customPosition: false }));
    });
  };

  useEffect(() => {
    const fit = () => {
      setViewport({ width: innerWidth, height: innerHeight });
      setWindows(prev => prev.map(w => {
        const width = Math.min(w.width, innerWidth - 8);
        const height = Math.min(w.height, innerHeight - 38);
        const rect = { width, height, x: Math.max(0, Math.min(w.x, innerWidth-width)), y: Math.max(0, Math.min(w.y, innerHeight-34-height)) };
        return { ...w, ...rect, restoreRect: w.maximized ? rect : undefined };
      }));
    };
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const handleBarContext = (e: React.MouseEvent) => {
    e.preventDefault();
    const visible = windows.filter(w => !w.minimized);
    const restore = visible.length === 0 && hiddenWindows.length > 0;
    const arrange = (layout: 'cascade' | 'horizontal' | 'vertical') => {
      const count = visible.length;
      const horizontal = layout === 'horizontal';
      const cascade = layout === 'cascade';
      setWindows(prev => prev.map(w => {
        const i = visible.findIndex(v => v.id === w.id);
        if (i < 0) return w;
        const offset = (i % 7) * 26;
        const width = cascade ? Math.min(innerWidth - offset, APP_REGISTRY[w.appId].width) : Math.floor(innerWidth / (horizontal ? 1 : count));
        const height = cascade ? Math.min(innerHeight - 34 - offset, APP_REGISTRY[w.appId].height) : Math.floor((innerHeight - 34) / (horizontal ? count : 1));
        return { ...w, maximized: false, restoreRect: undefined,
          x: cascade ? offset : horizontal ? 0 : i * width,
          y: cascade ? offset : horizontal ? i * height : 0,
          width: w.resizable ? width : w.width, height: w.resizable ? height : w.height };
      }));
    };
    setCtxMenu({ x: e.clientX, y: e.clientY, bottomAnchor: true, items: [
      { id: 'cascade', label: 'Cascade Windows', disabled: !visible.length, action: () => arrange('cascade') },
      { id: 'hor', label: 'Tile Windows Horizontally', disabled: !visible.length, action: () => arrange('horizontal') },
      { id: 'vert', label: 'Tile Windows Vertically', disabled: !visible.length, action: () => arrange('vertical') },
      { id: 'desktop', label: restore ? 'Undo Show Desktop' : 'Show the Desktop', disabled: !restore && !visible.length, action: () => {
        const ids = restore ? hiddenWindows : visible.map(w => w.id);
        setHiddenWindows(restore ? [] : ids);
        setWindows(prev => prev.map(w => ids.includes(w.id) ? { ...w, minimized: !restore } : w));
        setDesktopFocused(!restore);
      }},
      { id: 'sep', separator: true },
      { id: 'task', label: 'Task Manager', action: () => openApp('task-manager') },
    ]});
  };

  const handleDesktopContext = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.xp-window, .xp-icon, .xp-taskbar, .xp-start-menu')) return;
    e.preventDefault();
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        {
          id: 'arrange',
          label: 'Arrange Icons By',
          submenu: [
            { id: 'name', label: 'Name', action: () => arrangeIcons(true) },
            { id: 'reset', label: 'Auto Arrange', checked: settings.autoArrangeIcons, action: () => { arrangeIcons(); updateSettings({ autoArrangeIcons: !settings.autoArrangeIcons }); } },
            { id: 'sep1', separator: true },
            { id: 'show', label: 'Show Desktop Icons', checked: settings.showDesktopIcons, action: () => updateSettings({ showDesktopIcons: !settings.showDesktopIcons }) },
          ],
        },
        { id: 'refresh', label: 'Refresh', action: () => { setSelectedIconIds([]); setIcons(prev => [...prev]); xpSound.play('menu', 0.35); } },
        { id: 'sep-a', separator: true },
        {
          id: 'themes',
          label: 'Luna Theme',
          submenu: [
            { id: 'blue', label: 'Windows XP Blue', checked: settings.theme === 'luna-blue', action: () => updateSettings({ theme: 'luna-blue' as ThemeId }) },
            { id: 'olive', label: 'Olive Green', checked: settings.theme === 'olive-green', action: () => updateSettings({ theme: 'olive-green' as ThemeId }) },
            { id: 'silver', label: 'Silver', checked: settings.theme === 'silver', action: () => updateSettings({ theme: 'silver' as ThemeId }) },
          ],
        },
        {
          id: 'new',
          label: 'New',
          submenu: [
            { id: 'txt', label: 'Text Document', icon: '/xp/icons/notepad-xp.png', action: () => openApp('notepad') },
            { id: 'art', label: 'Bitmap Image', icon: '/xp/icons/paint-xp.png', action: () => openApp('paint') },
          ],
        },
        { id: 'sep-b', separator: true },
        {
          id: 'crt',
          label: 'CRT Effect',
          checked: settings.crtScanlines,
          action: () => updateSettings({ crtScanlines: !settings.crtScanlines }),
        },
        {
          id: 'fullscreen',
          label: 'Fullscreen',
          checked: Boolean(document.fullscreenElement),
          action: () => {
            if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
            else document.documentElement.requestFullscreen?.().catch(() => {});
          },
        },
        { id: 'sep-c', separator: true },
        { id: 'props', label: 'Properties', icon: '/xp/icons/display.png', action: () => openApp('display') },
      ],
    });
  };

  const handleIconContext = (e: React.MouseEvent, icon: DesktopIconConfig) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedIconIds([icon.id]);
    const isBin = Boolean(icon.isRecycleBin);
    const isPinned = pinnedAppIds.includes(icon.appId);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'open', label: 'Open', bold: true, action: () => openApp(icon.appId) },
        {
          id: 'pin',
          label: isPinned ? 'Remove from Quick Launch' : 'Add to Quick Launch',
          icon: '/xp/icons/favorites.png',
          action: () => togglePinApp(icon.appId),
        },
        ...(isBin
          ? [{ id: 'empty', label: 'Empty Recycle Bin', disabled: recycleItems.length === 0, action: () => { xpSound.play('recycle'); setRecycleItems([]); } }]
          : []),
        { id: 'sep', separator: true },
        {
          id: 'props',
          label: 'Properties',
          action: () =>
            openApp(
              icon.appId === 'computer' ? 'system-properties' : 'app-properties',
              icon.appId === 'computer' ? undefined : { targetAppId: icon.appId },
            ),
        },
      ],
    });
  };

  const handlePinnedContext = (e: React.MouseEvent, appId: AppId) => {
    e.preventDefault();
    e.stopPropagation();
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      bottomAnchor: true,
      items: [
        { id: 'open', label: 'Open', bold: true, action: () => openApp(appId) },
        { id: 'sep', separator: true },
        { id: 'unpin', label: 'Remove from Quick Launch', action: () => togglePinApp(appId) },
        { id: 'sep-p', separator: true },
        {
          id: 'props',
          label: 'Properties',
          action: () =>
            openApp(
              appId === 'computer' ? 'system-properties' : 'app-properties',
              appId === 'computer' ? undefined : { targetAppId: appId },
            ),
        },
      ],
    });
  };

  const handleStartAppContext = (e: React.MouseEvent, appId: AppId) => {
    e.preventDefault();
    e.stopPropagation();
    const isPinned = pinnedAppIds.includes(appId);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'open', label: 'Open', bold: true, action: () => { setStartMenuOpen(false); openApp(appId); } },
        {
          id: 'pin',
          label: isPinned ? 'Remove from Quick Launch' : 'Add to Quick Launch',
          icon: '/xp/icons/favorites.png',
          action: () => togglePinApp(appId),
        },
        { id: 'sep-sp', separator: true },
        {
          id: 'props',
          label: 'Properties',
          action: () => {
            setStartMenuOpen(false);
            openApp(
              appId === 'computer' ? 'system-properties' : 'app-properties',
              appId === 'computer' ? undefined : { targetAppId: appId },
            );
          },
        },
      ],
    });
  };

  const handleTaskContext = (e: React.MouseEvent, win: WindowInstance) => {
    e.preventDefault();
    e.stopPropagation();
    setStartMenuOpen(false);
    setVolumeOpen(false);
    const isPinned = pinnedAppIds.includes(win.appId);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      bottomAnchor: Boolean((e.target as Element).closest('.xp-taskbar')),
      items: [
        { id: 'restore', label: 'Restore', disabled: !win.minimized && !win.maximized, action: () => (win.minimized ? focusWindow(win.id) : maximizeWindow(win.id)) },
        { id: 'min', label: 'Minimize', disabled: win.minimized, action: () => minimizeWindow(win.id) },
        { id: 'max', label: 'Maximize', disabled: !win.resizable || win.maximized, action: () => maximizeWindow(win.id) },
        { id: 'sep-pin', separator: true },
        {
          id: 'pin',
          label: isPinned ? 'Remove from Quick Launch' : 'Add to Quick Launch',
          action: () => togglePinApp(win.appId),
        },
        ...(win.appId !== 'app-properties'
          ? [
              {
                id: 'props',
                label: 'Properties',
                action: () =>
                  openApp(
                    win.appId === 'computer' ? 'system-properties' : 'app-properties',
                    win.appId === 'computer' ? undefined : { targetAppId: win.appId },
                  ),
              },
            ]
          : []),
        { id: 'sep', separator: true },
        { id: 'close', label: 'Close', bold: true, action: () => closeWindow(win.id) },
      ],
    });
  };

  // Drag desktop icon
  const startIconDrag = (e: React.MouseEvent, icon: DesktopIconConfig) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const selected = e.ctrlKey ? (selectedIconIds.includes(icon.id) ? selectedIconIds.filter(id => id !== icon.id) : [...selectedIconIds, icon.id]) : selectedIconIds.includes(icon.id) ? selectedIconIds : [icon.id];
    setSelectedIconIds(selected);
    setDesktopFocused(true);
    if (settings.autoArrangeIcons || !selected.includes(icon.id)) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const dragged = icons.filter(i => selected.includes(i.id));
    let moved = false;

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      if (!moved) return;
      setIcons(prev => prev.map(item => {
        const origin = dragged.find(i => i.id === item.id);
        return !origin ? item : { ...item, customPosition: true,
          x: Math.max(0, Math.min(window.innerWidth - 108, origin.x + dx)),
          y: Math.max(0, Math.min(window.innerHeight - 136, origin.y + dy)),
        };
      }));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Desktop marquee box select
  const startMarquee = (e: React.MouseEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.xp-window, .xp-icon, .xp-taskbar, .xp-start-menu')) return;
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setCtxMenu(null);
    setDesktopFocused(true);
    setSelectedIconIds([]);
    const sx = e.clientX;
    const sy = e.clientY;
    const onMove = (ev: MouseEvent) => {
      setMarquee({ x1: sx, y1: sy, x2: ev.clientX, y2: ev.clientY });
      const lx = Math.min(sx, ev.clientX);
      const rx = Math.max(sx, ev.clientX);
      const ty = Math.min(sy, ev.clientY);
      const by = Math.max(sy, ev.clientY);
      const hit = icons
        .filter((ic) => ic.x + 70 >= lx && ic.x <= rx && ic.y + 70 >= ty && ic.y <= by)
        .map((ic) => ic.id);
      setSelectedIconIds(hit);
    };
    const onUp = () => {
      setMarquee(null);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const renderAppBody = (win: WindowInstance) => {
    switch (win.appId) {
      case 'about': return <AboutMe onOpenApp={openApp} onClose={() => closeWindow(win.id)} />;
      case 'resume': return <MyResume onOpenApp={openApp} onClose={() => closeWindow(win.id)} />;
      case 'projects': return <MyProjects key={String(win.props?.slug ?? '')} initialSlug={win.props?.slug as string | undefined} onClose={() => closeWindow(win.id)} />;
      case 'internet-explorer':
        return (
          <InternetExplorer
            initialUrl={win.props?.url as string | undefined}
            onTitleChange={(title) =>
              setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, title } : w)))
            }
            onClose={() => closeWindow(win.id)}
          />
        );
      case 'contact': return <ContactMe onClose={() => closeWindow(win.id)} />;
      case 'messenger': return <LiveMessengerList onContact={() => openApp('contact')} onOpenChat={(buddyId) => openApp('messenger-chat', { buddyId })} />;
      case 'messenger-chat':
        return (
          <LiveMessengerChat
            onClose={() => closeWindow(win.id)}
            onSelect={buddyId => openApp('messenger-chat', { buddyId })}
            bell={bell}
            initialBuddy={win.props?.buddyId as string | undefined}
            onNudge={() => triggerNudge(win.id)}
            onOpenApp={openApp}
          />
        );
      case 'control':
      case 'computer': return <MyComputer control={win.appId === 'control'} onOpenApp={openApp} />;
      case 'recycle':
        return (
          <RecycleBin
            items={recycleItems}
            onEmpty={() => setRecycleItems([])}
            onRestore={(id) => setRecycleItems((prev) => prev.filter((x) => x.id !== id))}
            onDelete={(id) => setRecycleItems((prev) => prev.filter((x) => x.id !== id))}
            onResetBin={() => setRecycleItems(INITIAL_RECYCLE_ITEMS)}
          />
        );
      case 'display':
        return (
          <DisplayProperties
            settings={settings}
            onChange={updateSettings}
            onTestScreenSaver={(mode) => setActiveScreenSaver(mode)}
            onResetIcons={() => setIcons(INITIAL_DESKTOP_ICONS)}
            onClose={() => closeWindow(win.id)}
          />
        );
      case 'system-properties':
        return (
          <SystemProperties
            onOpenApp={openApp}
            onResetIcons={() => setIcons(INITIAL_DESKTOP_ICONS)}
            onClose={() => closeWindow(win.id)}
          />
        );
      case 'app-properties': {
        const targetAppId = (win.props?.targetAppId as AppId | undefined) ?? 'projects';
        return (
          <AppProperties
            targetAppId={targetAppId}
            recycleCount={recycleItems.length}
            isPinned={pinnedAppIds.includes(targetAppId)}
            onTogglePin={togglePinApp}
            onOpenApp={(id) => openApp(id)}
            onEmptyRecycleBin={() => setRecycleItems([])}
            onClose={() => closeWindow(win.id)}
          />
        );
      }
      case 'winver':
        return <WinverDialog onClose={() => closeWindow(win.id)} />;
      case 'media-player': return <MediaPlayer key={String(win.props?.playRequest ?? '')}
        initialId={win.props?.videoId as string | undefined} systemVolume={settings.muted ? 0 : settings.volume} />;
      case 'ipod': return <IPodClassic />;
      case 'image-viewer':
        return (
          <ImageViewer
            key={String(win.props?.initialIndex ?? '')}
            initialIndex={win.props?.initialIndex as number | undefined}
            onClose={() => closeWindow(win.id)}
            onMinimize={() => minimizeWindow(win.id)}
            onMaximize={() => maximizeWindow(win.id)}
            maximized={win.maximized}
            onSetWallpaper={(id) => updateSettings({ wallpaperId: id })}
          />
        );
      case 'paint': return <Paint onClose={() => closeWindow(win.id)} onMinimize={() => minimizeWindow(win.id)} onMaximize={() => maximizeWindow(win.id)} maximized={win.maximized} />;
      case 'minesweeper': return <Minesweeper />;
      case 'calculator': return <Calculator active={activeWinId === win.id && !startMenuOpen && !ctxMenu && !volumeOpen && !activeScreenSaver && powerModal === 'none'} />;
      case 'notepad': return <Notepad onClose={() => closeWindow(win.id)} />;
      case 'cmd':
        return (
          <CommandPrompt
            onOpenApp={openApp}
            onSetTheme={(theme) => updateSettings({ theme })}
            onSetWallpaper={(wallpaperId) => updateSettings({ wallpaperId })}
            onPower={transitionPower}
            onClose={() => closeWindow(win.id)}
          />
        );
      case 'task-manager': return <TaskManager onNew={() => openApp('run')} onExit={() => closeWindow(win.id)} onMinimize={() => minimizeWindow(win.id)} windows={windows} onFocus={focusWindow} onCloseWin={closeWindow} />;
      case 'search': return <SearchCompanion recycleItems={recycleItems} onOpenApp={openApp} onClose={() => closeWindow(win.id)} />;
      case 'run': return <RunDialog onOpenApp={openApp} onPower={transitionPower} onClose={() => closeWindow(win.id)} />;
      case 'help': return <HelpCenter onOpenApp={openApp} />;
      default: return null;
    }
  };

  // Non-desktop power states
  if (power === 'boot') return <BootScreen onDone={finishBoot} quickStart={!!resumeUser} />;
  if (power === 'powered-off') return <PoweredOffScreen onPowerOn={() => setPower('boot')} />;
  if (power === 'bsod') return <BsodScreen onReboot={() => transitionPower('restarting')} />;
  if (power === 'login' || power === 'logging-on' || power === 'logging-off' || power === 'shutting-down' || power === 'restarting') {
    return (
      <LoginScreen
        mode={power}
        onLogin={handleLogin}
        onRestart={() => transitionPower('restarting')}
      />
    );
  }

  const wp = settings.wallpaperId === 'none' ? null : getWallpaperById(settings.wallpaperId);
  const bgStyle: React.CSSProperties = !wp
    ? { backgroundColor: settings.backgroundColor }
    : settings.wallpaperFit === 'tile'
      ? { backgroundColor: settings.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'repeat', backgroundSize: 'auto' }
      : settings.wallpaperFit === 'center'
        ? { backgroundColor: settings.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: 'auto' }
        : settings.wallpaperFit === 'contain'
          ? { backgroundColor: settings.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: 'contain' }
          : { backgroundColor: settings.backgroundColor, backgroundImage: `url('${wp.src}')`, backgroundRepeat: 'no-repeat', backgroundPosition: wp.id === 'hills' ? '25% center' : 'center', backgroundSize: wp.id === 'hills' ? 'cover' : '100% 100%' };

  return (
    <>
    <div inert={power === 'standby'} style={{ width: '100%', height: '100%', position: 'relative' }} onPointerDownCapture={e => {
      const el = e.target as Element;
      if (!el.closest('.xp-context-menu')) {
        setCtxMenu(null);
        if (!el.closest('.xp-start-menu, #start-button')) setStartMenuOpen(false);
        if (!el.closest('.xp-volume-popup, [data-volume]')) setVolumeOpen(false);
      }
      if (!el.closest('.xp-balloon')) setBalloonVisible(false);
    }}>
      <main
        className="xp-desktop"
        style={bgStyle}
        onMouseDown={startMarquee}
        onContextMenu={handleDesktopContext}
        aria-label="Desktop"
      >
        {/* Desktop Icons */}
        {settings.showDesktopIcons &&
          icons.map((ic) => {
            const iconSrc = ic.isRecycleBin
              ? recycleItems.length > 0
                ? '/xp/icons/recycle-full.png'
                : '/xp/icons/recycle-empty.png'
              : ic.icon;
            const selected = selectedIconIds.includes(ic.id);
            return (
              <button
                key={ic.id}
                type="button"
                className={`xp-icon ${selected ? 'selected' : ''} ${settings.largeIcons ? 'large' : ''}`}
                style={{ left: ic.x, top: ic.y }}
                onMouseDown={(e) => startIconDrag(e, ic)}
                onDoubleClick={() => {
                  const now = Date.now();
                  if (now - lastIconOpenRef.current < 200) return;
                  lastIconOpenRef.current = now;
                  lastIconTapRef.current = null;
                  openApp(ic.appId);
                }}
                onClick={(e) => {
                  const now = Date.now();
                  if (e.detail === 0) {
                    lastIconOpenRef.current = now;
                    openApp(ic.appId);
                    return;
                  }
                  if (window.matchMedia('(pointer: coarse)').matches) {
                    const prev = lastIconTapRef.current;
                    if (prev && prev.id === ic.id && now - prev.time < 420) {
                      lastIconTapRef.current = null;
                      lastIconOpenRef.current = now;
                      openApp(ic.appId);
                    } else {
                      lastIconTapRef.current = { id: ic.id, time: now };
                    }
                  }
                }}
                onContextMenu={(e) => handleIconContext(e, ic)}
              >
                <img src={iconSrc} alt="" draggable={false} />
                <span className="xp-icon-label">{ic.label}</span>
              </button>
            );
          })}

        {/* Marquee Box */}
        {marquee && (
          <div
            className="xp-marquee"
            style={{
              left: Math.min(marquee.x1, marquee.x2),
              top: Math.min(marquee.y1, marquee.y2),
              width: Math.abs(marquee.x2 - marquee.x1),
              height: Math.abs(marquee.y2 - marquee.y1),
            }}
          />
        )}

        {/* Windows */}
        {windows.map((win) => (
          <WindowFrame
            key={win.id}
            win={win}
            isActive={win.id === activeWinId}
            onFocus={() => { if (activeWinId !== win.id) focusWindow(win.id); }}
            onMenu={e => handleTaskContext(e, win)}
            onHelp={() => openApp('help')}
            onMinimize={() => minimizeWindow(win.id)}
            onMaximize={() => maximizeWindow(win.id)}
            onClose={() => closeWindow(win.id)}
            onMove={(x, y) => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, x, y } : w)))}
            onResize={(rect) => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, ...rect } : w)))}
          >
            {renderAppBody(win)}
          </WindowFrame>
        ))}
      </main>

      {/* Start Menu */}
      {startMenuOpen && (
        <StartMenu
          recent={recent}
          userName={activeUserName}
          userVariant={userType}
          onOpenApp={openApp}
          onAppContext={handleStartAppContext}
          onLogOff={() => { setPowerModal('logoff'); xpSound.play('default', 0.5); }}
          onShutDown={() => { setPowerModal('shutdown'); xpSound.play('default', 0.5); }}
          onClose={() => setStartMenuOpen(false)}
        />
      )}

      {/* Welcome Balloon */}
      {balloonVisible && (
        <BalloonTip
          title={PORTFOLIO.welcomeTitle}
          body={PORTFOLIO.welcomeBody}
          onDismiss={() => setBalloonVisible(false)}
          onAction={() => openApp('projects')}
        />
      )}

      {/* Bell Live Messenger Pop-up Toast */}
      {bellToastOpen && !bellQuickOpen && !balloonVisible && !volumeOpen && (
        <BellToast
          onOpenChat={() => openApp('messenger-chat', { buddyId: 'bot' })}
          onDismiss={() => setBellToastOpen(false)}
        />
      )}

      {/* Compact Bell Quick Chat Popup (Alt+B) */}
      {bellQuickOpen && (
        <BellQuickChat
          bell={bell}
          onExpand={() => {
            setBellQuickOpen(false);
            openApp('messenger-chat', { buddyId: 'bot' });
          }}
          onClose={() => setBellQuickOpen(false)}
        />
      )}

      {/* Taskbar */}
      <Taskbar
        onBarContext={handleBarContext}
        windows={windows}
        activeWindowId={activeWinId}
        pinnedAppIds={pinnedAppIds}
        startMenuOpen={startMenuOpen}
        volumeOpen={volumeOpen}
        settings={settings}
        onToggleStart={() => {
          xpSound.unlock();
          xpSound.play('start', 0.4);
          setVolumeOpen(false);
          setCtxMenu(null);
          setStartMenuOpen((v) => !v);
        }}
        onTaskClick={(win) => {
          setStartMenuOpen(false);
          if (win.id === activeWinId && !win.minimized) minimizeWindow(win.id);
          else {
            xpSound.play('restore', 0.45);
            focusWindow(win.id);
          }
        }}
        onTaskContext={handleTaskContext}
        onPinnedContext={handlePinnedContext}
        onOpenApp={openApp}
        onToggleVolume={() => {
          setStartMenuOpen(false);
          setCtxMenu(null);
          setBalloonVisible(false);
          setBellToastOpen(false);
          setVolumeOpen((v) => !v);
        }}
        onVolumeChange={(volume, muted) => updateSettings({ volume, muted })}
        onShowWelcome={() => {
          setBellToastOpen(false);
          setBalloonVisible(true);
          xpSound.play('balloon', 0.6);
        }}
        onTestDing={() => xpSound.play('ding', 0.6)}
      />

      {/* Right-click Context Menu */}
      {ctxMenu && (
        <ContextMenu
          x={ctxMenu.x}
          y={ctxMenu.y}
          bottomAnchor={ctxMenu.bottomAnchor}
          items={ctxMenu.items}
          onClose={() => setCtxMenu(null)}
        />
      )}

      {/* Power Dialogs */}
      {powerModal === 'logoff' && (
        <LogOffDialog
          onSwitchUser={() => {
            setPowerModal('none');
            setPower('login');
          }}
          onLogOff={() => transitionPower('logging-off')}
          onCancel={() => setPowerModal('none')}
        />
      )}
      {powerModal === 'shutdown' && (
        <ShutDownDialog
          onStandBy={() => transitionPower('standby')}
          onTurnOff={() => transitionPower('shutting-down')}
          onRestart={() => transitionPower('restarting')}
          onCancel={() => setPowerModal('none')}
        />
      )}

      {/* Alt+Tab Switcher */}
      {altTab.open && <AltTabOverlay windows={[...windows].sort((a,b) => b.zIndex - a.zIndex)} selectedIndex={altTab.idx} />}

      {/* Screensaver */}
      {activeScreenSaver && <ScreenSaver mode={activeScreenSaver} onExit={() => setActiveScreenSaver(null)} />}

      {/* Optional CRT Scanlines */}
      {settings.crtScanlines && <div className="crt-overlay" />}
    </div>
    {power === 'standby' && <StandByScreen onWake={() => setPower('desktop')} />}
    </>
  );
}
