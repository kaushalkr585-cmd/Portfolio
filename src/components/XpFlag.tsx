import React from 'react';

export const XpFlag: React.FC<{ size?: number; className?: string; shadow?: boolean }> = ({
  size = 40,
  className,
  shadow = true,
}) => (
  <img
    src={size <= 48 ? '/xp/xp-logo-favicon.png' : '/xp/xp-logo.png'}
    width={size}
    height={size}
    alt="Windows XP logo"
    draggable={false}
    className={className}
    style={{
      width: size,
      height: size,
      objectFit: 'contain',
      flexShrink: 0,
      display: 'block',
      filter: shadow ? 'drop-shadow(1px 2px 3px rgba(0, 0, 0, 0.4))' : undefined,
      pointerEvents: 'none',
    }}
  />
);

export const UserAvatarSvg: React.FC<{ size?: number; variant?: 'primary' | 'guest' }> = ({
  size = 56,
  variant = 'primary',
}) => {
  if (variant === 'guest') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" fill="#d9e7fa" />
        <circle cx="32" cy="26" r="14" fill="#90b4e8" />
        <path d="M12 58 C12 43, 52 43, 52 58 Z" fill="#638ed1" />
        <circle cx="27" cy="24" r="2.2" fill="#fff" />
        <circle cx="37" cy="24" r="2.2" fill="#fff" />
        <path d="M26 31 Q32 36 38 31" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return <span aria-hidden="true" className="xp-portrait" style={{ width: size, height: size }} />;
};
