import { useLayoutEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { APP_REGISTRY, resolveAppAlias } from '../data/apps';
import type { AppId } from '../types/os';

const panels = [
  { name: 'Social Links', items: PORTFOLIO.socials },
  { name: 'Skills', items: PORTFOLIO.skills },
  { name: 'Software', items: PORTFOLIO.software },
];
const locations: AppId[] = ['about', 'projects', 'resume', 'contact', 'computer'];

export function AboutMe({ onOpenApp, onClose }: { onOpenApp: (app: AppId) => void; onClose: () => void }) {
  const [menu, setMenu] = useState('');
  const [closed, setClosed] = useState<string[]>([]);
  const [address, setAddress] = useState('About Me');
  const [social, setSocial] = useState<typeof PORTFOLIO.socials[number]>();
  const [page, setPage] = useState(0);
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const i = page;
    const bio = content.current!;
    const pane = bio.scrollHeight > bio.clientHeight ? bio : bio.parentElement!;
    pane.scrollTop = i === 0 ? 0 : Math.min((bio.querySelectorAll('section')[i]?.offsetTop ?? 0) - 18, (pane.scrollHeight - pane.clientHeight) * i / (PORTFOLIO.bioParagraphs.length - 1));
  }, [page]);
  const go = (id: AppId | null) => {
    setMenu('');
    setAddress('About Me');
    if (id && id !== 'about') onOpenApp(id);
    else setPage(0);
  };
  const menus = {
    File: [
      ...locations.slice(1).map(id => ({ name: APP_REGISTRY[id].title, run: () => go(id) })),
      { name: 'Close', run: onClose },
    ],
    View: [
      { name: 'Expand All Panels', run: () => setClosed([]) },
      { name: 'Collapse All Panels', run: () => setClosed(panels.map(p => p.name)) },
    ],
    Help: [{ name: 'Help and Support', run: () => go('help') }, { name: 'About Windows', run: () => go('winver') }],
  };
  return (
    <div className="xp-profile" onClick={() => setMenu('')} onKeyDown={e => {
      if (e.key === 'Escape') { setMenu(''); setSocial(undefined); }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(''); }}>
      <div className="xp-menubar">
        {(['File', 'View', 'Help'] as const).map(label => (
          <div key={label} style={{position:'relative'}}>
            <button className={'xp-menu-trigger ' + (menu === label ? 'open' : '')}
              onMouseEnter={() => menu && setMenu(label)}
              onClick={e => { e.stopPropagation(); setMenu(menu === label ? '' : label); }}>{label}</button>
            {menu === label && <div className="xp-dropdown-menu">
              {menus[label].map(item => <button className="xp-dropdown-item" key={item.name} onClick={item.run}>{item.name}</button>)}
            </div>}
          </div>
        ))}
        <div className="xp-throbber"><img src="/xp/xp-logo-favicon.png" alt="" /></div>
      </div>
      <div className="xp-toolbar">
        <button className="xp-tb-action" disabled={!page} onClick={() => setPage(page-1)} title="Previous">
          <i className="xp-nav-arrow back" /><span>Previous</span>
        </button>
        <button className="xp-tb-action" disabled={page === PORTFOLIO.bioParagraphs.length-1} onClick={() => setPage(page+1)} title="Next">
          <i className="xp-nav-arrow" /><span>Next</span>
        </button>
        <div className="xp-tb-sep" />
        {locations.slice(1,3).map(id => <button key={id} className="xp-tb-action" onClick={() => go(id)}>
          <img src={APP_REGISTRY[id].icon} alt="" />{APP_REGISTRY[id].title}
        </button>)}
        <button className="xp-tb-action" title="Up to My Computer" onClick={() => go('computer')}>
          <img src="/xp/icons/folder-open.png" alt="" /><b className="xp-up-arrow">⬆</b>
        </button>
      </div>
      <form className="xp-addressbar" onSubmit={e => { e.preventDefault(); go(resolveAppAlias(address)); }}>
        <label className="xp-address-label" htmlFor="profile-address">Address</label>
        <div className="xp-address-input-wrap">
          <img src={APP_REGISTRY.about.icon} alt="" />
          <input id="profile-address" className="xp-address-input" value={address} onFocus={e => e.target.select()} onChange={e => setAddress(e.target.value)} />
          <button className="xp-combo-btn" type="button" aria-label="Choose location" onClick={e => {e.stopPropagation(); setMenu(menu === 'address' ? '' : 'address');}}>⌄</button>
          {menu === 'address' && <div className="xp-dropdown-menu">
            {locations.map(id => <button type="button" className="xp-dropdown-item" key={id} onClick={() => go(id)}>{APP_REGISTRY[id].title}</button>)}
          </div>}
        </div>
        <button className="xp-tb-action" disabled={!resolveAppAlias(address)}><img src="/xp/icons/go.png" alt="" />Go</button>
      </form>
      <div className="xp-profile-body">
        <aside className="xp-task-pane">
          {panels.map(({ name, items }) => (
            <section key={name}>
              <button aria-expanded={!closed.includes(name)} onClick={() => setClosed(closed.includes(name) ? closed.filter(n => n !== name) : [...closed,name])}>{name}<i /></button>
              {!closed.includes(name) && <div>{items.map(item => (
                'url' in item && typeof item.url === 'string'
                  ? <button key={item.label} onClick={() => setSocial({ ...item, url: String(item.url) })}><img src={item.icon} alt="" />{item.label}</button>
                  : <span key={item.label}><img src={item.icon} alt="" />{item.label}</span>
              ))}</div>}
            </section>
          ))}
        </aside>
        <div className="xp-bio" ref={content}>
          <h1>About Me</h1>
          {PORTFOLIO.bioParagraphs.map(({ title, text }) => (
            <section key={title}>
              <span className="xp-sticker" aria-hidden="true" />
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.1 }}>
                  {title}
                </h2>
                <p>
                  {text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                    part.startsWith('**') && part.endsWith('**') ? (
                      <strong key={idx}>{part.slice(2, -2)}</strong>
                    ) : (
                      <span key={idx}>{part}</span>
                    ),
                  )}
                </p>
              </div>
            </section>
          ))}
          <footer>
            <button className="xp-btn" onClick={() => go('projects')}>View My Projects</button>
            <button className="xp-btn" onClick={() => go('resume')}>Open My Resume</button>
            <button className="xp-btn" onClick={() => go('contact')}>Contact Me</button>
          </footer>
        </div>
      </div>
      <div className="xp-statusbar"><span>Learn more about {PORTFOLIO.fullName.split(' ')[0]}</span><span>{PORTFOLIO.availability}</span></div>
      {social && <div className="xp-link-prompt">
        <div className="xp-window" role="dialog" aria-label="Open link">
          <div className="xp-titlebar"><strong>Open link</strong><button className="xp-win-btn close" onClick={() => setSocial(undefined)}>✕</button></div>
          <p><img src="/xp/icons/info.png" alt="" />Open {social.label} in a new browser tab?</p>
          <footer>
            <a autoFocus className="xp-btn default" href={social.url} target="_blank" rel="noreferrer" onClick={() => setSocial(undefined)}>Visit {social.label}</a>
            <button className="xp-btn" onClick={() => setSocial(undefined)}>Cancel</button>
          </footer>
        </div>
      </div>}
    </div>
  );
}
