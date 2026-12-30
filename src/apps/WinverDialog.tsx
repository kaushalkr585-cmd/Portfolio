import React, { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { XpFlag } from '../components/XpFlag';

export const WinverDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [showEula, setShowEula] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#ece9d8', fontFamily: 'Tahoma, sans-serif' }}>
      {/* Exact Windows XP About Banner with orange bottom hairline */}
      <div
        style={{
          height: 86,
          flexShrink: 0,
          background: 'linear-gradient(100deg, #1b59c9 0%, #528ee8 34%, #80b0f6 64%, #3c7be0 100%)',
          borderBottom: '3px solid transparent',
          borderImage: 'linear-gradient(90deg, #1c5bc8 0%, #f59431 44%, #f7b14b 66%, #3c7be0 100%) 1',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ alignSelf: 'flex-end', fontSize: 9, lineHeight: 1.3, opacity: 0.92 }}>
          <div>Copyright © 2026</div>
          <div>{PORTFOLIO.osLabel}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <XpFlag size={50} shadow />
          <div>
            <div style={{ fontSize: 10, opacity: 0.92, marginBottom: -3 }}>Interactive</div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: -1, lineHeight: 1 }}>Portfolio</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#ff6f28', transform: 'translateY(-3px)' }}>xp</span>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.95, letterSpacing: -0.2 }}>Professional Web Edition</div>
          </div>
        </div>

        <div style={{ alignSelf: 'flex-end', fontSize: 11, fontWeight: 700, fontStyle: 'italic', opacity: 0.92 }}>XP SP3</div>
      </div>

      {/* Exact Beige Version Details Body */}
      <div style={{ flex: 1, padding: '14px 42px 12px', display: 'flex', flexDirection: 'column', fontSize: 11, lineHeight: 1.5, color: '#000' }}>
        <div>{PORTFOLIO.osLabel}® Desktop</div>
        <div>Version 5.2 (Build 3790.xp_sp3.portfolio : Service Pack 3)</div>
        <div>Copyright © 2026 {PORTFOLIO.fullName}</div>

        <div style={{ marginTop: 18 }}>
          This portfolio is licensed under the terms of the{' '}
          <button
            type="button"
            onClick={() => setShowEula((v) => !v)}
            style={{ background: 'none', border: 'none', padding: 0, color: '#0000cc', textDecoration: 'underline', fontSize: 11 }}
          >
            End-User Notes
          </button>{' '}
          to:
        </div>
        <div style={{ paddingLeft: 18, marginTop: 2 }}>{PORTFOLIO.fullName}</div>

        {showEula && (
          <div style={{ marginTop: 6, padding: '4px 6px', background: '#fff', border: '1px solid #aca899', fontSize: 10 }}>
            All Windows XP icons, wallpapers, sounds, and cursors come strictly from the Windows XP folder in your provided archive.
          </div>
        )}

        <div style={{ marginTop: 'auto', paddingTop: 12 }}>
          <div style={{ borderTop: '1px solid #aca899', borderBottom: '1px solid #ffffff', marginBottom: 8 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span>Physical memory available to Portfolio XP:</span>
            <span>2,096,396 KB</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="xp-btn default" style={{ minWidth: 74 }} onClick={onClose}>OK</button>
          </div>
        </div>
      </div>
    </div>
  );
};
