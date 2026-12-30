import { useEffect, useRef, useState } from 'react';

type Command = { label: string; run?: () => void; checked?: boolean };
export function AppMenu({ menus }: { menus: Record<string, Command[]> }) {
  const [open, setOpen] = useState('');
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen('');
    };
    const close = () => setOpen('');
    document.addEventListener('pointerdown', dismiss);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('blur', close);
    };
  }, [open]);
  return <div className="xp-menubar" role="menubar" ref={bar}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(''); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(''); }}>
    {Object.entries(menus).map(([label, items]) =>
      <div key={label} style={{position:'relative'}} onMouseEnter={() => { if (open && items.length) setOpen(label); }}>
        <button className={'xp-menu-trigger' + (open === label ? ' open' : '')} role="menuitem"
          aria-expanded={label === open} disabled={!items.length} style={!items.length ? {color:'#979589'} : undefined}
          onClick={() => setOpen(open === label ? '' : label)}>{label}</button>
        {open === label && <div className="xp-dropdown-menu" role="menu" style={label==='Help' ? {left:'auto',right:0}:undefined}>
          {items.map(({label: name,run,checked}) =>
            <button key={name} role="menuitem" className="xp-dropdown-item" disabled={!run}
              onClick={() => {setOpen('');run?.();}}>
              {name}{checked && <span>✓</span>}
            </button>)}
        </div>}
      </div>)}
  </div>;
}
