import React from 'react';

interface BellCatAvatarProps {
  size?: number;
  typing?: boolean;
}

/**
 * Crisp 24x24 pixel-art animated cat profile for "Bell".
 * - Idle: blinks eyes, twitches ear, gently sways tail, subtle breathing.
 * - Typing: leans over a retro mini keyboard with alternating paws, key sparks, and "..." bubble.
 */
export const BellCatAvatar: React.FC<BellCatAvatarProps> = ({ size = 92, typing = false }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      role="img"
      aria-label={typing ? 'Bell is typing' : 'Bell the pixel cat'}
      className={typing ? 'bell-cat bell-cat--typing' : 'bell-cat bell-cat--idle'}
      style={{ display: 'block', imageRendering: 'pixelated' }}
    >
      {/* Sky-blue WLM backdrop */}
      <rect x="0" y="0" width="24" height="24" fill="#d8effa" />
      <rect x="0" y="0" width="24" height="6" fill="#c2e4f6" />
      <rect x="0" y="18" width="24" height="6" fill="#b4daf0" />
      <rect x="0" y="17" width="24" height="1" fill="#9ccbe6" />

      {/* Gentle pixel sparkles / window accents */}
      <rect x="2" y="3" width="1" height="1" fill="#ffffff" className="bell-sparkle" />
      <rect x="21" y="4" width="1" height="1" fill="#ffffff" className="bell-sparkle-2" />
      {typing ? (
        /* Animated "..." typing thought bubble */
        <g>
          <rect x="15" y="2" width="7" height="4" fill="#1e3a5f" />
          <rect x="16" y="1" width="5" height="6" fill="#1e3a5f" />
          <rect x="16" y="2" width="5" height="4" fill="#ffffff" />
          <rect x="16" y="6" width="1" height="1" fill="#ffffff" />
          <rect x="15" y="7" width="1" height="1" fill="#1e3a5f" />
          <rect x="16" y="7" width="1" height="1" fill="#ffffff" />
          <rect x="16" y="3" width="1" height="1" fill="#2563eb" className="bell-dot bell-dot-1" />
          <rect x="18" y="3" width="1" height="1" fill="#2563eb" className="bell-dot bell-dot-2" />
          <rect x="20" y="3" width="1" height="1" fill="#2563eb" className="bell-dot bell-dot-3" />
        </g>
      ) : (
        /* Idle floating little heart pixel */
        <g className="bell-heart">
          <rect x="18" y="4" width="1" height="1" fill="#f472b6" />
          <rect x="20" y="4" width="1" height="1" fill="#f472b6" />
          <rect x="17" y="5" width="5" height="1" fill="#f472b6" />
          <rect x="18" y="6" width="3" height="1" fill="#f472b6" />
          <rect x="19" y="7" width="1" height="1" fill="#f472b6" />
        </g>
      )}

      {/* Tail (idle sways right behind body) */}
      {!typing && (
        <g className="bell-tail">
          <rect x="17" y="15" width="2" height="1" fill="#2b2628" />
          <rect x="18" y="14" width="2" height="1" fill="#2b2628" />
          <rect x="19" y="12" width="2" height="2" fill="#2b2628" />
          <rect x="18" y="15" width="1" height="1" fill="#fefefe" />
          <rect x="19" y="14" width="1" height="1" fill="#e6914b" />
          <rect x="20" y="12" width="1" height="2" fill="#fefefe" />
        </g>
      )}

      {/* Body & Collar (breathes slightly) */}
      <g className="bell-body">
        {/* Outline */}
        <rect x="7" y="14" width="9" height="6" fill="#2b2628" />
        <rect x="6" y="15" width="11" height="4" fill="#2b2628" />
        {/* Fur fill */}
        <rect x="7" y="15" width="9" height="4" fill="#fffdf9" />
        <rect x="8" y="14" width="7" height="5" fill="#fffdf9" />
        {/* Soft belly shade */}
        <rect x="9" y="16" width="5" height="3" fill="#f2ece4" />

        {/* Red collar + shiny golden BELL */}
        <rect x="7" y="14" width="9" height="1" fill="#dc2626" />
        <rect x="10" y="14" width="3" height="2" fill="#2b2628" />
        <rect x="11" y="14" width="1" height="1" fill="#fde047" />
        <rect x="11" y="15" width="1" height="1" fill="#eab308" />

        {/* Head (bobs while typing) */}
        <g className={typing ? 'bell-head bell-head--typing' : 'bell-head'}>
          {/* Left & Right Ear outlines */}
          <rect x="5" y="4" width="2" height="1" fill="#2b2628" />
          <rect x="5" y="5" width="3" height="3" fill="#2b2628" />
          <rect x="15" y="4" width="2" height="1" fill="#2b2628" />
          <rect x="14" y="5" width="3" height="3" fill="#2b2628" />

          {/* Ear fills (warm calico orange spot on left ear) */}
          <rect x="6" y="5" width="1" height="2" fill="#e6914b" />
          <rect x="7" y="6" width="1" height="2" fill="#f7a8b8" />
          <rect x="15" y="5" width="1" height="2" fill="#f9fafb" />
          <rect x="14" y="6" width="1" height="2" fill="#f7a8b8" />

          {/* Head outline */}
          <rect x="6" y="6" width="10" height="1" fill="#2b2628" />
          <rect x="5" y="7" width="12" height="6" fill="#2b2628" />
          <rect x="6" y="13" width="10" height="1" fill="#2b2628" />
          {/* Head white fur */}
          <rect x="6" y="7" width="10" height="6" fill="#fffdf9" />
          {/* Cute calico patch on forehead */}
          <rect x="6" y="7" width="3" height="2" fill="#e6914b" />
          <rect x="6" y="9" width="2" height="1" fill="#d97736" />
          <rect x="14" y="7" width="2" height="1" fill="#64748b" />

          {/* Eyes (blink when idle, lively when typing) */}
          {typing ? (
            <g>
              <rect x="7" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
              <rect x="13" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="13" y="10" width="1" height="1" fill="#ffffff" />
            </g>
          ) : (
            <g className="bell-eyes">
              <rect x="7" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
              <rect x="13" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="13" y="10" width="1" height="1" fill="#ffffff" />
            </g>
          )}
          {/* Closed blink line shown during blink keyframes */}
          {!typing && (
            <g className="bell-eyes-closed">
              <rect x="7" y="11" width="2" height="1" fill="#1e293b" />
              <rect x="13" y="11" width="2" height="1" fill="#1e293b" />
            </g>
          )}

          {/* Rosy cheeks + tiny pink nose + cute mouth */}
          <rect x="6" y="11" width="1" height="1" fill="#fda4af" />
          <rect x="15" y="11" width="1" height="1" fill="#fda4af" />
          <rect x="10" y="11" width="2" height="1" fill="#f472b6" />
          <rect x="10" y="12" width="1" height="1" fill="#52525b" />
          <rect x="11" y="12" width="1" height="1" fill="#fffdf9" />
          {!typing && <rect x="9" y="12" width="1" height="1" fill="#52525b" />}
          {typing && <rect x="12" y="12" width="1" height="1" fill="#52525b" />}

          {/* Side whiskers */}
          <rect x="4" y="10" width="1" height="1" fill="#94a3b8" />
          <rect x="4" y="12" width="1" height="1" fill="#94a3b8" />
          <rect x="17" y="10" width="1" height="1" fill="#94a3b8" />
          <rect x="17" y="12" width="1" height="1" fill="#94a3b8" />
        </g>

        {/* Paws (idle resting vs rapidly typing!) */}
        {typing ? (
          <>
            {/* Retro mini XP keyboard */}
            <rect x="3" y="19" width="17" height="4" fill="#334155" />
            <rect x="4" y="19" width="15" height="3" fill="#e5e7eb" />
            <rect x="5" y="20" width="2" height="1" fill="#94a3b8" />
            <rect x="8" y="20" width="2" height="1" fill="#94a3b8" />
            <rect x="11" y="20" width="2" height="1" fill="#94a3b8" />
            <rect x="14" y="20" width="2" height="1" fill="#94a3b8" />
            <rect x="17" y="20" width="1" height="1" fill="#64748b" />
            <rect x="7" y="21" width="9" height="1" fill="#cbd5e1" />

            {/* Left typing paw */}
            <g className="bell-paw-left">
              <rect x="7" y="16" width="3" height="3" fill="#2b2628" />
              <rect x="8" y="17" width="1" height="2" fill="#fffdf9" />
              <rect x="7" y="18" width="1" height="1" fill="#f7a8b8" />
            </g>
            {/* Right typing paw */}
            <g className="bell-paw-right">
              <rect x="13" y="16" width="3" height="3" fill="#2b2628" />
              <rect x="14" y="17" width="1" height="2" fill="#fffdf9" />
              <rect x="15" y="18" width="1" height="1" fill="#f7a8b8" />
            </g>
            {/* Key-press sparks */}
            <rect x="6" y="18" width="1" height="1" fill="#38bdf8" className="bell-keyspark-l" />
            <rect x="16" y="18" width="1" height="1" fill="#facc15" className="bell-keyspark-r" />
          </>
        ) : (
          <>
            {/* Idle seated paws */}
            <rect x="7" y="18" width="3" height="2" fill="#2b2628" />
            <rect x="8" y="18" width="1" height="1" fill="#fffdf9" />
            <rect x="12" y="18" width="3" height="2" fill="#2b2628" />
            <rect x="13" y="18" width="1" height="1" fill="#fffdf9" />
          </>
        )}
      </g>
    </svg>
  );
};
