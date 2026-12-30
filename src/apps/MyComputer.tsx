import React, { useState } from 'react';
import { APP_REGISTRY } from '../data/apps';
import { XP_WALLPAPERS } from '../data/wallpapers';
import type { AppId } from '../types/os';

interface FsEntry {
  name: string;
  icon: string;
  meta: string;
  kind: 'folder' | 'app' | 'wallpaper';
  target?: string;
  appId?: AppId;
  wpIndex?: number;
}

const LOCATIONS: Record<string, { label: string; items: FsEntry[] }> = {
  control: {
    label: 'Control Panel',
    items: [
      { name: 'Display', icon: '/xp/icons/display.png', meta: 'Themes and desktop', kind: 'app', appId: 'display' },
      { name: 'System', icon: '/xp/icons/computer.png', meta: 'System properties', kind: 'app', appId: 'system-properties' },
      { name: 'Task Manager', icon: '/xp/icons/chart.png', meta: 'Applications and performance', kind: 'app', appId: 'task-manager' },
      { name: 'Help and Support', icon: '/xp/icons/help.png', meta: 'Windows XP help', kind: 'app', appId: 'help' },
    ],
  },
  root: {
    label: 'My Computer',
    items: [
      { name: 'Local Disk (C:)', icon: '/xp/icons/drive.png', meta: 'System — Windows XP', kind: 'folder', target: 'c' },
      { name: 'Portfolio Drive (D:)', icon: '/xp/icons/drive.png', meta: 'Projects & Assets', kind: 'folder', target: 'd' },
      { name: 'CD/DVD Drive (E:)', icon: '/xp/icons/cd-drive.png', meta: 'XP Media Disc', kind: 'app', appId: 'media-player' },
      { name: 'Shared Documents', icon: '/xp/icons/my-docs.png', meta: 'Resume & Bio', kind: 'folder', target: 'docs' },
      { name: 'My Pictures (XP Wallpapers)', icon: '/xp/icons/my-pictures.png', meta: `${XP_WALLPAPERS.length} wallpapers`, kind: 'folder', target: 'pics' },
      { name: 'Control Panel', icon: '/xp/icons/control-panel-xp.png', meta: 'Change settings', kind: 'folder', target: 'control' },
    ],
  },
  c: {
    label: 'C:\\',
    items: [
      { name: 'WINDOWS', icon: '/xp/icons/folder.png', meta: 'XP System Assets', kind: 'app', appId: 'display' },
      { name: 'Program Files', icon: '/xp/icons/programs.png', meta: 'Installed Applications', kind: 'app', appId: 'help' },
      { name: 'cmd.exe', icon: '/xp/icons/cmd-xp.svg', meta: 'Command Prompt', kind: 'app', appId: 'cmd' },
      { name: 'notepad.exe', icon: '/xp/icons/notepad-xp.png', meta: 'Text Editor', kind: 'app', appId: 'notepad' },
      { name: 'mspaint.exe', icon: '/xp/icons/paint-xp.png', meta: 'XP Paint', kind: 'app', appId: 'paint' },
      { name: 'winmine.exe', icon: '/xp/icons/mine-xp.png', meta: 'Minesweeper', kind: 'app', appId: 'minesweeper' },
    ],
  },
  d: {
    label: 'D:\\Portfolio',
    items: [
      { name: 'My Projects', icon: APP_REGISTRY.projects.icon, meta: 'Project Gallery', kind: 'app', appId: 'projects' },
      { name: 'My Resume', icon: '/xp/icons/checklist.png', meta: 'Printable CV', kind: 'app', appId: 'resume' },
      { name: 'About Me', icon: '/xp/icons/users.png', meta: 'Bio & Skills', kind: 'app', appId: 'about' },
      { name: 'Contact Me', icon: '/xp/icons/outlook-express.svg', meta: 'Send a Message', kind: 'app', appId: 'contact' },
      { name: 'iPod Classic', icon: '/xp/icons/ipod-xp.png', meta: 'Click-Wheel Player', kind: 'app', appId: 'ipod' },
    ],
  },
  docs: {
    label: 'Shared Documents',
    items: [
      { name: 'About_Me.doc', icon: '/xp/icons/doc.png', meta: 'Portfolio Bio', kind: 'app', appId: 'about' },
      { name: 'Resume_Latest.pdf', icon: '/xp/icons/resume.png', meta: 'CV Document', kind: 'app', appId: 'resume' },
      { name: 'Scratch_Notes.txt', icon: '/xp/icons/notepad.png', meta: 'Notepad', kind: 'app', appId: 'notepad' },
    ],
  },
  pics: {
    label: 'My Pictures',
    items: XP_WALLPAPERS.map((wp, idx) => ({
      name: `${wp.name}.jpg`,
      icon: '/xp/icons/pictures.png',
      meta: 'Windows XP Wallpaper',
      kind: 'wallpaper' as const,
      wpIndex: idx,
    })),
  },
};

export const MyComputer: React.FC<{ control?: boolean; onOpenApp: (id: AppId, props?: Record<string, unknown>) => void }> = ({ control, onOpenApp }) => {
  const [loc, setLoc] = useState(control ? 'control' : 'root');
  const current = LOCATIONS[loc] ?? LOCATIONS.root;

  const activate = (item: FsEntry) => {
    if (item.kind === 'folder' && item.target) setLoc(item.target);
    else if (item.kind === 'app' && item.appId) onOpenApp(item.appId);
    else if (item.kind === 'wallpaper') onOpenApp('image-viewer', { initialIndex: item.wpIndex ?? 0 });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="xp-toolbar">
        <button type="button" className="xp-tb-action" disabled={loc === 'root'} onClick={() => setLoc('root')}>
          <img src="/xp/icons/go.png" alt="" style={{ transform: 'scaleX(-1)' }} />
          <span>Up</span>
        </button>
        <div className="xp-tb-sep" />
        <button type="button" className="xp-tb-action" onClick={() => onOpenApp('search')}>
          <img src="/xp/icons/search.png" alt="" />
          <span>Search</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={() => setLoc('control')}>
          <img src="/xp/icons/display.png" alt="" />
          <span>Control Panel</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={() => onOpenApp('recycle')}>
          <img src="/xp/icons/recycle-full.png" alt="" />
          <span>Recycle Bin</span>
        </button>
      </div>

      <div className="xp-addressbar">
        <span className="xp-address-label">Address</span>
        <div className="xp-address-input-wrap">
          <img src="/xp/icons/computer.png" alt="" />
          <input className="xp-address-input" value={current.label} readOnly />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        <aside style={{ width: 176, background: 'var(--xp-pane-bg)', padding: 8, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ borderRadius: '3px 3px 0 0', overflow: 'hidden' }}>
            <div style={{ background: 'var(--xp-pane-card-head)', padding: '5px 8px', fontWeight: 700, color: 'var(--xp-pane-card-text)' }}>System Tasks</div>
            <div style={{ background: 'var(--xp-pane-card-body)', padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <button type="button" onClick={() => onOpenApp('system-properties')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>View system information</button>
              <button type="button" onClick={() => setLoc('control')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>Change a setting</button>
              <button type="button" onClick={() => onOpenApp('task-manager')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>View system performance</button>
              <button type="button" onClick={() => onOpenApp('help')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>Help & Support</button>
            </div>
          </div>

          <div style={{ borderRadius: '3px 3px 0 0', overflow: 'hidden' }}>
            <div style={{ background: 'var(--xp-pane-card-head)', padding: '5px 8px', fontWeight: 700, color: 'var(--xp-pane-card-text)' }}>Other Places</div>
            <div style={{ background: 'var(--xp-pane-card-body)', padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <button type="button" onClick={() => setLoc('root')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>My Computer</button>
              <button type="button" onClick={() => setLoc('d')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>Portfolio Drive (D:)</button>
              <button type="button" onClick={() => setLoc('pics')} style={{ background: 'none', border: 'none', color: 'var(--xp-pane-card-text)', textAlign: 'left', fontSize: 11, padding: 0 }}>My Pictures</button>
            </div>
          </div>
        </aside>

        <div style={{ flex: 1, background: '#fff', padding: 14, overflowY: 'auto' }}>
          <div style={{ fontWeight: 700, fontSize: 12, borderBottom: '1px solid #bfdbfe', paddingBottom: 4, marginBottom: 12, color: '#1e3a8a' }}>
            {current.label}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
            {current.items.map((item) => (
              <button
                key={item.name}
                type="button"
                onDoubleClick={() => window.innerWidth > 680 && activate(item)}
                onClick={(e) => {
                  if (e.detail === 0 || (e.detail === 1 && window.innerWidth <= 680)) activate(item);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  border: '1px solid transparent',
                  borderRadius: 4,
                  background: 'transparent',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
              >
                <img src={item.icon} alt="" style={{ width: 32, height: 32, objectFit: 'contain', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                  <div style={{ fontSize: 10, color: '#6b7280' }}>{item.meta}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="xp-statusbar">
        <span>{current.items.length} objects</span>
        <span>Double-click an item to open</span>
      </div>
    </div>
  );
};
