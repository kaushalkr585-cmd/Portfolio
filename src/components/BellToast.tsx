import React from 'react';
import { BellCatAvatar } from './BellCatAvatar';

interface BellToastProps {
  onOpenChat: () => void;
  onDismiss: () => void;
}

/** Authentic Windows Live Messenger XP slide-up notification toast for Bell */
export const BellToast: React.FC<BellToastProps> = ({ onOpenChat, onDismiss }) => (
  <div
    className="xp-bell-toast"
    role="status"
    aria-live="polite"
    onClick={() => {
      onOpenChat();
      onDismiss();
    }}
  >
    <div className="xp-bell-toast-head">
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <img src="/xp/icons/wlm-xp.png" alt="" style={{ width: 13, height: 13 }} />
        <span>Live Messenger</span>
      </div>
      <button
        type="button"
        aria-label="Close Bell notification"
        className="xp-bell-toast-close"
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
      >
        ×
      </button>
    </div>

    <div className="xp-bell-toast-body">
      <div style={{ border: '1px solid #8ab4d0', borderRadius: 4, overflow: 'hidden', background: '#fff', padding: 2, flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.14)' }}>
        <BellCatAvatar size={46} />
      </div>
      <div style={{ minWidth: 0, lineHeight: 1.32 }}>
        <div style={{ fontWeight: 700, fontSize: 11.5, color: '#0b3c6e' }}>
          Bell <span style={{ fontWeight: 400, color: '#2e7d32', fontSize: 10 }}>(Online)</span>
        </div>
        <div style={{ fontSize: 10.5, color: '#1f2937', marginTop: 2 }}>
          Meow! Need help exploring the portfolio?
        </div>
        <div style={{ fontSize: 10, color: '#0054e3', textDecoration: 'underline', marginTop: 3, fontWeight: 700 }}>
          Click to chat with Bell · Alt+B
        </div>
      </div>
    </div>
  </div>
);
