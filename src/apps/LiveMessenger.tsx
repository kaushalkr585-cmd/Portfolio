import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { APP_REGISTRY } from '../data/apps';
import type { BellConversation } from '../lib/useBellConversation';
import { type BellChatMsg } from '../lib/bellChat';
import { xpSound } from '../lib/sound';
import type { AppId } from '../types/os';
import { UserAvatarSvg } from '../components/XpFlag';
import { BellPetControls, BellPicture } from '../components/BellPetControls';

import { BUDDIES } from '../data/buddies';
import './LiveMessenger.css';

const SMILIES = ['😊', '😄', '😉', '😎', '😂', '🤔', '👋', '🔥', '💻', '❤️', '🎉', '🙌'];

function Presence({ id, blocked }: { id: string; blocked?: boolean }) {
  const status = BUDDIES.find(person => person.id === id)?.status ?? 'online';
  return <span className={'msn-person ' + status} aria-label={status}>{blocked && <i />}</span>;
}

export function LiveMessengerList({ onOpenChat, onContact }: {
  onOpenChat: (id: string) => void; onContact: () => void;
}) {
  const [filter, setFilter] = useState('');
  const [asc, setAsc] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const visible = BUDDIES.filter(b => (b.name + ' ' + b.mood).toLowerCase().includes(filter.trim().toLowerCase()))
    .sort((a,b) => a.name.localeCompare(b.name) * (asc ? 1 : -1));

  return <div className="msn msn-list">
    <header>
      <strong><img src="/xp/xp-logo-favicon.png" alt="" /> Live Messenger</strong>
      <div className="msn-profile">
        <div className="msn-frame"><UserAvatarSvg size={48} /></div>
        <div>
          <div><Presence id="bot" /> <b>{PORTFOLIO.fullName}</b> (Available for Work)</div>
          <span>{PORTFOLIO.availability}</span>
        </div>
      </div>
    </header>
    <div className="msn-links">
      {PORTFOLIO.socials.slice(0,3).map(link => <a key={link.label} title={link.label} href={link.url} target="_blank" rel="noreferrer">
        <img src={link.icon} alt={link.label} /></a>)}
      <button onClick={onContact}><img src="/xp/icons/outlook-express.svg" alt="" /> Contact Me</button>
    </div>
    <div className="msn-filter">
      <input type="search" placeholder="Find a contact..." aria-label="Find a contact" value={filter} onChange={e=>setFilter(e.target.value)} />
      <button title="Chat with Bell" onClick={() => onOpenChat('bot')}><Presence id="bot" />+</button>
      <button title="Sort contacts by name" aria-pressed={!asc} onClick={() => setAsc(!asc)}>{asc ? '⇅' : '⇵'}</button>
    </div>
    <div className="msn-contacts">
      {['Online','Offline'].map(group => {
        const people = visible.filter(b => (b.status === 'offline') === (group === 'Offline'));
        return <section key={group}>
          <button aria-expanded={!collapsed[group]} onClick={() => setCollapsed({...collapsed,[group]:!collapsed[group]})}>
            <i />{group} ({people.length})
          </button>
          {!collapsed[group] && people.map(b => <button key={b.id} className="msn-contact" title={b.name + ' - ' + b.mood} onClick={()=>onOpenChat(b.id)}>
            {b.id === 'bot' && <small>★</small>}<Presence id={b.id} />{b.name}<span> - {b.mood}</span>
          </button>)}
        </section>;
      })}
      {!visible.length && <p>No contacts found.</p>}
    </div>
    <footer>
      <button onClick={() => onOpenChat('bot')}><img src="/xp/xp-logo.png" alt="" />Portfolio Live Messenger<img src="/xp/icons/wlm-xp.png" alt="" /></button>
      <button onClick={() => onOpenChat('bot')}>Chat with Bell · Alt+B</button>
    </footer>
  </div>;
}

type ChatMsg = BellChatMsg;

function formatWlmTimestamp(d: Date): string {
  return `Last message received on ${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} at ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`;
}

export const LiveMessengerChat: React.FC<{
  bell: BellConversation;
  initialBuddy?: string;
  onNudge: () => void;
  onSelect: (id: string) => void;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
}> = ({ bell, initialBuddy: activeId = 'bot', onSelect, onClose, onNudge, onOpenApp }) => {
  const [tabs, setTabs] = useState<string[]>([activeId]);
  if (!tabs.includes(activeId)) setTabs([...tabs, activeId]);
  const input = useRef<HTMLTextAreaElement>(null);
  const [blocked, setBlocked] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const isBell = activeId === 'bot';
  const draft = isBell ? bell.draft : drafts[activeId] ?? '';
  const setDraft: typeof bell.setDraft = isBell ? bell.setDraft : value => {
    setDrafts(prev => ({ ...prev, [activeId]: typeof value === 'function' ? value(prev[activeId] ?? '') : value }));
  };
  const typing = isBell && bell.typing;
  const [showEmoji, setShowEmoji] = useState(false);
  const [boldText, setBoldText] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [lastReceived, setLastReceived] = useState(() => formatWlmTimestamp(new Date()));
  const [messages, setMessages] = useState<Record<string, ChatMsg[]>>({
    designer: [{ sender: 'Jordan Lee', role: 'assistant', text: BUDDIES[1].greeting }],
    dev: [{ sender: 'Taylor Kim', role: 'assistant', text: BUDDIES[2].greeting }],
  });
  const endRef = useRef<HTMLDivElement>(null);

  const buddy = BUDDIES.find((b) => b.id === activeId) ?? BUDDIES[0];
  const log = isBell ? bell.messages : messages[activeId];
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [log, typing]);

  const pushMsg = (id: string, msg: ChatMsg) => {
    if (id === 'bot') return bell.append(msg);
    setMessages((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), msg] }));
    if (msg.role === 'assistant') setLastReceived(formatWlmTimestamp(new Date()));
  };

  const handleSend = () => {
    const txt = draft.trim();
    if (!txt || typing) return;
    setShowEmoji(false);
    if (isBell) { void bell.send(blocked.bot); return; }
    setDraft('');
    const userMsg: ChatMsg = { sender: PORTFOLIO.fullName, role: 'user', text: txt };
    pushMsg(activeId, userMsg);
    if (blocked[activeId]) return;

    if (activeId === 'designer') {
      window.setTimeout(() => {
        xpSound.play('notify', 0.4);
        pushMsg('designer', { sender: 'Jordan Lee', role: 'assistant', text: 'Sorry, still away! Bell has all the answers right now.' });
      }, 450);
    } else {
      window.setTimeout(() => {
        pushMsg('dev', { sender: 'System', role: 'system', text: `${buddy.name} appears to be offline and may not respond.` });
      }, 350);
    }
  };

  const handleNudge = () => {
    if (isBell && !blocked.bot) bell.nudge();
    else xpSound.play('exclamation', 0.85);
    onNudge();
    pushMsg(activeId, { sender: 'System', role: 'system', text: 'You have just sent a Nudge.' });
    if (activeId === 'designer' && !blocked[activeId]) {
      window.setTimeout(() => pushMsg('designer', { sender: 'Jordan Lee', role: 'assistant', text: "Whoa! Almost spilled my coffee! I'm still AFK though 😅" }), 550);
    }
  };

  const closeTab = (id: string) => {
    const next = tabs.filter((t) => t !== id);
    if (!next.length) return onClose();
    setTabs(next);
    if (activeId === id) onSelect(next[0]);
  };

  return <div className="msn msn-chat" onClick={() => setShowEmoji(false)}>
    <div role="tablist" aria-label="Conversations">
      {tabs.map(id => {
        const name = BUDDIES.find(b => b.id === id)?.name;
        return <div key={id} className={activeId === id ? 'current' : ''}>
          <button role="tab" aria-selected={activeId === id} onClick={() => onSelect(id)}>
            <Presence id={id} blocked={blocked[id]} />{name}
          </button>
          <button aria-label={'Close conversation with ' + name} onClick={() => closeTab(id)}>×</button>
        </div>;
      })}
    </div>
    <header>
      <div><Presence id={activeId} blocked={blocked[activeId]} />
        <div><b>{buddy.name}</b><div>{buddy.mood}</div></div>
      </div>
      <div className="msn-actions">
        <button disabled title="Invite"><img src="/xp/icons/messenger.png" alt="Invite" /></button>
        <button disabled title="Share files"><img src="/xp/icons/folder-net.png" alt="Share files" /></button>
        <button disabled title="Voice call">☎</button>
        <button disabled title="Webcam"><img src="/xp/icons/video.png" alt="Webcam" /></button>
        <button onClick={() => setBlocked(b => ({...b,[activeId]:!b[activeId]}))} title={(blocked[activeId] ? 'Unblock ' : 'Block ') + buddy.name}>
          <Presence id={activeId} blocked={!blocked[activeId]} />{blocked[activeId] ? 'Unblock' : 'Block'}
        </button>
        <button disabled title="Change scene"><img src="/xp/icons/paint-xp.png" alt="Change scene" /></button>
        <button disabled title="More actions"><img src="/xp/icons/window.png" alt="More actions" /></button>
      </div>
    </header>
    {isBell && <BellPetControls bell={bell} disabled={blocked.bot} />}
    <div className="msn-main">
      <div className="msn-left">
        <div className="msn-history">
          <div className="msn-info"><img src="/xp/icons/info.png" alt="" />
            {blocked[activeId] ? buddy.name + ' is blocked.' : buddy.status === 'offline' ? buddy.name + ' is Offline and may not reply.' : buddy.mood}
          </div>
          <div role="log" aria-live="polite">
            {log?.map((msg,i) => msg.role === 'system' ? <em key={i}>{msg.text}</em> :
              <div key={i}><span>{msg.sender} says:</span>
                <div style={{fontWeight: msg.role === 'user' && boldText ? 700 : 400}}>{msg.text}</div>
              </div>)}
            {typing && <em>{buddy.name} is typing a message...</em>}
            <div ref={endRef} />
          </div>
        </div>
        <div className="msn-grip" />
        <div className="msn-compose">
          <div className="msn-options" onClick={e=>e.stopPropagation()}>
            <button title="Insert smiley" aria-expanded={showEmoji} onClick={()=>setShowEmoji(!showEmoji)}>🙂<small>▾</small></button>
            <button title="Show intro message" onClick={()=>pushMsg(activeId,{sender:buddy.name,role:'assistant',text:buddy.greeting})}>😉<small>▾</small></button>
            <button title="Send a Nudge" onClick={handleNudge}><span className="msn-nudge">😮</span></button>
            <button title="Play alert sound" onClick={()=>xpSound.play('notify',0.55)}><img src="/xp/icons/volume.png" alt="" /></button>
            <button title="Clear conversation" onClick={()=>isBell ? bell.clear() : setMessages(prev=>({...prev,[activeId]:[]}))}>A̶B̶</button>
            {showEmoji && <div className="msn-smilies">{SMILIES.map(em=>
              <button key={em} onClick={()=>{setDraft(d=>d+em); setShowEmoji(false); input.current?.focus();}}>{em}</button>)}</div>}
          </div>
          <textarea ref={input} id="bell-input" aria-label="Message" placeholder="Type your message here..." value={draft}
            style={{fontWeight:boldText ? 700 : 400}} onChange={e=>setDraft(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();handleSend();}}} />
          <div className="msn-send">
            <button title="Toggle bold text" aria-pressed={boldText} onClick={()=>setBoldText(v=>!v)}>A</button>
            <button title="Open My Projects" onClick={()=>onOpenApp('projects')}><img src={APP_REGISTRY.projects.icon} alt="" /></button>
            <button disabled={!draft.trim() || typing} onClick={()=>{handleSend();input.current?.focus();}}>Send</button>
            <button title="Open Help" onClick={()=>onOpenApp('help')}><img src="/xp/icons/help.png" alt="" /></button>
          </div>
        </div>
        <div className="msn-time">{isBell ? formatWlmTimestamp(bell.received) : lastReceived}</div>
      </div>
      {showSidebar && <aside>
        <div><div className="msn-frame">{isBell ? <BellPicture bell={bell} size={96} disabled={blocked.bot}/> : <UserAvatarSvg size={96} variant="guest"/>}</div>
          <div className="msn-photo-caption"><img src="/xp/icons/camera.png" alt="" />▾</div></div>
        <div><div className="msn-frame"><UserAvatarSvg size={96}/></div><div className="msn-photo-caption">▾</div></div>
      </aside>}
      <button className="msn-toggle" title={showSidebar ? 'Hide display pictures' : 'Show display pictures'} onClick={()=>setShowSidebar(v=>!v)}>{showSidebar ? '›' : '‹'}</button>
    </div>
  </div>;
};
