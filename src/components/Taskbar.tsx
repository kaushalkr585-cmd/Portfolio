import React, { useEffect, useState } from 'react';
import { APP_REGISTRY } from '../data/apps';
import type { AppId, SystemSettings, WindowInstance } from '../types/os';
import { XpFlag } from './XpFlag';

interface TaskbarProps {
  windows: WindowInstance[];
  activeWindowId: string | null;
  pinnedAppIds: AppId[];
  startMenuOpen: boolean;
  volumeOpen: boolean;
  settings: SystemSettings;
  onBarContext: (e: React.MouseEvent) => void;
  onToggleStart: () => void;
  onTaskClick: (win: WindowInstance) => void;
  onTaskContext: (e: React.MouseEvent, win: WindowInstance) => void;
  onPinnedContext: (e: React.MouseEvent, appId: AppId) => void;
  onOpenApp: (appId: AppId, props?: Record<string, unknown>) => void;
  onToggleVolume: () => void;
  onVolumeChange: (val: number, muted: boolean) => void;
  onShowWelcome: () => void;
  onTestDing: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  pinnedAppIds,
  startMenuOpen,
  volumeOpen,
  settings,
  onBarContext,
  onToggleStart,
  onTaskClick,
  onTaskContext,
  onPinnedContext,
  onOpenApp,
  onToggleVolume,
  onVolumeChange,
  onShowWelcome,
  onTestDing,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [trayExpanded, setTrayExpanded] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const taskbarWindows = windows.filter((w) => APP_REGISTRY[w.appId]?.showInTaskbar !== false);

  return (
    <>
      {volumeOpen && (
        <div className="xp-volume-popup" role="dialog" aria-label="Volume Control" onClick={(e) => e.stopPropagation()}>
          <div style={{ fontSize: 11, fontWeight: 700 }}>Volume</div>
          <div className="xp-vol-slider-wrap">
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volume}
              aria-label="Master Volume"
              onChange={(e) => onVolumeChange(Number(e.target.value), settings.muted)}
              onMouseUp={onTestDing}
            />
          </div>
          <div style={{ fontSize: 10, color: '#444' }}>{settings.muted ? 'Muted' : `${settings.volume}%`}</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => onVolumeChange(settings.volume, e.target.checked)}
            />
            Mute
          </label>
        </div>
      )}

      <div className="xp-taskbar" role="navigation" aria-label="Taskbar" onContextMenu={onBarContext}>
        <button
          id="start-button" aria-label="Start"
          type="button"
          className={`xp-start-btn ${startMenuOpen ? 'open' : ''}`}
          aria-expanded={startMenuOpen}
          aria-haspopup="menu"
          onClick={onToggleStart}
        >
          <XpFlag size={23} shadow={false} />
          <span>start</span>
        </button>

        {pinnedAppIds.length > 0 && (
          <div className="xp-quick-launch" role="group" aria-label="Quick Launch">
            {pinnedAppIds.map((appId) => {
              const def = APP_REGISTRY[appId];
              if (!def) return null;
              return (
                <button
                  key={appId}
                  type="button"
                  className="xp-ql-btn"
                  title={`${def.title}`}
                  onClick={() => onOpenApp(appId)}
                  onContextMenu={(e) => onPinnedContext(e, appId)}
                >
                  <img src={def.icon} alt={def.title} />
                </button>
              );
            })}
          </div>
        )}

        <div className="xp-task-tabs">
          {taskbarWindows.map((win) => {
            const active = win.id === activeWindowId && !win.minimized;
            return (
              <button
                key={win.id}
                type="button"
                className={`xp-task-tab ${active ? 'active' : ''}`}
                title={win.title}
                onClick={() => onTaskClick(win)}
                onContextMenu={(e) => onTaskContext(e, win)}
              >
                <img src={win.icon} alt="" />
                <span>{win.title}</span>
              </button>
            );
          })}
        </div>

        <div className={`xp-tray ${trayExpanded ? 'expanded' : ''}`}>
          <button
            type="button"
            className="xp-tray-btn"
            aria-label={trayExpanded ? 'Hide icons' : 'Show hidden icons'}
            aria-expanded={trayExpanded}
            onClick={() => setTrayExpanded((v) => !v)}
          >
            <span style={{ fontSize: 10 }}>{trayExpanded ? '›' : '‹'}</span>
          </button>

          {trayExpanded && (
            <>
              <button type="button" className="xp-tray-btn" title="Task Manager" onClick={() => onOpenApp('task-manager')}>
                <img src="/xp/icons/chart.png" alt="Task Manager" />
              </button>
              <button type="button" className="xp-tray-btn" title="iPod Classic" onClick={() => onOpenApp('ipod')}>
                <img src="/xp/icons/ipod-xp.png" alt="iPod Classic" />
              </button>
            </>
          )}

          <button type="button" className="xp-tray-btn" title="Bell — Live Messenger (Alt+B)" onClick={() => onOpenApp('messenger-chat', { buddyId: 'bot' })}>
            <img src="/xp/icons/wlm-xp.png" alt="Bell — Live Messenger" />
          </button>

          <button type="button" className="xp-tray-btn xp-tray-secondary" title="Show welcome message" onClick={onShowWelcome}>
            <img src="/xp/icons/info.png" alt="Show welcome message" />
          </button>
          <button
            type="button"
            className="xp-tray-btn" data-volume
            title={settings.muted ? 'Volume (Muted)' : `Volume (${settings.volume}%)`}
            aria-expanded={volumeOpen}
            onClick={onToggleVolume}
          >
            <img
              src="/xp/icons/volume.png"
              alt="Volume"
              style={{ opacity: settings.muted ? 0.45 : 1, filter: settings.muted ? 'grayscale(1)' : 'none' }}
            />
          </button>
          <button type="button" className="xp-tray-btn xp-tray-secondary" title="Quick Start — About Me and My Projects" onClick={() => { onOpenApp('projects'); onOpenApp('about'); }}>
            <img src="/xp/icons/computer.png" alt="Quick Start" />
          </button>
          <div className="xp-clock" title={dateStr}>{timeStr}</div>
        </div>
      </div>
    </>
  );
};
