import { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import type { AppId } from '../types/os';
import { requestBellReply, type BellChatMsg } from './bellChat';
import { xpSound } from './sound';
import { bellChatAction, careForBell, catReply, chatMood, initialNeeds, moodLabels, restingMood, type BellMood, type CareAction } from './bellPet';

const greeting = `Meow! I'm Bell. Ask me about ${PORTFOLIO.fullName.split(' ')[0]}'s projects, skills, or resume. You can also tap my picture to pet me!`;

export type BellConversation = ReturnType<typeof useBellConversation>;

export function useBellConversation(openApp: (id: AppId, props?: Record<string, unknown>) => void) {
  const [messages, setMessages] = useState<BellChatMsg[]>([
    { sender: 'Bell', role: 'assistant', text: greeting },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [received, setReceived] = useState(() => new Date());
  const [needs, setNeeds] = useState(initialNeeds);
  const [reaction, setReaction] = useState<{ mood: BellMood } | null>(null);
  const mood = reaction?.mood ?? restingMood(needs);

  // Each gesture owns its timeout, including two taps on the same button.
  useEffect(() => {
    if (!reaction) return;
    const duration = reaction.mood === 'sleepy' ? 7000 : reaction.mood === 'eating' ? 2600 : 4000;
    const timer = window.setTimeout(() => {
      setReaction(reaction.mood === 'eating' ? { mood: 'happy' } : null);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  function append(message: BellChatMsg) {
    setMessages(prev => [...prev, message]);
    if (message.role === 'assistant') setReceived(new Date());
  }

  function interact(action: CareAction) {
    const result = careForBell(needs, action);
    setNeeds(result.needs);
    setReaction({ mood: result.mood });
    append({ sender: 'Bell', role: 'assistant', text: result.text, local: true });
    xpSound.play(action === 'play' ? 'ding' : 'notify', 0.28);
  }

  async function send(blocked = false) {
    const text = draft.trim();
    if (!text || typing) return;
    const action = bellChatAction(text);
    const smallTalk = catReply(text, needs);
    const user: BellChatMsg = { sender: PORTFOLIO.fullName, role: 'user', text, local: !!action || !!smallTalk || blocked };
    setDraft('');
    append(user);
    if (blocked) return;
    if (action) return interact(action);
    if (smallTalk) {
      setReaction({ mood: smallTalk.mood });
      append({ sender: 'Bell', role: 'assistant', text: smallTalk.text, local: true });
      return;
    }
    setReaction(null);
    setTyping(true);
    try {
      const reply = await requestBellReply([...messages.filter(m => !m.local), user], openApp);
      append({ sender: 'Bell', role: 'assistant', text: reply });
      setReaction(current => current ?? { mood: chatMood(text) });
    } catch {
      append({ sender: 'Bell', role: 'assistant', text: 'I couldn’t load the chat service. Please try again.' });
    } finally {
      setTyping(false);
    }
  }

  const pet = { ...needs, mood, moodLabel: moodLabels[mood], typing: typing && !reaction };
  return { messages, draft, setDraft, typing, send, append, received, pet, interact,
    nudge: () => setReaction({ mood: 'surprised' }), clear: () => setMessages([]) };
}
