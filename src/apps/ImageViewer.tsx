import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import { xpSound } from '../lib/sound';
import './ImageViewer.css';

interface ImageViewerProps {
  initialIndex?: number;
  onSetWallpaper: (id: string) => void;
  onClose: () => void;
  onMaximize: () => void;
  onMinimize: () => void;
  maximized: boolean;
}

const assets = PORTFOLIO_PROJECTS.flatMap(project => project.slides.flatMap(slide =>
  slide.imageUrl && !slide.videoUrl
    ? [{ src: slide.imageUrl, name: project.title.split(' — ')[0] + ' — ' + slide.label }]
    : []));
const folders = { Assets: assets, Wallpapers: XP_WALLPAPERS };
type Folder = keyof typeof folders;

function Picture({ src, name, zoom, rotation, toggle }: {
  src: string; name: string; zoom: boolean; rotation: number; toggle: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const sideways = rotation % 180 !== 0;
  const width = sideways ? size.height : size.width;
  const height = sideways ? size.width : size.height;
  const clamp = (n: number, max: number) => Math.max(-max / 2, Math.min(max / 2, n));
  return <div className="iv-picture" ref={stage} onDoubleClick={toggle}
    style={{ cursor: zoom ? 'grab' : 'zoom-in' }}
    onPointerDown={event => {
      if (!zoom || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
    }}
    onLostPointerCapture={() => { drag.current = null; }}
    onPointerMove={event => {
      if (!drag.current) return;
      setOffset({ x: clamp(event.clientX - drag.current.x, size.width), y: clamp(event.clientY - drag.current.y, size.height) });
    }}>
    <img src={src} alt={name} draggable={false} style={{ width, height,
      transform: `translate(${offset.x}px,${offset.y}px) rotate(${rotation}deg) scale(${zoom ? 2 : 1})` }} />
  </div>;
}

export function ImageViewer({ initialIndex, onSetWallpaper, onClose, onMinimize, onMaximize, maximized }: ImageViewerProps) {
  const [folder, setFolder] = useState<Folder>(initialIndex === undefined ? 'Assets' : 'Wallpapers');
  const [index, setIndex] = useState(initialIndex ?? 0);
  const [zoom, setZoom] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [slideshow, setSlideshow] = useState(false);
  const [menu, setMenu] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [notice, setNotice] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const items = folders[folder];
  const item = items[index] ?? items[0];
  const toggle = () => setZoom(value => !value);

  const move = useCallback((step: number) => {
    setIndex(i => (i + step + items.length) % items.length);
    setRotation(0);
    setZoom(false);
    setNotice('');
  }, [items.length]);

  useEffect(() => {
    if (!slideshow) return;
    const timer = setInterval(() => move(1), 2500);
    return () => clearInterval(timer);
  }, [slideshow, move]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.querySelector('[role=menubar]')?.contains(event.target as Node)) setMenu('');
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [menu]);

  const path = 'C:\\Users\\' + PORTFOLIO.fullName.split(' ')[0] + '\\';
  const command = (label: string, action?: () => void) =>
    <button role="menuitem" disabled={!action} onClick={() => { setMenu(''); action?.(); }}>{label}</button>;
  return <div className="iv" ref={root} tabIndex={0} autoFocus
    onKeyDown={event => {
      if (event.target instanceof HTMLSelectElement) return;
      if (event.key === 'Escape') { setMenu(''); setZoom(false); setSlideshow(false); }
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    }}>
    <div role="menubar">
      {['File', 'Edit', 'View', 'Help'].map(label => {
        const disabled = label === 'Edit' || label === 'Help';
        return <div key={label} onMouseEnter={() => { if (menu && !disabled) setMenu(label); }}>
          <button role="menuitem" aria-expanded={menu === label} disabled={disabled}
            onClick={() => setMenu(menu === label ? '' : label)}>{label}</button>
          {menu === label && <div role="menu">
            {menu === 'File' ? <>
              {command('Open...')}
              {command('Print...')}
              {folder === 'Wallpapers' && command('Set as Wallpaper', () => {
                onSetWallpaper(XP_WALLPAPERS[index].id);
                xpSound.play('ding', 0.5);
                setNotice('Desktop background updated');
              })}
              <hr />{command('Exit', onClose)}
            </> : <>
              {command(maximized ? 'Restore' : 'Maximize', window.innerWidth > 680 ? onMaximize : undefined)}
              {command('Minimize', onMinimize)}
              <hr />
              {command('Rotate clockwise', () => setRotation(r => (r + 90) % 360))}
              {command(slideshow ? 'Stop slideshow' : 'Start slideshow', () => setSlideshow(!slideshow))}
            </>}
          </div>}
        </div>;
      })}
    </div>
    <div className="iv-path">
      Address
      <select aria-label="Address" value={folder} onChange={event => {
        setFolder(event.target.value as Folder);
        move(0);
        setIndex(0);
        setSlideshow(false);
      }}>
        {Object.keys(folders).map(key => <option key={key} value={key}>{path + key}</option>)}
      </select>
      <img src="/xp/icons/go.png" alt="" /> Go
    </div>
    <div className="iv-stage" onLoad={event => {
      const img = event.target as HTMLImageElement;
      setDimensions(img.naturalWidth + ' × ' + img.naturalHeight);
    }}>
      <Picture key={item.src + zoom + rotation} {...item} zoom={zoom} rotation={rotation} toggle={toggle} />
      {notice && <span role="status">{notice}</span>}
    </div>
    <div className="iv-tools" role="toolbar" aria-label="Image controls">
      <button onClick={() => move(-1)}><i />Back</button>
      <button onClick={() => move(1)}><i />Next</button>
      <button disabled aria-label="Print"><img src="/xp/icons/printer.png" alt="" /></button>
      <button aria-pressed={zoom} onClick={toggle}><b />Zoom</button>
      <button disabled aria-label="Save"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#5054b8" stroke="#323480" d="M1 1h19l3 3v19H1z"/>
        <path fill="#e9e8ee" d="M5 1h14v10H5zM5 14h14v9H5z"/>
        <path fill="#353581" d="M15 1h3v9h-3zM2 20h2v2H2z"/>
        <path stroke="#918cb3" d="M6 16h12M6 18h12M6 20h12"/>
      </svg></button>
    </div>
    <div className="iv-status" aria-live="polite">
      <span title={item.name}>{item.name}</span><span>{index + 1} of {items.length} · {dimensions}</span>
    </div>
  </div>;
}
