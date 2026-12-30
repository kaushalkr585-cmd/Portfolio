import React from 'react';
import type { WindowInstance } from '../types/os';

interface AltTabProps {
  windows: WindowInstance[];
  selectedIndex: number;
}

export const AltTabOverlay: React.FC<AltTabProps> = ({ windows, selectedIndex }) => {
  if (!windows.length) return null;
  const current = windows[selectedIndex % windows.length];
  return (
    <div className="xp-alttab-backdrop">
      <div className="xp-alttab-box">
        <div className="xp-alttab-grid">
          {windows.map((w, i) => (
            <div key={w.id} className={`xp-alttab-item ${i === selectedIndex % windows.length ? 'selected' : ''}`}>
              <img src={w.icon} alt="" />
            </div>
          ))}
        </div>
        <div className="xp-alttab-label">{current.title}</div>
      </div>
    </div>
  );
};
