import React, { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { XpFlag } from './XpFlag';
import { WindowsLogo } from './BootScreen';

interface LogOffDialogProps {
  onSwitchUser: () => void;
  onLogOff: () => void;
  onCancel: () => void;
}

export const LogOffDialog: React.FC<LogOffDialogProps> = ({ onSwitchUser, onLogOff, onCancel }) => (
  <div className="xp-power-backdrop" onClick={onCancel}>
    <div className="xp-power-modal" role="dialog" aria-modal="true" aria-label="Log Off Windows" onClick={(e) => e.stopPropagation()}>
      <div className="xp-power-head">
        <span className="xp-power-head-title">Log Off Windows</span>
        <XpFlag size={26} />
      </div>
      <div className="xp-power-body">
        <button type="button" className="xp-power-action" onClick={onSwitchUser}>
          <div className="xp-power-icon-box switchuser">
            <img src="/xp/icons/switch-user.png" alt="" />
          </div>
          <span>Switch User</span>
        </button>
        <button type="button" className="xp-power-action" onClick={onLogOff}>
          <div className="xp-power-icon-box logoff">
            <img src="/xp/icons/logoff.png" alt="" />
          </div>
          <span>Log Off</span>
        </button>
      </div>
      <div className="xp-power-foot">
        <button type="button" className="xp-btn" autoFocus onClick={onCancel}>Cancel</button>
      </div>
    </div>
  </div>
);

interface ShutDownDialogProps {
  onStandBy: () => void;
  onTurnOff: () => void;
  onRestart: () => void;
  onCancel: () => void;
}

export const ShutDownDialog: React.FC<ShutDownDialogProps> = ({
  onStandBy,
  onTurnOff,
  onRestart,
  onCancel,
}) => (
  <div className="xp-power-backdrop" onClick={onCancel}>
    <div className="xp-power-modal" role="dialog" aria-modal="true" aria-label="Turn off computer" onClick={(e) => e.stopPropagation()}>
      <div className="xp-power-head">
        <span className="xp-power-head-title">Turn off computer</span>
        <XpFlag size={26} />
      </div>
      <div className="xp-power-body">
        <button type="button" className="xp-power-action" onClick={onStandBy}>
          <img src="/xp/icons/xp-standby.png" alt="" className="xp-power-png" />
          <span>Stand By</span>
        </button>
        <button type="button" className="xp-power-action" onClick={onTurnOff}>
          <img src="/xp/icons/xp-turnoff.png" alt="" className="xp-power-png" />
          <span>Turn Off</span>
        </button>
        <button type="button" className="xp-power-action" onClick={onRestart}>
          <img src="/xp/icons/xp-restart.png" alt="" className="xp-power-png" />
          <span>Restart</span>
        </button>
      </div>
      <div className="xp-power-foot">
        <button type="button" className="xp-btn" autoFocus onClick={onCancel}>Cancel</button>
      </div>
    </div>
  </div>
);

export const StandByScreen: React.FC<{ onWake: () => void }> = ({ onWake }) => {
  useEffect(() => {
    const wake = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      event.stopPropagation();
      onWake();
    };
    window.addEventListener('keydown', wake, true);
    return () => window.removeEventListener('keydown', wake, true);
  }, [onWake]);

  return (
    <button type="button" autoFocus className="xp-standby-screen" onClick={onWake}
      aria-label={PORTFOLIO.osLabel + ' is in Stand By. Resume desktop'}>
      <span className="xp-standby-mark">
        <WindowsLogo />
        <span className="xp-standby-label">
          <img src="/xp/icons/xp-standby.png" width="32" height="32" alt="" draggable={false} />
          Stand By
        </span>
      </span>
      <span className="xp-power-prompt" aria-hidden="true">
        <span>Press any key or click to resume</span>
        <span>Tap anywhere to resume</span>
      </span>
    </button>
  );
};

export const PoweredOffScreen: React.FC<{ onPowerOn: () => void }> = ({ onPowerOn }) => (
  <button type="button" autoFocus className="xp-off-screen" onClick={onPowerOn}
    aria-label={'Power on ' + PORTFOLIO.osLabel} aria-describedby="xp-safe-message">
    <WindowsLogo boot />
    <span id="xp-safe-message">It is now safe to turn off your computer.</span>
    <span className="xp-power-prompt" aria-hidden="true">
      <span>Press <kbd>ENTER</kbd> or click anywhere to power on</span>
      <span>Tap anywhere to power on</span>
    </span>
  </button>
);

export const BsodScreen: React.FC<{ onReboot: () => void }> = ({ onReboot }) => {
  const [dump, setDump] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDump((d) => (d >= 100 ? 100 : d + 5));
    }, 110);
    const onKey = () => onReboot();
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', onKey);
    }, 600);
    return () => {
      clearInterval(interval);
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onReboot]);

  return (
    <div className="xp-bsod" onClick={onReboot} role="alert">
      <p>A problem has been detected and {PORTFOLIO.osLabel} has been shut down to prevent damage to your nostalgia.</p>
      <p>PORTFOLIO_AWESOMENESS_OVERFLOW</p>
      <p>If this is the first time you&apos;ve seen this Stop error screen, restart your computer. If this screen appears again, you probably opened Command Prompt and typed &quot;bsod&quot;.</p>
      <p>Check to make sure your coffee mug is full and your Luna theme is set to maximum crispness. If problems continue, try pressing any key or clicking anywhere on this screen.</p>
      <p>Technical information:</p>
      <p>*** STOP: 0x000000D1 (0x20011025, 0x00000002, 0x00000000, 0xXP5P3FUN)</p>
      <p>*** BLISS.BMP - Address XP200110 base at 80000600, DateStamp 3b7d8507</p>
      <p style={{ marginTop: 28 }}>Beginning dump of physical memory</p>
      <p>Physical memory dump: {dump}% complete{dump === 100 ? ' — Click or press any key to restart.' : '...'}</p>
    </div>
  );
};
