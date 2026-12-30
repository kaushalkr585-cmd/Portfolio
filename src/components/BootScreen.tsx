import { PORTFOLIO } from '../data/portfolio';
import { useEffect } from 'react';
import { XpFlag } from './XpFlag';

export function WindowsLogo({ boot = false }: { boot?: boolean }) {
  return (
    <div className="xp-wordmark" aria-label="Portfolio XP">
      <XpFlag size={boot ? 174 : 132} shadow={false} />
      <div>{PORTFOLIO.brandName}<b>xp</b></div>
      <small>{PORTFOLIO.role}</small>
    </div>
  );
}

export function BootScreen({ onDone, quickStart }: { onDone: () => void; quickStart: boolean }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDone, quickStart ? 2200 : 3800);
    const skip = (event: KeyboardEvent) => {
      if (['Enter', ' ', 'Escape'].includes(event.key)) onDone();
    };
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('keydown', skip);
    };
  }, [onDone, quickStart]);

  return (
    <button className="xp-boot-screen" onClick={onDone} aria-label="Starting Windows XP. Click to skip.">
      <WindowsLogo boot />
      <span className="xp-boot-bar"><span /></span>
      <span className="xp-boot-footer">
        <span>For the best experience<br />Enter Full Screen (F11)</span>
        <strong>Portfolio<sup>®</sup></strong>
      </span>
    </button>
  );
}
