import React, { useEffect, useState } from 'react';
import { xpSound } from '../lib/sound';

const DRAFT_KEY = 'portfolio_xp_notepad_v1';

export const Notepad: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(DRAFT_KEY) ?? 'Welcome to Portfolio XP Notepad!\n\nTry:\n• Edit → Time/Date (or press F5)\n• File → Save to download a .txt file\n• Your notes auto-save in your browser.\n';
    } catch {
      return '';
    }
  });
  const [wordWrap, setWordWrap] = useState(true);
  const [fontSize, setFontSize] = useState(13);
  const [menu, setMenu] = useState<'file' | 'edit' | 'format' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, text);
    } catch {
      // ignore
    }
  }, [text]);

  const insertDate = () => setText((t) => `${t}${new Date().toLocaleString()}`);

  const saveTxt = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'notepad-notes.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    xpSound.play('print', 0.4);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }} onClick={() => setMenu(null)}>
      <div className="xp-menubar" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${menu === 'file' ? 'open' : ''}`} onClick={() => setMenu((m) => (m === 'file' ? null : 'file'))}>File</button>
          {menu === 'file' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { setText(''); setMenu(null); }}>New</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { saveTxt(); setMenu(null); }}>Save As (.txt)</button>
              <div className="xp-dropdown-sep" />
              <button type="button" className="xp-dropdown-item" onClick={onClose}>Exit</button>
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${menu === 'edit' ? 'open' : ''}`} onClick={() => setMenu((m) => (m === 'edit' ? null : 'edit'))}>Edit</button>
          {menu === 'edit' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { insertDate(); setMenu(null); }}>Time/Date (F5)</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setMenu(null); }}>Copy All</button>
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${menu === 'format' ? 'open' : ''}`} onClick={() => setMenu((m) => (m === 'format' ? null : 'format'))}>Format</button>
          {menu === 'format' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { setWordWrap((w) => !w); setMenu(null); }}>{wordWrap ? '✓ ' : ''}Word Wrap</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { setFontSize((s) => Math.min(22, s + 2)); setMenu(null); }}>Larger Font</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { setFontSize((s) => Math.max(10, s - 2)); setMenu(null); }}>Smaller Font</button>
            </div>
          )}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'F5') {
            e.preventDefault();
            insertDate();
          }
        }}
        wrap={wordWrap ? 'soft' : 'off'}
        spellCheck={false}
        style={{
          flex: 1,
          border: 'none',
          outline: 'none',
          resize: 'none',
          padding: 8,
          fontFamily: 'var(--xp-mono)',
          fontSize,
          lineHeight: 1.45,
          background: '#fff',
          color: '#000',
        }}
      />

      <div className="xp-statusbar">
        <span>Auto-saved locally</span>
        <span>{text.split(/\n/).length} lines · {text.length} chars</span>
      </div>
    </div>
  );
};
