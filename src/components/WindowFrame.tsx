import React, { useRef, useState } from 'react';
import type { WindowInstance } from '../types/os';

interface WindowFrameProps {
  win: WindowInstance;
  isActive: boolean;
  onFocus: () => void;
  onMenu: (e: React.MouseEvent) => void;
  onHelp: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (rect: { x: number; y: number; width: number; height: number }) => void;
  children: React.ReactNode;
}

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  onFocus,
  onMenu,
  onHelp,
  onMinimize,
  onMaximize,
  onClose,
  onMove,
  onResize,
  children,
}) => {
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [opening, setOpening] = useState(true);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 680;
  const effectiveMax = win.maximized || (isMobile && win.resizable);
  const targetW = isMobile && win.appId === 'ipod' ? 276 : win.width;
  const targetH = isMobile && win.appId === 'ipod' ? 454 : win.height;
  const clampedW = isMobile && !effectiveMax ? Math.min(targetW, window.innerWidth - 12) : targetW;
  const clampedH = isMobile && !effectiveMax ? Math.min(targetH, window.innerHeight - 52) : targetH;
  const winLeft = effectiveMax ? 0 : isMobile ? Math.max(6, Math.round((window.innerWidth - clampedW) / 2)) : win.x;
  const winTop = effectiveMax ? 0 : isMobile ? Math.max(8, Math.round((window.innerHeight - 36 - clampedH) / 2)) : win.y;

  const startDrag = (e: React.MouseEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, img')) return;
    if (effectiveMax) return;
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: win.x, origY: win.y };
    const onMoveEvt = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const nx = Math.max(-win.width + 80, Math.min(window.innerWidth - 80, dragRef.current.origX + ev.clientX - dragRef.current.startX));
      const ny = Math.max(0, Math.min(window.innerHeight - 62, dragRef.current.origY + ev.clientY - dragRef.current.startY));
      onMove(nx, ny);
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', onMoveEvt);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMoveEvt);
    window.addEventListener('mouseup', onUp);
  };

  const startResize = (dir: ResizeDir) => (e: React.MouseEvent) => {
    if (e.button !== 0 || effectiveMax || !win.resizable) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { x: win.x, y: win.y, width: win.width, height: win.height };

    const onMoveEvt = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let { x, y, width, height } = orig;

      if (dir.includes('e')) width = Math.max(win.minWidth, orig.width + dx);
      if (dir.includes('s')) height = Math.max(win.minHeight, orig.height + dy);
      if (dir.includes('w')) {
        const nextW = Math.max(win.minWidth, orig.width - dx);
        x = orig.x + (orig.width - nextW);
        width = nextW;
      }
      if (dir.includes('n')) {
        const nextH = Math.max(win.minHeight, orig.height - dy);
        y = Math.max(0, orig.y + (orig.height - nextH));
        height = nextH;
      }
      onResize({ x, y, width, height });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMoveEvt);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMoveEvt);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      className={`xp-window ${isActive ? '' : 'inactive'} ${effectiveMax ? 'maximized' : ''} ${opening ? 'opening' : ''} ${win.closing ? 'closing' : ''} ${win.minimizing ? 'minimizing' : ''} ${win.restoring ? 'restoring' : ''} ${win.zooming ? 'zooming' : ''} ${win.nudging ? 'nudging' : ''}`}
      style={{
        display: win.minimized && !win.minimizing ? 'none' : undefined,
        left: winLeft,
        top: winTop,
        width: effectiveMax ? '100%' : clampedW,
        height: effectiveMax ? '100%' : clampedH,
        zIndex: win.zIndex,
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && opening) setOpening(false);
      }}
      onMouseDownCapture={onFocus}
      role="dialog"
      aria-label={win.title}
    >
      <div
        className="xp-titlebar"
        onMouseDown={startDrag}
        onContextMenu={onMenu}
        onDoubleClick={e => { if (win.resizable && !(e.target as Element).closest('button, img') && !isMobile) onMaximize(); }}
      >
        <div className="xp-titlebar-left">
          {win.appId !== 'display' && win.appId !== 'system-properties' && win.appId !== 'app-properties' && win.appId !== 'winver' && (
            <img src={win.icon} alt="" onClick={onMenu} onDoubleClick={onClose} className="xp-titlebar-icon" draggable={false} />
          )}
          <span className="xp-titlebar-text">{win.title}</span>
        </div>
        <div className="xp-win-controls">
          {(win.appId === 'display' || win.appId === 'system-properties') && (
            <button type="button" className="xp-win-btn" title="Help" aria-label="Help" onClick={onHelp}>
              <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true">
                <text x="10.5" y="15.2" textAnchor="middle" fill="currentColor" fontFamily="Tahoma, sans-serif" fontSize="13.5" fontWeight="700">?</text>
              </svg>
            </button>
          )}
          {win.appId !== 'run' && win.appId !== 'display' && win.appId !== 'system-properties' && win.appId !== 'app-properties' && win.appId !== 'winver' && (
            <button type="button" className="xp-win-btn" title="Minimize" aria-label="Minimize" onClick={onMinimize}>
              <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true" shapeRendering="crispEdges">
                <rect x="4" y="13" width="7" height="3" fill="currentColor" />
              </svg>
            </button>
          )}
          {win.appId !== 'run' && win.appId !== 'display' && win.appId !== 'system-properties' && win.appId !== 'app-properties' && win.appId !== 'winver' && (
            <button
              type="button"
              className="xp-win-btn"
              title={effectiveMax ? 'Restore Down' : 'Maximize'}
              aria-label={effectiveMax ? 'Restore' : 'Maximize'}
              disabled={!win.resizable || isMobile}
              onClick={onMaximize}
            >
              {effectiveMax ? (
                <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true" shapeRendering="crispEdges">
                  <path d="M8 5h8v7h-2v-1h1V7H9v1H8V5z" fill="currentColor" />
                  <path d="M5 9h8v7H5V9zm1 2v4h6v-4H6z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true" shapeRendering="crispEdges">
                  <path d="M5 5h11v11H5V5zm1 3v7h9V8H6z" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
          <button type="button" className="xp-win-btn close" title="Close" aria-label="Close" onClick={onClose}>
            <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true">
              <path
                d="M6.2 6.2L14.8 14.8M14.8 6.2L6.2 14.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="xp-window-body">{children}</div>

      {!effectiveMax && win.resizable && (
        <>
          <div className="xp-resize-handle xp-resize-n" onMouseDown={startResize('n')} />
          <div className="xp-resize-handle xp-resize-s" onMouseDown={startResize('s')} />
          <div className="xp-resize-handle xp-resize-e" onMouseDown={startResize('e')} />
          <div className="xp-resize-handle xp-resize-w" onMouseDown={startResize('w')} />
          <div className="xp-resize-handle xp-resize-nw" onMouseDown={startResize('nw')} />
          <div className="xp-resize-handle xp-resize-ne" onMouseDown={startResize('ne')} />
          <div className="xp-resize-handle xp-resize-sw" onMouseDown={startResize('sw')} />
          <div className="xp-resize-handle xp-resize-se" onMouseDown={startResize('se')} />
        </>
      )}
    </div>
  );
};
