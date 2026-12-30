import React, { useState } from 'react';
import { xpSound } from '../lib/sound';
import type { RecycleItem } from '../types/os';

interface RecycleBinProps {
  items: RecycleItem[];
  onEmpty: () => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onResetBin: () => void;
}

export const RecycleBin: React.FC<RecycleBinProps> = ({
  items,
  onEmpty,
  onRestore,
  onDelete,
  onResetBin,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="xp-toolbar">
        <button
          type="button"
          className="xp-tb-action"
          disabled={!items.length}
          onClick={() => {
            xpSound.play('recycle');
            onEmpty();
            setSelectedId(null);
          }}
        >
          <img src="/xp/icons/recycle-empty.png" alt="" />
          <span>Empty Recycle Bin</span>
        </button>
        <button
          type="button"
          className="xp-tb-action"
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            xpSound.play('restore', 0.6);
            onRestore(selected.id);
            setSelectedId(null);
          }}
        >
          <img src="/xp/icons/go.png" alt="" style={{ transform: 'scaleX(-1)' }} />
          <span>Restore Item</span>
        </button>
        <button
          type="button"
          className="xp-tb-action"
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            xpSound.play('recycle', 0.7);
            onDelete(selected.id);
            setSelectedId(null);
          }}
        >
          <img src="/xp/icons/error.png" alt="" />
          <span>Delete</span>
        </button>
        <div className="xp-tb-sep" />
        <button type="button" className="xp-tb-action" onClick={onResetBin}>
          <img src="/xp/icons/recycle-full.png" alt="" />
          <span>Refill Demo Items</span>
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        <aside style={{ width: 170, background: 'var(--xp-pane-bg)', padding: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ borderRadius: '3px 3px 0 0', overflow: 'hidden' }}>
            <div style={{ background: 'var(--xp-pane-card-head)', padding: '5px 8px', fontWeight: 700, color: 'var(--xp-pane-card-text)' }}>Recycle Bin Tasks</div>
            <div style={{ background: 'var(--xp-pane-card-body)', padding: 8, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11 }}>
              <button type="button" disabled={!items.length} onClick={() => { xpSound.play('recycle'); onEmpty(); setSelectedId(null); }} style={{ background: 'none', border: 'none', color: items.length ? 'var(--xp-pane-card-text)' : '#888', textAlign: 'left', padding: 0 }}>Empty the Recycle Bin</button>
              <button type="button" disabled={!selected} onClick={() => { if (selected) { onRestore(selected.id); setSelectedId(null); } }} style={{ background: 'none', border: 'none', color: selected ? 'var(--xp-pane-card-text)' : '#888', textAlign: 'left', padding: 0 }}>Restore this item</button>
            </div>
          </div>
          {selected?.note && (
            <div style={{ background: 'var(--xp-pane-card-body)', padding: 8, borderRadius: 3, fontSize: 10.5, color: '#1e293b', lineHeight: 1.4 }}>
              <strong>Note:</strong> {selected.note}
            </div>
          )}
        </aside>

        <div style={{ flex: 1, background: '#fff', overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead>
              <tr style={{ background: '#ece9d8', borderBottom: '1px solid #aca899', textAlign: 'left' }}>
                <th style={{ padding: '4px 8px' }}>Name</th>
                <th style={{ padding: '4px 8px' }}>Type</th>
                <th style={{ padding: '4px 8px' }}>Date Deleted</th>
                <th style={{ padding: '4px 8px' }}>Size</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 28, textAlign: 'center', color: '#6b7280' }}>
                    <img src="/xp/icons/recycle-empty.png" alt="" style={{ width: 40, height: 40, opacity: 0.7 }} />
                    <div style={{ marginTop: 8 }}>The Recycle Bin is empty.</div>
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const sel = item.id === selectedId;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      style={{
                        background: sel ? 'var(--xp-select-bg)' : 'transparent',
                        color: sel ? '#fff' : '#000',
                      }}
                    >
                      <td style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <img src={item.icon} alt="" style={{ width: 16, height: 16 }} />
                        <span>{item.name}</span>
                      </td>
                      <td style={{ padding: '4px 8px' }}>{item.type}</td>
                      <td style={{ padding: '4px 8px' }}>{item.deletedDate}</td>
                      <td style={{ padding: '4px 8px' }}>{item.size}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="xp-statusbar">
        <span>{items.length} object(s)</span>
        <span>{selected ? selected.originalLocation : 'Ready'}</span>
      </div>
    </div>
  );
};
