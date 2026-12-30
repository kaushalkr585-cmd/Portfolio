import React, { useState } from 'react';
import type { ContextMenuItem } from '../types/os';

interface ContextMenuProps {
  x: number;
  y: number;
  bottomAnchor?: boolean;
  items: ContextMenuItem[];
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, bottomAnchor = false, items, onClose }) => {
  const [openSub, setOpenSub] = useState<string | null>(null);
  const estHeight = items.reduce((h, it) => h + (it.separator ? 7 : 24), 6);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const clampedX = Math.max(0, Math.min(x, vw - 194));
  const clampedY = Math.max(4, Math.min(y, vh - estHeight - 32));

  return (
    <div
      className="xp-context-menu"
      style={
        bottomAnchor
          ? { left: clampedX, bottom: 34 }
          : { left: clampedX, top: clampedY }
      }
      role="menu"
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item) => {
        if (item.separator) return <div key={item.id} className="xp-dropdown-sep" />;
        const hasSub = item.submenu && item.submenu.length > 0;
        return (
          <div
            key={item.id}
            style={{ position: 'relative' }}
            onMouseEnter={() => setOpenSub(hasSub ? item.id : null)}
          >
            <button
              type="button"
              className="xp-ctx-item"
              disabled={item.disabled}
              style={{ fontWeight: item.bold ? 700 : 400 }}
              onClick={() => {
                if (hasSub) {
                  setOpenSub(item.id);
                  return;
                }
                item.action?.();
                onClose();
              }}
            >
              <span className="xp-ctx-icon-slot">
                {item.checked ? '✓' : item.icon ? <img src={item.icon} alt="" /> : null}
              </span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {hasSub && <span style={{ fontSize: 9 }}>▸</span>}
            </button>
            {hasSub && openSub === item.id && (
              <div
                className="xp-context-menu"
                style={{
                  position: 'absolute',
                  ...(clampedX + 352 > vw ? { right: '98%' } : { left: '98%' }),
                  top: Math.min(-2, vh - clampedY - item.submenu!.length * 24 - items.indexOf(item) * 24 - 40),
                  minWidth: 165,
                }}
              >
                {item.submenu!.map((sub) =>
                  sub.separator ? (
                    <div key={sub.id} className="xp-dropdown-sep" />
                  ) : (
                    <button
                      key={sub.id}
                      type="button"
                      className="xp-ctx-item"
                      disabled={sub.disabled}
                      onClick={() => {
                        sub.action?.();
                        onClose();
                      }}
                    >
                      <span className="xp-ctx-icon-slot">
                        {sub.checked ? '✓' : sub.icon ? <img src={sub.icon} alt="" /> : null}
                      </span>
                      <span>{sub.label}</span>
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
