import React, { useState } from 'react';
import { APP_REGISTRY } from '../data/apps';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import { xpSound } from '../lib/sound';
import type { AppId } from '../types/os';

interface AppMeta {
  fileType: string;
  description: string;
  location: string;
  target: string;
  startIn: string;
  size: string;
  shortcutKey: string;
  version: string;
  modified: string;
  highlights: string[];
}

const APP_METADATA: Record<Exclude<AppId, 'app-properties'>, AppMeta> = {
  about: {
    fileType: 'Portfolio Profile (.exe)',
    description: 'Interactive XP Explorer profile featuring Kaushal Kumar’s bio, social links, tech stack, and creative tools.',
    location: 'C:\\Users\\Kaushal\\Desktop',
    target: 'C:\\Program Files\\KaushalXP\\AboutMe.exe',
    startIn: 'C:\\Program Files\\KaushalXP',
    size: '412 KB (3 sections, 18 icons)',
    shortcutKey: 'None',
    version: '2.0.2026',
    modified: 'Dec 30, 2026',
    highlights: ['Official brand SVGs for Skills & Software', 'Collapsible XP task pane', 'Links to Projects, Resume & Contact'],
  },
  resume: {
    fileType: 'Adobe Acrobat Document (.pdf)',
    description: 'Printable, zoomable curriculum vitae with full skills, projects, RINL & NIST experience, and education.',
    location: 'C:\\Users\\Kaushal\\Desktop',
    target: 'C:\\Users\\Kaushal\\Documents\\Kaushal_Kumar_Resume.pdf',
    startIn: 'C:\\Users\\Kaushal\\Documents',
    size: '148 KB (1 page PDF)',
    shortcutKey: 'None',
    version: '2026.1',
    modified: 'Dec 29, 2026',
    highlights: ['Stepped zoom (70% – 150%)', 'Print-friendly layout', 'Live links to Ragvion, Nexarion, GitHub & LinkedIn'],
  },
  projects: {
    fileType: 'Web Application Showcase',
    description: 'Project gallery featuring Ragvion, Nexarion, and the Video Editing Portfolio with HD demos.',
    location: 'C:\\Users\\Kaushal\\Desktop',
    target: 'https://www.ragvion.in',
    startIn: 'C:\\Program Files\\KaushalXP\\Projects',
    size: '14.4 MB (3 HD demos, 11 screenshots)',
    shortcutKey: 'None',
    version: '2.4.0',
    modified: 'Dec 29, 2026',
    highlights: PORTFOLIO_PROJECTS.map((p) => `${p.title} — ${p.category} (${p.liveUrl.replace(/^https?:\/\//, '')})`),
  },
  contact: {
    fileType: 'Mail Composer (Outlook Express)',
    description: 'Direct contact composer for sending project inquiries, freelance requests, or collaboration messages.',
    location: 'C:\\Users\\Kaushal\\Desktop',
    target: `mailto:${PORTFOLIO.email}`,
    startIn: 'C:\\Program Files\\Outlook Express',
    size: '284 KB',
    shortcutKey: 'None',
    version: '6.0.2900',
    modified: 'Dec 29, 2026',
    highlights: [`Email: ${PORTFOLIO.email}`, `Phone: ${PORTFOLIO.phone}`, `Location: ${PORTFOLIO.location}`],
  },
  'internet-explorer': {
    fileType: 'Web Browser Application (.exe)',
    description: 'Authentic Internet Explorer 6.0 SP2 interface with MSN Start Page, Auto Mode (Lite Reader + Live Frame), and Favorites.',
    location: 'C:\\Program Files\\Internet Explorer',
    target: 'C:\\Program Files\\Internet Explorer\\iexplore.exe',
    startIn: 'C:\\Program Files\\Internet Explorer',
    size: '1.86 MB',
    shortcutKey: 'None',
    version: '6.0.2900.2180 (SP2)',
    modified: 'Dec 29, 2026',
    highlights: ['SSRF-guarded Lite Reader proxy', 'Live Frame support for interactive SPAs', 'Built-in web search & YouTube strip'],
  },
  messenger: {
    fileType: 'Instant Messaging Client (.exe)',
    description: 'Windows Live Messenger contact list for starting conversations with Bell (AI assistant) and team buddies.',
    location: 'C:\\Program Files\\MSN Messenger',
    target: 'C:\\Program Files\\MSN Messenger\\msnmsgr.exe',
    startIn: 'C:\\Program Files\\MSN Messenger',
    size: '960 KB',
    shortcutKey: 'None',
    version: '7.5.0324',
    modified: 'Dec 29, 2026',
    highlights: ['Search & A–Z sort contacts', 'Direct access to Bell AI chat', 'Authentic WLM XP chrome'],
  },
  'messenger-chat': {
    fileType: 'AI Assistant Chat Window (.exe)',
    description: 'Live conversation window with Bell, the animated pixel-art calico cat powered by Groq.',
    location: 'C:\\Program Files\\MSN Messenger',
    target: 'C:\\Program Files\\MSN Messenger\\bellchat.exe',
    startIn: 'C:\\Program Files\\MSN Messenger',
    size: '612 KB',
    shortcutKey: 'Alt+B',
    version: '1.0 (Groq)',
    modified: 'Dec 30, 2026',
    highlights: ['Live pixel-art idle & typing cat animations', 'Press Alt+B anywhere for Quick Chat popup', 'Can open portfolio apps via chat'],
  },
  control: {
    fileType: 'System Folder',
    description: 'Central configuration hub linking Display Properties, System Properties, and desktop settings.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\control.exe',
    startIn: 'C:\\WINDOWS\\system32',
    size: '196 KB (Virtual Folder)',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Appearance & Luna Themes', 'System information & device settings', 'Taskbar & desktop options'],
  },
  computer: {
    fileType: 'System Folder',
    description: 'Browse portfolio drives, apps, system properties, and shortcuts from My Computer.',
    location: 'Desktop',
    target: '::{20D04FE0-3AEA-1069-A2D8-08002B30309D}',
    startIn: 'C:\\WINDOWS',
    size: 'System Virtual Folder',
    shortcutKey: 'None',
    version: '5.1.2600 (SP3)',
    modified: 'Dec 29, 2026',
    highlights: ['Quick access to Portfolio Drive (D:)', 'Links to Control Panel & System Properties', 'Shows available XP apps'],
  },
  recycle: {
    fileType: 'System Folder',
    description: 'Temporary storage for deleted portfolio drafts and desktop items that can be restored or emptied.',
    location: 'C:\\RECYCLER',
    target: '::{645FF040-5081-101B-9F08-00AA002F954E}',
    startIn: 'C:\\RECYCLER',
    size: 'Managed dynamically',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Dynamic full/empty bin icon', 'Restore individual files anytime', 'Authentic recycle sound effect'],
  },
  display: {
    fileType: 'Control Panel Applet (.cpl)',
    description: 'Customize Windows XP Luna themes, wallpapers, position modes, screen savers, and display settings.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\desk.cpl',
    startIn: 'C:\\WINDOWS\\system32',
    size: '248 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 30, 2026',
    highlights: ['3 Luna themes (Blue, Olive Green, Silver)', `${XP_WALLPAPERS.length} wallpapers including Portfolio Hills`, 'Starfield, Mystify & XP Logo screen savers'],
  },
  'system-properties': {
    fileType: 'Control Panel Applet (.cpl)',
    description: 'View OS details, registered owner, hardware specs, and system restore options for KaushalKumar XP.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\sysdm.cpl',
    startIn: 'C:\\WINDOWS\\system32',
    size: '312 KB',
    shortcutKey: 'None',
    version: '5.1.2600 (SP3)',
    modified: 'Dec 29, 2026',
    highlights: ['Two-row classic XP tab layout', 'Portfolio OS hardware & build details', 'One-click icon reset'],
  },
  winver: {
    fileType: 'System Information Dialog (.exe)',
    description: 'Displays version and licensing details for KaushalKumar XP Portfolio Edition.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\winver.exe',
    startIn: 'C:\\WINDOWS\\system32',
    size: '48 KB',
    shortcutKey: 'None',
    version: 'SP3 Build 2600',
    modified: 'Dec 29, 2026',
    highlights: ['Launchable from Run -> winver', 'Global XP branding banner', 'Classic XP legal info layout'],
  },
  'media-player': {
    fileType: 'Multimedia Player (.exe)',
    description: 'Windows Media Player with Iron Man clips, music videos, local MP3 tracks and live audio visualizations.',
    location: 'C:\\Program Files\\Windows Media Player',
    target: 'C:\\Program Files\\Windows Media Player\\wmplayer.exe',
    startIn: 'C:\\Program Files\\Windows Media Player',
    size: '4.12 MB',
    shortcutKey: 'None',
    version: '9.0.0.3250',
    modified: 'Dec 29, 2026',
    highlights: ['Real-time FFT & waveform visualization', 'Synced playback with iPod Classic', '7 local MP3 tracks'],
  },
  ipod: {
    fileType: 'Portable Music Player App',
    description: 'Interactive iPod Classic 6th-gen simulator with working rotational Click Wheel and official album artwork.',
    location: 'C:\\Program Files\\KaushalXP\\iPod',
    target: 'C:\\Program Files\\KaushalXP\\iPod\\iPodClassic.exe',
    startIn: 'C:\\Program Files\\KaushalXP\\iPod',
    size: '47.2 MB (7 MP3 tracks, 7 covers)',
    shortcutKey: 'None',
    version: '6.0 Classic',
    modified: 'Dec 29, 2026',
    highlights: ['Drag-to-scroll Click Wheel + click tick audio', 'Silver & Black case finish settings', '400×400 album cover previews'],
  },
  'image-viewer': {
    fileType: 'Image Viewer Utility (.exe)',
    description: 'Browse the full Windows XP wallpaper collection and set any image as your desktop background.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\shimgvw.dll',
    startIn: 'C:\\Users\\Kaushal\\Pictures',
    size: '1.94 MB',
    shortcutKey: 'None',
    version: '6.0.2900',
    modified: 'Dec 29, 2026',
    highlights: [`${XP_WALLPAPERS.length} built-in wallpapers`, 'One-click Set as Wallpaper', 'Previous / Next & zoom controls'],
  },
  paint: {
    fileType: 'Graphics Editor (.exe)',
    description: 'Classic MS Paint / JS Paint canvas for sketching, doodling, and retro pixel drawing.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\mspaint.exe',
    startIn: 'C:\\Users\\Kaushal\\Pictures',
    size: '342 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Classic Windows XP toolbar layout', 'Open in new tab option', 'Full drawing canvas'],
  },
  minesweeper: {
    fileType: 'Game Application (.exe)',
    description: 'Classic grid-based logic puzzle game with flags, timer, and smiley reset button.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\winmine.exe',
    startIn: 'C:\\WINDOWS\\system32',
    size: '119 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Left-click reveal, right-click flag', 'Live mine counter & timer', 'Authentic classic grid'],
  },
  calculator: {
    fileType: 'Utility Application (.exe)',
    description: 'Classic Windows XP calculator with full keyboard input support.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\calc.exe',
    startIn: 'C:\\WINDOWS\\system32',
    size: '114 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Keyboard shortcuts supported when active', 'Standard arithmetic operations', 'Crisp XP button chrome'],
  },
  notepad: {
    fileType: 'Text Editor (.exe)',
    description: 'Lightweight plain-text editor with classic XP menu bar and local note editing.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\notepad.exe',
    startIn: 'C:\\Users\\Kaushal\\Documents',
    size: '69 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Instant plain-text editing', 'Classic File / Edit / Help menus', 'Clean monospace editor'],
  },
  cmd: {
    fileType: 'Command Interpreter (.exe)',
    description: 'Interactive DOS/XP command prompt with easter eggs like neofetch, theme, wallpaper, and bsod.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\cmd.exe',
    startIn: 'C:\\Users\\Kaushal',
    size: '389 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Try: help, neofetch, theme olive, wallpaper azul', 'Launch any portfolio app by name', 'Classic black console + blinking cursor'],
  },
  'task-manager': {
    fileType: 'System Monitor (.exe)',
    description: 'View running portfolio windows, switch focus, launch new tasks, or close apps.',
    location: 'C:\\WINDOWS\\system32',
    target: 'C:\\WINDOWS\\system32\\taskmgr.exe',
    startIn: 'C:\\WINDOWS\\system32',
    size: '136 KB',
    shortcutKey: 'Ctrl+Shift+Esc',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Also opens with Ctrl+Alt+Del', 'Live list of active desktop windows', 'End Task & Switch To controls'],
  },
  search: {
    fileType: 'Search Companion (.exe)',
    description: 'Search apps, projects, and desktop items alongside the animated pixel-art Detective Fox companion.',
    location: 'C:\\WINDOWS\\srchasst',
    target: 'C:\\WINDOWS\\srchasst\\srch.exe',
    startIn: 'C:\\WINDOWS\\srchasst',
    size: '520 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Animated Detective Fox mascot', 'Instant search across apps & projects', 'Click results to open directly'],
  },
  run: {
    fileType: 'System Command Launcher',
    description: 'Launch any portfolio app, command, or dialog (such as winver, cmd, calc, or projects) by name.',
    location: 'C:\\WINDOWS\\system32',
    target: 'Shell::RunDialog',
    startIn: 'C:\\Users\\Kaushal',
    size: '64 KB',
    shortcutKey: 'None',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Supports aliases like winver, sysdm.cpl, desk.cpl', 'Type a URL to open in IE6', 'Press Escape to dismiss'],
  },
  help: {
    fileType: 'Help Center (.exe)',
    description: 'Quick guide covering shortcuts, themes, easter eggs, and portfolio navigation tips.',
    location: 'C:\\WINDOWS\\PCHealth\\HelpCtr',
    target: 'C:\\WINDOWS\\PCHealth\\HelpCtr\\Binaries\\HelpCtr.exe',
    startIn: 'C:\\WINDOWS\\PCHealth\\HelpCtr',
    size: '742 KB',
    shortcutKey: 'F1',
    version: '5.1.2600',
    modified: 'Dec 29, 2026',
    highlights: ['Press F1 anytime to open', 'Documents themes, shortcuts & easter eggs', 'Direct launcher buttons'],
  },
};

type PropTab = 'general' | 'shortcut' | 'summary';

interface AppPropertiesProps {
  targetAppId: AppId;
  recycleCount: number;
  isPinned: boolean;
  onTogglePin: (appId: AppId) => void;
  onOpenApp: (appId: AppId) => void;
  onEmptyRecycleBin: () => void;
  onClose: () => void;
}

export const AppProperties: React.FC<AppPropertiesProps> = ({
  targetAppId,
  recycleCount,
  isPinned,
  onTogglePin,
  onOpenApp,
  onEmptyRecycleBin,
  onClose,
}) => {
  const [tab, setTab] = useState<PropTab>('general');
  const safeId = (targetAppId === 'app-properties' ? 'projects' : targetAppId) as Exclude<AppId, 'app-properties'>;
  const def = APP_REGISTRY[safeId];
  const meta = APP_METADATA[safeId];
  const iconSrc = safeId === 'recycle'
    ? recycleCount > 0 ? '/xp/icons/recycle-full.png' : '/xp/icons/recycle-empty.png'
    : def.icon;
  const dynamicSize = safeId === 'recycle'
    ? `${recycleCount} item${recycleCount === 1 ? '' : 's'} (${recycleCount * 14} KB)`
    : meta.size;

  const tabs: Array<{ id: PropTab; label: string }> = [
    { id: 'general', label: 'General' },
    { id: 'shortcut', label: 'Shortcut' },
    { id: 'summary', label: 'Summary' },
  ];

  const rowStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '86px 1fr',
    gap: 8,
    fontSize: 11,
    lineHeight: 1.45,
    color: '#000',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '10px 10px 9px', background: '#ece9d8', fontFamily: 'Tahoma, sans-serif' }}>
      {/* Classic XP Tab Strip */}
      <div style={{ display: 'flex', gap: 1, paddingLeft: 2, position: 'relative', zIndex: 2 }}>
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: active ? '4px 10px 5px' : '3px 9px 3px',
                fontSize: 11,
                border: '1px solid #919b9c',
                borderTop: active ? '2px solid #e68b2c' : '1px solid #919b9c',
                borderBottom: active ? '1px solid #fcfcfe' : '1px solid #919b9c',
                borderRadius: '3px 3px 0 0',
                background: active ? '#fcfcfe' : 'linear-gradient(180deg, #fff 0%, #ece9d8 100%)',
                marginBottom: active ? -1 : 1,
                marginTop: active ? 0 : 2,
                color: '#000',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Cream Panel */}
      <div style={{ flex: 1, background: '#fcfcfe', border: '1px solid #919b9c', padding: '14px 14px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Header with App Icon */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={iconSrc} alt="" style={{ width: 34, height: 34, objectFit: 'contain', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#000', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {def.title}
            </div>
            <div style={{ fontSize: 10.5, color: '#555', textTransform: 'capitalize' }}>
              {def.category} · v{meta.version}
            </div>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #d4d0c8', margin: '1px 0' }} />

        {tab === 'general' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Type of file:</span>
              <span>{meta.fileType}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Description:</span>
              <span>{meta.description}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #d4d0c8', margin: '2px 0' }} />
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Location:</span>
              <span style={{ fontFamily: 'var(--xp-mono)', fontSize: 10.5, wordBreak: 'break-all' }}>{meta.location}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Size:</span>
              <span>{dynamicSize}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Modified:</span>
              <span>{meta.modified}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #d4d0c8', margin: '2px 0' }} />
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Attributes:</span>
              <div style={{ display: 'flex', gap: 14, fontSize: 11 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#555' }}>
                  <input type="checkbox" checked readOnly disabled />
                  Read-only
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#555' }}>
                  <input type="checkbox" checked={false} readOnly disabled />
                  Hidden
                </label>
              </div>
            </div>
            {safeId === 'recycle' && (
              <div style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="xp-btn"
                  disabled={recycleCount === 0}
                  onClick={() => {
                    xpSound.play('recycle');
                    onEmptyRecycleBin();
                  }}
                >
                  Empty Recycle Bin
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'shortcut' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Target type:</span>
              <span>{meta.fileType}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Target:</span>
              <input className="xp-input" readOnly value={meta.target} style={{ width: '100%', fontSize: 10.5, fontFamily: 'var(--xp-mono)', background: '#f5f4f0' }} />
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Start in:</span>
              <input className="xp-input" readOnly value={meta.startIn} style={{ width: '100%', fontSize: 10.5, fontFamily: 'var(--xp-mono)', background: '#f5f4f0' }} />
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Shortcut key:</span>
              <span style={{ fontWeight: meta.shortcutKey === 'None' ? 400 : 700, color: meta.shortcutKey === 'None' ? '#444' : '#0054e3' }}>
                {meta.shortcutKey}
              </span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Run:</span>
              <span>Normal window ({def.width} × {def.height})</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Quick Launch:</span>
              <span>{isPinned ? 'Pinned to taskbar' : 'Not pinned'}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #d4d0c8', margin: '2px 0' }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
              <button type="button" className="xp-btn" onClick={() => onOpenApp(safeId)}>
                Open {def.shortTitle ?? def.title}
              </button>
              <button type="button" className="xp-btn" onClick={() => onTogglePin(safeId)}>
                {isPinned ? 'Unpin from Quick Launch' : 'Pin to Quick Launch'}
              </button>
            </div>
          </div>
        )}

        {tab === 'summary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Publisher:</span>
              <span>{PORTFOLIO.fullName} ({PORTFOLIO.osLabel})</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Version:</span>
              <span>{meta.version}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Resizable:</span>
              <span>{def.resizable ? 'Yes' : 'No (fixed dialog)'}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Instance:</span>
              <span>{def.singleInstance ? 'Single instance' : 'Multiple windows allowed'}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: '#444' }}>Run aliases:</span>
              <span style={{ fontFamily: 'var(--xp-mono)', fontSize: 10.5 }}>{def.aliases.join(', ')}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #d4d0c8', margin: '2px 0' }} />
            <div style={{ fontSize: 11, fontWeight: 700, color: '#003c74' }}>Highlights</div>
            <ul style={{ margin: '0 0 0 16px', padding: 0, fontSize: 11, lineHeight: 1.5, color: '#111' }}>
              {meta.highlights.map((item) => (
                <li key={item} style={{ marginBottom: 2 }}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom XP Dialog Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 8, flexShrink: 0 }}>
        <button type="button" className="xp-btn" style={{ minWidth: 72 }} onClick={onClose}>OK</button>
        <button type="button" className="xp-btn" style={{ minWidth: 72 }} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};
