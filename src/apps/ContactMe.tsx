import React, { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { xpSound } from '../lib/sound';

export const ContactMe: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [openMenu, setOpenMenu] = useState<'file' | null>(null);

  const canSend = Boolean(fromName.trim() && fromEmail.trim() && message.trim()) && !sending;

  const handleClear = () => {
    setFromName('');
    setFromEmail('');
    setSubject('');
    setMessage('');
    setFeedback(null);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO.email).catch(() => {});
    xpSound.play('ding', 0.5);
    setFeedback({ kind: 'ok', text: `Copied ${PORTFOLIO.email} to clipboard!` });
  };

  const handleSend = async () => {
    if (sending) return;
    if (!fromName.trim() || !fromEmail.trim() || !message.trim()) {
      xpSound.play('exclamation');
      setFeedback({ kind: 'err', text: 'Please fill in your name, email, and message before sending.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail.trim())) {
      xpSound.play('error');
      setFeedback({ kind: 'err', text: 'Please enter a valid email address.' });
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fromName.trim(),
          email: fromEmail.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Failed to send email (HTTP ${res.status}).`);
      }
      xpSound.play('notify');
      setFromName('');
      setFromEmail('');
      setSubject('');
      setMessage('');
      setFeedback({
        kind: 'ok',
        text: `Message sent to ${PORTFOLIO.email}! Thanks for reaching out — I'll reply to your email soon.`,
      });
    } catch (err) {
      xpSound.play('error');
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to send email right now. Please try "Open in Mail App".',
      });
    } finally {
      setSending(false);
    }
  };

  const mailtoHref = `mailto:${PORTFOLIO.email}?subject=${encodeURIComponent(subject || `Hello from ${fromName}`)}&body=${encodeURIComponent(`From: ${fromName} (${fromEmail})\n\n${message}`)}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }} onClick={() => setOpenMenu(null)}>
      <div className="xp-menubar" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${openMenu === 'file' ? 'open' : ''}`} onClick={() => setOpenMenu((m) => (m === 'file' ? null : 'file'))}>File</button>
          {openMenu === 'file' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { handleClear(); setOpenMenu(null); }}>New Message</button>
              <button type="button" className="xp-dropdown-item" disabled={!canSend} onClick={() => { void handleSend(); setOpenMenu(null); }}>Send Message</button>
              <div className="xp-dropdown-sep" />
              <button type="button" className="xp-dropdown-item" onClick={onClose}>Exit</button>
            </div>
          )}
        </div>
      </div>

      <div className="xp-toolbar">
        <button type="button" className="xp-tb-action" disabled={sending} onClick={() => void handleSend()}>
          <img src="/xp/icons/outlook-express.svg" alt="" />
          <span>{sending ? 'Sending...' : 'Send'}</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={handleClear}>
          <img src="/xp/icons/compose.png" alt="" />
          <span>New Message</span>
        </button>
        <div className="xp-tb-sep" />
        <button type="button" className="xp-tb-action" onClick={handleCopyEmail}>
          <img src="/xp/icons/doc.png" alt="" />
          <span>Copy Email</span>
        </button>
        <a href={mailtoHref} className="xp-tb-action" style={{ textDecoration: 'none' }}>
          <img src="/xp/icons/globe.png" alt="" />
          <span>Open in Mail App</span>
        </a>
      </div>

      <div style={{ padding: '10px 12px', background: 'var(--xp-window-bg)', borderBottom: '1px solid #aca899', display: 'grid', gridTemplateColumns: '68px 1fr', gap: '6px 8px', alignItems: 'center' }}>
        <label style={{ fontWeight: 700, color: '#333' }}>To:</label>
        <input className="xp-input" value={`${PORTFOLIO.fullName} <${PORTFOLIO.email}>`} readOnly style={{ background: '#f5f4ee' }} />

        <label htmlFor="c-name" style={{ color: '#333' }}>Name:</label>
        <input id="c-name" className="xp-input" value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Your name" />

        <label htmlFor="c-email" style={{ color: '#333' }}>From:</label>
        <input id="c-email" type="email" className="xp-input" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="you@example.com" />

        <label htmlFor="c-subj" style={{ color: '#333' }}>Subject:</label>
        <input id="c-subj" className="xp-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Project inquiry, collaboration, or hello!" />
      </div>

      {feedback && (
        <div
          style={{
            padding: '7px 12px',
            background: feedback.kind === 'ok' ? '#ecfdf5' : '#fef2f2',
            borderBottom: `1px solid ${feedback.kind === 'ok' ? '#6ee7b7' : '#fca5a5'}`,
            color: feedback.kind === 'ok' ? '#065f46' : '#991b1b',
            fontSize: 11,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <img src={feedback.kind === 'ok' ? '/xp/icons/info.png' : '/xp/icons/error.png'} alt="" style={{ width: 15, height: 15 }} />
          <span>{feedback.text}</span>
        </div>
      )}

      <textarea
        value={message}
        disabled={sending}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            void handleSend();
          }
        }}
        placeholder="Write your message here... (Ctrl+Enter to send)"
        style={{ flex: 1, border: 'none', outline: 'none', padding: 12, fontSize: 12, resize: 'none', background: '#fff', lineHeight: 1.5 }}
      />

      <div className="xp-statusbar">
        <span>{sending ? 'Sending via Resend...' : PORTFOLIO.availability}</span>
        <span>{message.length} chars</span>
      </div>
    </div>
  );
};
