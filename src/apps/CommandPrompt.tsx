import React, { useEffect, useRef, useState } from 'react';
import { resolveAppAlias } from '../data/apps';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { XP_WALLPAPERS } from '../data/wallpapers';
import type { AppId, PowerState, ThemeId } from '../types/os';

interface CommandPromptProps {
  onOpenApp: (id: AppId) => void;
  onSetTheme: (theme: ThemeId) => void;
  onSetWallpaper: (id: string) => void;
  onPower: (next: PowerState) => void;
  onClose: () => void;
}

export const CommandPrompt: React.FC<CommandPromptProps> = ({
  onOpenApp,
  onSetTheme,
  onSetWallpaper,
  onPower,
  onClose,
}) => {
  const [lines, setLines] = useState<string[]>([
    `${PORTFOLIO.osLabel} [Version 5.1.2600]`,
    'Inspired by Microsoft Windows XP',
    '',
    "Type 'help' for a list of commands.",
    '',
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histPtr, setHistPtr] = useState(-1);
  const [fgColor, setFgColor] = useState('#e5e7eb');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [lines]);

  const append = (...more: string[]) => setLines((prev) => [...prev, ...more]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const promptLine = `C:\\Users\\${PORTFOLIO.fullName.split(' ')[0]}> ${trimmed}`;
    if (!trimmed) {
      append(promptLine);
      return;
    }
    setHistory((h) => [trimmed, ...h]);
    setHistPtr(-1);

    const [cmd, ...rest] = trimmed.split(/\s+/);
    const arg = rest.join(' ').toLowerCase();
    const c = cmd.toLowerCase();

    if (c === 'help') {
      append(
        promptLine,
        'Commands:',
        '  HELP                 Show this help message',
        '  AUTHOR / WHOAMI      Show portfolio owner info',
        '  PROJECTS             List all featured projects',
        '  STACK                Show design & engineering stack',
        '  VER / VERSIONS       Show OS version & history',
        '  ATTRIBUTION          Show Windows XP asset credits',
        '  DATE / TIME          Show current date/time',
        '  DIR / LS             List desktop apps',
        '  OPEN <app>           Launch an app (e.g. open paint, open projects)',
        '  THEME <blue|olive|silver>  Switch Windows XP Luna theme',
        '  WALLPAPER <id>       Switch XP wallpaper (e.g. bliss, azul, tulips)',
        '  COLOR <green|amber|cyan|white>  Change terminal text color',
        '  NEOFETCH             Display ASCII system card',
        '  CLS / CLEAR          Clear screen',
        '  BSOD                 Trigger classic Blue Screen Easter egg',
        '  LOGOFF / RESTART / SHUTDOWN  Power lifecycle commands',
        '  EXIT                 Close Command Prompt',
        '',
      );
    } else if (c === 'cls' || c === 'clear') {
      setLines([]);
    } else if (c === 'author' || c === 'whoami') {
      append(promptLine, `${PORTFOLIO.fullName} — ${PORTFOLIO.role}`, PORTFOLIO.availability, PORTFOLIO.email, '');
    } else if (c === 'winver') {
      onOpenApp('winver');
      append(promptLine, 'Opening About Portfolio...', '');
    } else if (c === 'ver') {
      append(promptLine, PORTFOLIO.version, '');
    } else if (c === 'versions') {
      append(
        promptLine,
        `${PORTFOLIO.osLabel} Version History:`,
        '  v2.0  Current — Full XP power cycle, 19 apps, 3 Luna themes, 20 XP wallpapers',
        '  v1.0  Initial shell, desktop icons, taskbar & Start Menu',
        '',
      );
    } else if (c === 'attribution' || c === 'disclaimer') {
      append(
        promptLine,
        'Windows XP icons (shell32.dll), wallpapers, WAV sounds, and CUR cursors',
        'are sourced strictly from the Windows XP folder in the provided Windows Assets archive.',
        'Inspired by the classic Microsoft Windows XP Luna aesthetic.',
        'All trademarks belong to Microsoft Corporation. Demo/personal portfolio use.',
        '',
      );
    } else if (c === 'date') {
      append(promptLine, `Current date is ${new Date().toDateString()}`, '');
    } else if (c === 'time') {
      append(promptLine, `Current time is ${new Date().toLocaleTimeString()}`, '');
    } else if (c === 'stack') {
      append(promptLine, 'Skills: ' + PORTFOLIO.skills.map((s) => s.label).join(', '), 'Tools:  ' + PORTFOLIO.software.map((s) => s.label).join(', '), '');
    } else if (c === 'projects') {
      append(promptLine, ...PORTFOLIO_PROJECTS.map((p) => `  • ${p.title} [${p.category}] — ${p.slug}`), '');
    } else if (c === 'dir' || c === 'ls') {
      append(promptLine, ' Directory of C:\\Desktop', '  About Me.lnk', '  My Resume.pdf', '  My Projects.url', '  Contact Me.lnk', '  My Computer.lnk', '  Recycle Bin', '');
    } else if (c === 'echo') {
      append(promptLine, rest.join(' '), '');
    } else if (c === 'neofetch') {
      append(
        promptLine,
        '   ██████  ██████    ' + PORTFOLIO.osLabel,
        '   ██████  ██████    ------------------------',
        '                     User: ' + PORTFOLIO.fullName,
        '   ██████  ██████    Theme: Windows XP Luna',
        '   ██████  ██████    Wallpapers: ' + XP_WALLPAPERS.length + ' authentic XP files',
        '                     Apps: 19 working programs',
        '',
      );
    } else if (c === 'color') {
      const map: Record<string, string> = { green: '#4ade80', amber: '#fbbf24', cyan: '#38bdf8', white: '#e5e7eb' };
      if (map[arg]) { setFgColor(map[arg]); append(promptLine, `Color changed to ${arg}.`, ''); }
      else append(promptLine, 'Usage: color <green|amber|cyan|white>', '');
    } else if (c === 'theme') {
      const map: Record<string, ThemeId> = { blue: 'luna-blue', 'luna-blue': 'luna-blue', olive: 'olive-green', 'olive-green': 'olive-green', silver: 'silver' };
      if (map[arg]) { onSetTheme(map[arg]); append(promptLine, `Theme switched to ${map[arg]}.`, ''); }
      else append(promptLine, 'Usage: theme <blue|olive|silver>', '');
    } else if (c === 'wallpaper') {
      const hit = XP_WALLPAPERS.find((w) => w.id === arg || w.name.toLowerCase() === arg);
      if (hit) { onSetWallpaper(hit.id); append(promptLine, `Wallpaper set to "${hit.name}".`, ''); }
      else append(promptLine, `Wallpapers: ${XP_WALLPAPERS.map((w) => w.id).join(', ')}`, '');
    } else if (c === 'open') {
      const id = resolveAppAlias(arg);
      if (id) { onOpenApp(id); append(promptLine, `Launching ${id}...`, ''); }
      else append(promptLine, `Unknown app '${arg}'. Try: about, resume, projects, contact, paint, minesweeper, calc, notepad, ipod, display`, '');
    } else if (c === 'bsod') {
      onPower('bsod');
    } else if (c === 'logoff') {
      onPower('logging-off');
    } else if (c === 'restart') {
      onPower('restarting');
    } else if (c === 'shutdown') {
      onPower('shutting-down');
    } else if (c === 'exit') {
      onClose();
    } else {
      append(promptLine, `'${trimmed}' is not recognized as an internal or external command.`, '');
    }
  };

  return (
    <div
      style={{ flex: 1, background: '#000', color: fgColor, fontFamily: 'var(--xp-mono)', fontSize: 12, padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
      onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement)?.focus()}
    >
      <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>
        {lines.map((l, i) => <div key={i}>{l || ' '}</div>)}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
          setInput('');
        }}
        style={{ display: 'flex', alignItems: 'center', marginTop: 2 }}
      >
        <span style={{ whiteSpace: 'nowrap', marginRight: 6 }}>{`C:\\Users\\${PORTFOLIO.fullName.split(' ')[0]}>`}</span>
        <input
          autoFocus
          className="xp-cmd-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && history.length) {
              const next = Math.min(history.length - 1, histPtr + 1);
              setHistPtr(next);
              setInput(history[next]);
            } else if (e.key === 'ArrowDown') {
              const next = histPtr - 1;
              setHistPtr(next);
              setInput(next >= 0 ? history[next] : '');
            }
          }}
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: fgColor, caretColor: fgColor, fontFamily: 'var(--xp-mono)', fontSize: 12 }}
        />
      </form>
      <div ref={endRef} />
    </div>
  );
};
