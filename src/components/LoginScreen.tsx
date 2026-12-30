import { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { WindowsLogo } from './BootScreen';
import { UserAvatarSvg } from './XpFlag';

interface LoginScreenProps {
  mode: 'login' | 'logging-on' | 'logging-off' | 'shutting-down' | 'restarting';
  onLogin: (user: 'primary' | 'guest') => void;
  onRestart: () => void;

}

export function LoginScreen({ mode, onLogin, onRestart }: LoginScreenProps) {
  const [guest, setGuest] = useState(false);
  const login = mode === 'login';
  return (
    <div className="xp-welcome-screen">
      <div className="xp-welcome-top" />
      <div className="xp-welcome-main">
        {login ? (
          <>
            <div className="xp-welcome-left">
              <WindowsLogo />
              <span>To begin, click on {guest ? "Guest" : PORTFOLIO.fullName} to log in</span>
            </div>
            <div className="xp-welcome-divider" />
            <div className="xp-welcome-right">
              <button className="xp-user-tile" onClick={() => onLogin(guest ? 'guest' : 'primary')}>
                <span className="xp-account-picture">
                  <UserAvatarSvg size={80} variant={guest ? 'guest' : 'primary'} />
                </span>
                <span>{guest ? 'Guest' : PORTFOLIO.fullName}
                  <small>{guest ? 'Portfolio visitor' : PORTFOLIO.role}</small>
                </span>
              </button>
            </div>
          </>
        ) : mode === 'logging-on' ? (
          <div className="xp-welcome-message">welcome</div>
        ) : (
          <div className="xp-welcome-left">
            <WindowsLogo />
            <span>{mode === 'logging-off' ? 'Saving your settings...' : mode === 'restarting' ? 'Windows is restarting...' : 'Windows is shutting down...'}</span>
          </div>
        )}
      </div>
      <div className="xp-welcome-bottom">
        {login && <>
          <button className="xp-welcome-power-btn" onClick={onRestart}>
            <img src="/xp/icons/xp-restart.png" alt="" />Restart {PORTFOLIO.osLabel}
          </button>
          <button className="xp-switch-user" onClick={() => setGuest(!guest)}>Switch User</button>
          <div className="xp-welcome-tagline">
            <div>{PORTFOLIO.taglineLine1}</div>
            <div>{PORTFOLIO.taglineLine2}</div>
          </div>
        </>}
      </div>
    </div>
  );
}
