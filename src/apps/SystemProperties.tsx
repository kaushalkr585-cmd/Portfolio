import React, { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import { XpFlag } from '../components/XpFlag';
import type { AppId } from '../types/os';

type SysTab = 'restore' | 'updates' | 'remote' | 'general' | 'name' | 'hardware' | 'advanced';

interface SystemPropertiesProps {
  onOpenApp: (id: AppId) => void;
  onResetIcons: () => void;
  onClose: () => void;
}

export const SystemProperties: React.FC<SystemPropertiesProps> = ({ onOpenApp, onResetIcons, onClose }) => {
  const [tab, setTab] = useState<SysTab>('general');

  const topRow: Array<{ id: SysTab; label: string }> = [
    { id: 'restore', label: 'System Restore' },
    { id: 'updates', label: 'Automatic Updates' },
    { id: 'remote', label: 'Remote' },
  ];
  const bottomRow: Array<{ id: SysTab; label: string }> = [
    { id: 'general', label: 'General' },
    { id: 'name', label: 'Computer Name' },
    { id: 'hardware', label: 'Hardware' },
    { id: 'advanced', label: 'Advanced' },
  ];

  const renderTab = (t: { id: SysTab; label: string }, isBottom: boolean) => {
    const active = tab === t.id;
    return (
      <button
        key={t.id}
        type="button"
        onClick={() => setTab(t.id)}
        style={{
          flex: isBottom ? '1 1 auto' : '1 1 30%',
          padding: active ? '4px 6px 5px' : '3px 6px',
          fontSize: 11,
          border: '1px solid #919b9c',
          borderTop: active ? '2px solid #e68b2c' : '1px solid #919b9c',
          borderBottom: active ? '1px solid #fcfcfe' : '1px solid #919b9c',
          borderRadius: '3px 3px 0 0',
          background: active ? '#fcfcfe' : 'linear-gradient(180deg, #fff 0%, #ece9d8 100%)',
          marginBottom: active && isBottom ? -1 : 0,
          color: '#000',
          whiteSpace: 'nowrap',
        }}
      >
        {t.label}
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '10px 10px 9px', background: '#ece9d8', fontFamily: 'Tahoma, sans-serif' }}>
      {/* Exact 2-row XP stacked tab strip */}
      <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 2, paddingLeft: 2, paddingRight: 2 }}>
        <div style={{ display: 'flex', gap: 1, padding: '0 4px' }}>
          {topRow.map((t) => renderTab(t, false))}
        </div>
        <div style={{ display: 'flex', gap: 1 }}>
          {bottomRow.map((t) => renderTab(t, true))}
        </div>
      </div>

      {/* Main White-Cream Body */}
      <div style={{ flex: 1, background: '#fcfcfe', border: '1px solid #919b9c', padding: '26px 22px', overflowY: 'auto' }}>
        {tab === 'general' && (
          <div style={{ display: 'grid', gridTemplateColumns: '126px 1fr', gap: 20, alignItems: 'flex-start' }}>
            {/* Crisp silver CRT framing global XpFlag */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 10 }}>
              <div style={{ width: 112, height: 92, padding: 8, background: 'linear-gradient(180deg, #f8fafc 0%, #dce1e8 100%)', border: '1px solid #9aa2ad', borderRadius: 5, boxShadow: '0 2px 5px rgba(0,0,0,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '100%', height: '100%', background: '#ffffff', border: '1px solid #c3c9d1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <XpFlag size={62} shadow={false} />
                </div>
              </div>
              <div style={{ width: 28, height: 5, background: '#b9c0c9', border: '1px solid #9aa2ad', borderTop: 'none' }} />
              <div style={{ width: 58, height: 5, background: 'linear-gradient(180deg, #d7dce4, #a9b1bc)', border: '1px solid #8a929e', borderRadius: 2 }} />
            </div>

            <div style={{ fontSize: 11.5, lineHeight: 1.55, color: '#000' }}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ marginBottom: 2 }}>System:</div>
                <div style={{ paddingLeft: 12 }}>
                  <div>{PORTFOLIO.osLabel}</div>
                  <div>Professional Portfolio Edition</div>
                  <div>Version 2003</div>
                  <div>Service Pack 3</div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ marginBottom: 2 }}>Registered to:</div>
                <div style={{ paddingLeft: 12 }}>
                  <div>{PORTFOLIO.fullName}</div>
                  <div style={{ marginTop: 10, fontFamily: 'Tahoma, sans-serif' }}>76588-652-8284616-50707</div>
                </div>
              </div>

              <div>
                <div style={{ marginBottom: 2 }}>Computer:</div>
                <div style={{ paddingLeft: 12 }}>
                  <div>React 19 + TypeScript + Vite Engine</div>
                  <div>{XP_WALLPAPERS.length} Authentic XP Wallpapers</div>
                  <div>2.00 GB of Virtual RAM</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'name' && (
          <div style={{ fontSize: 11.5, lineHeight: 1.6 }}>
            <div style={{ marginBottom: 10 }}><strong>Full computer name:</strong> PORTFOLIO-XP.local</div>
            <div style={{ marginBottom: 10 }}><strong>Workgroup:</strong> WORKGROUP</div>
            <div><strong>Description:</strong> {PORTFOLIO.fullName} — {PORTFOLIO.role}</div>
          </div>
        )}

        {tab === 'hardware' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 11.5 }}>
            <div>Inspect live running apps, CPU graph, and memory inside Task Manager, or tweak display themes:</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="xp-btn" onClick={() => onOpenApp('task-manager')}>Task Manager</button>
              <button type="button" className="xp-btn" onClick={() => onOpenApp('display')}>Display Properties</button>
            </div>
          </div>
        )}

        {tab === 'restore' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 11.5 }}>
            <div>Restore desktop icon positions to their original layout:</div>
            <button type="button" className="xp-btn" style={{ alignSelf: 'flex-start' }} onClick={onResetIcons}>Reset Desktop Icons</button>
          </div>
        )}

        {(tab === 'updates' || tab === 'remote' || tab === 'advanced') && (
          <div style={{ fontSize: 11.5, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>{PORTFOLIO.osLabel} — {topRow.concat(bottomRow).find((x) => x.id === tab)?.label}</div>
            <div style={{ color: '#444' }}>All Portfolio XP components are up to date (Service Pack 3). Use <strong>winver</strong> in Run or Command Prompt to view version details.</div>
            <button type="button" className="xp-btn" style={{ marginTop: 12 }} onClick={() => onOpenApp('winver')}>Open About Portfolio (winver)</button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, paddingTop: 9 }}>
        <button type="button" className="xp-btn default" style={{ minWidth: 74 }} onClick={onClose}>OK</button>
        <button type="button" className="xp-btn" style={{ minWidth: 74 }} onClick={onClose}>Cancel</button>
        <button type="button" className="xp-btn" style={{ minWidth: 74 }} disabled>Apply</button>
      </div>
    </div>
  );
};
