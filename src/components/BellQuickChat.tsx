import React, { useEffect, useRef } from 'react';
import { BellPetControls, BellPicture } from './BellPetControls';
import type { BellConversation } from '../lib/useBellConversation';

interface BellQuickChatProps {
  bell: BellConversation;
  onExpand: () => void;
  onClose: () => void;
}

/** Compact floating Windows Live Messenger XP mini chat popup for Bell (Alt+B) */
export const BellQuickChat: React.FC<BellQuickChatProps> = ({
  bell,
  onExpand,
  onClose,
}) => {
  const { draft, setDraft, messages, typing } = bell;
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await bell.send();
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <div
      className="xp-bell-quick"
      role="dialog"
      aria-label="Quick chat with Bell"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="xp-bell-toast-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
          <img src="/xp/icons/wlm-xp.png" alt="" style={{ width: 13, height: 13, flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Bell — Quick Chat</span>
          <span className="xp-bell-quick-kbd">Alt+B</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
          <button
            type="button"
            className="xp-bell-toast-close"
            aria-label="Open full Live Messenger window"
            title="Open full chat window"
            onClick={onExpand}
          >
            ⤢
          </button>
          <button
            type="button"
            className="xp-bell-toast-close"
            aria-label="Close Bell quick chat"
            title="Close (Esc / Alt+B)"
            onClick={onClose}
          >
            ×
          </button>
        </div>
      </div>

      <div className="xp-bell-quick-identity">
        <div style={{ border: '1px solid #8ab4d0', borderRadius: 4, overflow: 'hidden', background: '#fff', padding: 1, flexShrink: 0 }}>
          <BellPicture size={64} bell={bell} />
        </div>
        <div style={{ minWidth: 0, lineHeight: 1.28 }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: '#0b3c6e' }}>
            Bell <span style={{ fontWeight: 400, color: '#2e7d32', fontSize: 10 }}>(Online)</span>
          </div>
          <div style={{ fontSize: 10.5, color: typing ? '#0054e3' : '#4a647a', fontStyle: typing ? 'italic' : 'normal' }}>
            {typing ? 'Bell is typing...' : 'Ask about projects, skills, or resume'}
          </div>
        </div>
      </div>

      <BellPetControls bell={bell} />

      <div className="xp-bell-quick-log" aria-live="polite">
        {messages.map((m, idx) => (
          <div key={idx} className={`xp-bell-quick-msg ${m.role === 'user' ? 'is-user' : 'is-bell'}`}>
            <div className="xp-bell-quick-sender">{m.role === 'user' ? 'You' : m.sender}</div>
            <div className="xp-bell-quick-text">{m.text}</div>
          </div>
        ))}
        {typing && (
          <div className="xp-bell-quick-msg is-bell">
            <div className="xp-bell-quick-sender">Bell</div>
            <div className="xp-bell-quick-text" style={{ fontStyle: 'italic', color: '#4a647a' }}>typing...</div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="xp-bell-quick-input-row" onSubmit={(e) => void handleSend(e)}>
        <input
          ref={inputRef}
          id="bell-quick-input"
          name="bell-quick-input"
          type="text"
          className="xp-input"
          placeholder="Message Bell..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={typing}
          style={{ flex: 1, minWidth: 0, height: 24, fontSize: 11.5, padding: '2px 6px' }}
        />
        <button
          type="submit"
          className="xp-btn"
          disabled={!draft.trim() || typing}
          style={{ minWidth: 48, height: 24, padding: '0 8px', fontSize: 11, fontWeight: 700 }}
        >
          Send
        </button>
      </form>
    </div>
  );
};
