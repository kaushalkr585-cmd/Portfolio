import { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import type { AppId } from '../types/os';
import type { BellChatMsg } from './bellChat';

const greeting = `Meow! I'm Bell 🐾 Press Alt+B anytime to talk with me. Ask about ${PORTFOLIO.fullName.split(' ')[0]}'s projects, skills, or resume!`;

export type BellConversation = ReturnType<typeof useBellConversation>;

export function useBellConversation(openApp: (id: AppId, props?: Record<string, unknown>) => void) {
  const [messages, setMessages] = useState<BellChatMsg[]>([
    { sender: 'Bell', role: 'assistant', text: greeting },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [received, setReceived] = useState(() => new Date());

  function append(message: BellChatMsg) {
    setMessages(prev => [...prev, message]);
    if (message.role === 'assistant') setReceived(new Date());
  }

  async function send(blocked = false) {
    const text = draft.trim();
    if (!text || typing) return;
    const user: BellChatMsg = { sender: PORTFOLIO.fullName, role: 'user', text };
    setDraft('');
    append(user);
    if (blocked) return;
    setTyping(true);
    try {
      const { requestBellReply } = await import('./bellChat');
      const reply = await requestBellReply([...messages, user], openApp);
      append({ sender: 'Bell', role: 'assistant', text: reply });
    } catch {
      append({ sender: 'Bell', role: 'assistant', text: 'I couldn’t load the chat service. Please try again.' });
    } finally {
      setTyping(false);
    }
  }

  return { messages, draft, setDraft, typing, send, append, received, clear: () => setMessages([]) };
}
