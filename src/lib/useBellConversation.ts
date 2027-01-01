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

  function reactToCare(mood: BellMood) {
    setReaction({ mood });
    switch (mood) {
      case 'eating': return void xpSound.play('bell-nibble', 0.48);
      case 'loved': return void xpSound.play('bell-purr', 0.58);
      case 'sleepy': return void xpSound.play('bell-purr', 0.35, 0.82);
      case 'playful': return void xpSound.play('bell-chirp', 0.35, 1.12);
      case 'surprised': return void xpSound.play('bell-meow', 0.31, 1.08);
      case 'hungry': return void xpSound.play('bell-meow', 0.3, 0.94);
      case 'curious': return void xpSound.play('bell-mew', 0.38);
      case 'happy': return void xpSound.play('bell-chirp', 0.3);
    }
  }

  function interact(action: CareAction) {
    const result = careForBell(needs, action);
    setNeeds(result.needs);
    reactToCare(result.mood);
    append({ sender: 'Bell', role: 'assistant', text: result.text, local: true });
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
      reactToCare(smallTalk.mood);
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
    nudge: () => reactToCare('surprised'), clear: () => setMessages([]) };
}
