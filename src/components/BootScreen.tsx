import { PORTFOLIO } from '../data/portfolio';
import { useEffect } from 'react';
import { XpFlag } from './XpFlag';

export function WindowsLogo({ boot = false }: { boot?: boolean }) {
  return (
    <span className="xp-wordmark" role="img" aria-label={PORTFOLIO.osLabel + ', ' + PORTFOLIO.role}>
      <XpFlag size={boot ? 174 : 104} shadow={false} />
      <svg viewBox="0 0 400 106" aria-hidden="true">
        <text x="0" y="72" fontSize="80" textLength="334" lengthAdjust="spacingAndGlyphs">{PORTFOLIO.brandName}</text>
        <text x="340" y="35" fontSize="56" fill="#e75828" textLength="58" lengthAdjust="spacingAndGlyphs">xp</text>
        <text x="9" y="100" fontSize="24" fontStyle="italic" letterSpacing="-.6">{PORTFOLIO.role}</text>
      </svg>
    </span>
  );
}

export function BootScreen({ onDone, quickStart }: { onDone: () => void; quickStart: boolean }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDone, quickStart ? 1000 : 6000);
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
    <button className="xp-boot-screen" data-resume={quickStart} onClick={onDone} aria-label="Starting Windows XP. Click to skip.">
      <WindowsLogo boot />
      <span className="xp-boot-bar"><span /></span>
      <span className="xp-boot-footer">
        <span>For the best experience<br />Enter Full Screen (F11)</span>
        <strong>Portfolio<sup>®</sup></strong>
      </span>
    </button>
  );
}
