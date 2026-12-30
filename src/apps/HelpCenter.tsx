import React, { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import type { AppId } from '../types/os';

const TOPICS = [
  { title: 'Power Lifecycle (Startup, Log Off, Shut Down)', body: 'Use Start Menu → Log Off for Switch User & Log Off, or Turn Off Computer for Stand By, Turn Off, and Restart—complete with desaturated XP dialogs and real Windows XP sounds!' },
  { title: 'Keyboard Shortcuts', body: 'Alt+Tab switches open windows. Ctrl+Shift+Esc opens Task Manager. Escape closes menus and dialogs. F5 inserts timestamp in Notepad. Arrow Up/Down scrolls Command Prompt history.' },
  { title: 'Themes & Wallpapers', body: 'Right-click the desktop → Properties (or open Display Properties) to switch between Luna Blue, Olive Green, and Silver themes, all 20 authentic Windows XP wallpapers, CRT scanlines, and 3 canvas screensavers.' },
  { title: 'Hidden Easter Eggs', body: 'Open Command Prompt and type `neofetch`, `color green`, `theme olive`, `wallpaper azul`, or `bsod`! Also try clicking Nudge in Live Messenger or emptying the Recycle Bin.' },
  { title: 'Windows XP Assets Attribution', body: 'All cursors, shell32.dll icons, desktop wallpapers, and WAV sounds in this build are sourced strictly from the Windows XP folder in the provided Windows Assets archive.' },
];

export const HelpCenter: React.FC<{ onOpenApp: (id: AppId) => void }> = ({ onOpenApp }) => {
  const [query, setQuery] = useState('');
  const filtered = TOPICS.filter(
    (t) => t.title.toLowerCase().includes(query.toLowerCase()) || t.body.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f5f8ff' }}>
      <div style={{ background: 'linear-gradient(90deg, #0054e3 0%, #3b82f6 100%)', color: '#fff', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{PORTFOLIO.osLabel} Help and Support</div>
          <div style={{ fontSize: 11, color: '#dbeafe' }}>Quick guide, shortcuts, and {XP_WALLPAPERS.length} XP wallpapers</div>
        </div>
        <input className="xp-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Help..." style={{ width: 190 }} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((t) => (
          <section key={t.title} style={{ background: '#fff', border: '1px solid #bfdbfe', borderRadius: 6, padding: 12 }}>
            <h3 style={{ margin: '0 0 5px', fontSize: 13, color: '#1e3a8a' }}>{t.title}</h3>
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: '#334155' }}>{t.body}</p>
          </section>
        ))}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <button type="button" className="xp-btn" onClick={() => onOpenApp('display')}>Open Display Properties</button>
          <button type="button" className="xp-btn" onClick={() => onOpenApp('cmd')}>Open Command Prompt</button>
          <button type="button" className="xp-btn" onClick={() => onOpenApp('projects')}>Open My Projects</button>
        </div>
      </div>
    </div>
  );
};
