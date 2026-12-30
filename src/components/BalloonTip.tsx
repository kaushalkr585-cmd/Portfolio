import React from 'react';

interface BalloonTipProps {
  title: string;
  body: string;
  onDismiss: () => void;
  onAction?: () => void;
}

export const BalloonTip: React.FC<BalloonTipProps> = ({ title, body, onDismiss, onAction }) => (
  <div className="xp-balloon" role="status" aria-live="polite" onClick={() => { onAction?.(); onDismiss(); }}>
    <div className="xp-balloon-head">
      <img src="/xp/icons/info.png" alt="" />
      <span>{title}</span>
      <button
        type="button"
        className="xp-balloon-close"
        aria-label="Close notification"
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
      >
        ×
      </button>
    </div>
    <div style={{ fontSize: 11, lineHeight: 1.4 }}>{body}</div>
  </div>
);
