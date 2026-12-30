import { useEffect, useRef, useState } from 'react';
import { APP_REGISTRY } from '../data/apps';
import { PORTFOLIO } from '../data/portfolio';
import type { AppId } from '../types/os';
import { UserAvatarSvg } from './XpFlag';
import './StartMenu.css';

interface StartMenuProps {
  userName: string;
  userVariant: 'primary' | 'guest';
  recent: AppId[];
  onOpenApp: (appId: AppId) => void;
  onAppContext: (e: React.MouseEvent, appId: AppId) => void;
  onLogOff: () => void;
  onShutDown: () => void;
  onClose: () => void;
}

const left: AppId[] = ['projects','contact','about','resume','paint','computer','ipod','messenger'];
const right: AppId[] = ['media-player','image-viewer','control','search','run','cmd'];
const labels: Partial<Record<AppId,string>> = {
  'media-player': 'Media Player', ipod: 'iPod Classic', search: 'Search', run: 'Run...',
};
const portfolio: AppId[] = ['about','contact','projects','resume'];
const programs = (Object.keys(APP_REGISTRY) as AppId[])
  .filter(id => !portfolio.includes(id) && id !== 'app-properties')
  .sort((a,b) => APP_REGISTRY[a].title.localeCompare(APP_REGISTRY[b].title));
const all = 'All Programs';

export function StartMenu({userName, userVariant, recent, onOpenApp, onAppContext, onLogOff, onShutDown, onClose}: StartMenuProps) {
  const [flyout, setFlyout] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  function cancel() { window.clearTimeout(timer.current); }
  function show(title: string) { cancel(); setFlyout(title); }
  function schedule(title = '') {
    cancel();
    if (window.matchMedia('(hover: hover)').matches && title !== flyout) {
      timer.current = window.setTimeout(() => setFlyout(title), title ? 260 : 320);
    }
  }
  useEffect(() => {
    root.current?.focus({preventScroll:true});
    return cancel;
  }, []);

  const entry = (id: AppId, pinned = false, compact = false) => {
    const def = APP_REGISTRY[id];
    return <button key={id} role="menuitem" className={compact ? 'xp-sm-flyout-item' : 'xp-sm-item'}
      onMouseEnter={compact ? cancel : () => schedule()} onClick={() => onOpenApp(id)} onContextMenu={e => onAppContext(e,id)}>
      <img draggable={false} src={def.icon} alt="" />
      {pinned ? <span><b>{def.title}</b><span className="xp-sm-sub">{def.subtitle}</span></span>
        : <span>{compact ? def.title : labels[id] ?? def.title}</span>}
    </button>;
  };
  const socials = (compact = false) => (compact ? PORTFOLIO.socials : PORTFOLIO.socials.slice(0,3)).map(s =>
    <a key={s.label} className={compact ? 'xp-sm-flyout-item' : 'xp-sm-item'} role="menuitem" href={s.url}
      target="_blank" rel="noreferrer" onMouseEnter={compact ? cancel : () => schedule()} onClick={onClose}>
      <img src={s.icon} alt="" />{compact ? <span>{s.label}</span> : <b>{s.label}</b>}
    </a>);

  const group = (title: string) => (
    <div className="xp-sm-group" onMouseLeave={cancel}>
      <button role="menuitem" aria-haspopup="menu" aria-expanded={flyout === title}
        className="xp-sm-item" onMouseEnter={() => schedule(title)}
        onClick={e => {
          const open = title !== flyout || e.detail === 0;
          show(open ? title : '');
          if (open && !e.detail) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.xp-sm-flyout-item')?.focus());
        }}>
        {title === all ? <><b>{title}</b><img src="/xp/icons/all-programs-arrow.svg" alt="" /></>
          : <><img src="/xp/icons/recent-xp.png" alt="" /><b>{title}</b><i /></>}
      </button>
      {flyout === title && <div className="xp-sm-flyout" onMouseEnter={cancel} role="menu" aria-label={title}>
        {title === all ? <>
          {portfolio.map(id => entry(id,false,true))}
          <hr />{socials(true)}<hr />
          {programs.map(id => entry(id,false,true))}
        </> : recent.length ? recent.map(id => entry(id,false,true)) : <button className="xp-sm-flyout-item" disabled>(Empty)</button>}
      </div>}
    </div>
  );

  return (
    <div className="xp-start-menu" role="menu" aria-label="Start Menu" tabIndex={-1} ref={root}
      onMouseLeave={cancel} onContextMenu={e => e.preventDefault()}
      onKeyDown={e => {
        const target = e.target as HTMLElement;
        const panel = target.closest('.xp-sm-flyout');
        if (flyout && (e.key === 'Escape' || (panel && e.key === 'ArrowLeft'))) {
          e.preventDefault();
          e.stopPropagation();
          root.current?.querySelector<HTMLElement>('[aria-expanded=true]')?.focus();
          show('');
          return;
        }
        if (e.key === 'ArrowRight' && target.hasAttribute('aria-haspopup')) {
          e.preventDefault();
          target.click();
          return;
        }
        if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
        e.preventDefault();
        cancel();
        const buttons = Array.from((panel ?? e.currentTarget).querySelectorAll<HTMLElement>('button:enabled, a'))
          .filter(el => panel || !el.closest('.xp-sm-flyout'));
        if (!buttons.length) return;
        const index = buttons.indexOf(target);
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length-1 :
          e.key === 'ArrowDown' ? (index+1)%buttons.length : (index<=0 ? buttons.length : index)-1;
        buttons[next].focus();
      }}>
      <div className="xp-sm-header" onMouseEnter={() => schedule()}>
        <div className="xp-sm-avatar"><UserAvatarSvg size={36} variant={userVariant} /></div>
        <span>{userName}</span>
      </div>
      <div className="xp-sm-body">
        <div className="xp-sm-left">
          {left.map((id,i) => entry(id,i<2))}
          {group(all)}
        </div>
        <div className="xp-sm-right">
          {socials()}
          {group('Recently Used')}
          {right.map(id => entry(id))}
        </div>
      </div>
      <div className="xp-sm-footer" onMouseEnter={() => schedule()}>
        <button className="xp-sm-power-btn" onClick={() => { onClose(); onLogOff(); }}>
          <img src="/xp/icons/logoff.png" alt="" />Log Off
        </button>
        <button className="xp-sm-power-btn" onClick={() => { onClose(); onShutDown(); }}>
          <img src="/xp/icons/xp-turnoff.png" alt="" />Shut Down
        </button>
      </div>
    </div>
  );
}
