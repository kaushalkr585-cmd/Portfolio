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
  const signingIn = mode === 'logging-on';
  const account = guest ? 'Guest' : PORTFOLIO.fullName;
  return (
    <div className="xp-welcome-screen" data-mode={mode}>
      <div className="xp-welcome-top" />
      <div className="xp-welcome-main">
        {login || signingIn ? (
          <>
            <div className="xp-welcome-left">
              <WindowsLogo />
              <span>To begin, click on {account} to log in</span>
            </div>
            <div className="xp-welcome-divider" />
            <div className="xp-welcome-right">
              <button className="xp-user-tile" disabled={signingIn} aria-label={'Log in as ' + account}
                onClick={() => onLogin(guest ? 'guest' : 'primary')}>
                <span className="xp-account-picture">
                  <UserAvatarSvg size={64} variant={guest ? 'guest' : 'primary'} />
                </span>
                <span>{account}
                  <small>{guest ? 'Portfolio visitor' : PORTFOLIO.role}</small>
                </span>
              </button>
            </div>
          </>
        ) : (
          <div className="xp-welcome-left">
            <WindowsLogo />
            <span>{mode === 'logging-off' ? 'Saving your settings...' : mode === 'restarting' ? 'Windows is restarting...' : 'Windows is shutting down...'}</span>
          </div>
        )}
      </div>
      {signingIn && <div role="status" className="xp-welcome-message">welcome</div>}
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
