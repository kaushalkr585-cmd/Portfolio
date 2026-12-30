import React from 'react';

interface SearchFoxCompanionProps {
  active?: boolean;
  size?: number;
}

/**
 * Crisp 28x28 transparent pixel-art animated Detective Fox for Windows XP Search Results.
 * - Idle: blinks eyes, wags fluffy tail, holds magnifying glass steady.
 * - Active (searching): sweeps magnifying glass, hops eagerly, lens sparkles flash.
 */
export const SearchFoxCompanion: React.FC<SearchFoxCompanionProps> = ({ active = false, size = 96 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    shapeRendering="crispEdges"
    role="img"
    aria-label={active ? 'Detective Fox searching' : 'Detective Fox search companion'}
    className={active ? 'xp-fox xp-fox--active' : 'xp-fox xp-fox--idle'}
    style={{
      display: 'block',
      margin: '0 auto',
      filter: 'drop-shadow(0 3px 3px rgba(0, 0, 0, 0.32))',
      imageRendering: 'pixelated',
      pointerEvents: 'none',
    }}
  >
    {/* Fluffy tail (wagging behind on the right) */}
    <g className="fox-tail">
      <rect x="17" y="18" width="4" height="3" fill="#2b1e16" />
      <rect x="19" y="16" width="4" height="4" fill="#2b1e16" />
      <rect x="20" y="14" width="3" height="3" fill="#2b1e16" />
      <rect x="18" y="18" width="3" height="2" fill="#ea6a28" />
      <rect x="20" y="16" width="2" height="3" fill="#f97316" />
      {/* White tail tip */}
      <rect x="21" y="14" width="1" height="2" fill="#fffaf2" />
      <rect x="20" y="15" width="2" height="1" fill="#fffaf2" />
    </g>

    {/* Ground shadow */}
    <rect x="7" y="25" width="12" height="1" fill="rgba(10,36,106,0.28)" />

    {/* Body + Scarf */}
    <g className="fox-body">
      {/* Feet outline */}
      <rect x="8" y="23" width="4" height="2" fill="#2b1e16" />
      <rect x="14" y="23" width="4" height="2" fill="#2b1e16" />
      <rect x="9" y="23" width="2" height="1" fill="#4a3126" />
      <rect x="15" y="23" width="2" height="1" fill="#4a3126" />

      {/* Torso */}
      <rect x="8" y="16" width="10" height="7" fill="#2b1e16" />
      <rect x="7" y="17" width="12" height="5" fill="#2b1e16" />
      <rect x="8" y="17" width="10" height="5" fill="#ea6a28" />
      <rect x="9" y="16" width="8" height="6" fill="#f97316" />
      {/* White belly fur */}
      <rect x="10" y="18" width="6" height="4" fill="#fffaf2" />
      <rect x="11" y="17" width="4" height="1" fill="#fffaf2" />

      {/* Cozy teal detective scarf */}
      <rect x="8" y="15" width="10" height="2" fill="#2b1e16" />
      <rect x="9" y="15" width="8" height="2" fill="#1d6f8a" />
      <rect x="9" y="15" width="8" height="1" fill="#38a3c4" />
      {/* Scarf tail */}
      <rect x="14" y="17" width="2" height="3" fill="#2b1e16" />
      <rect x="14" y="17" width="1" height="2" fill="#2b8dad" />

      {/* Head & Ears */}
      <g className="fox-head">
        {/* Ears */}
        <rect x="6" y="4" width="3" height="4" fill="#2b1e16" />
        <rect x="7" y="5" width="2" height="3" fill="#ea6a28" />
        <rect x="8" y="6" width="1" height="2" fill="#fde6d2" />
        <rect x="17" y="4" width="3" height="4" fill="#2b1e16" />
        <rect x="17" y="5" width="2" height="3" fill="#ea6a28" />
        <rect x="17" y="6" width="1" height="2" fill="#fde6d2" />

        {/* Little dark ear tips */}
        <rect x="6" y="4" width="2" height="1" fill="#3f271a" />
        <rect x="18" y="4" width="2" height="1" fill="#3f271a" />

        {/* Head shape */}
        <rect x="7" y="7" width="12" height="8" fill="#2b1e16" />
        <rect x="6" y="8" width="14" height="6" fill="#2b1e16" />
        <rect x="5" y="10" width="16" height="3" fill="#2b1e16" />

        {/* Orange upper face */}
        <rect x="7" y="8" width="12" height="4" fill="#f97316" />
        <rect x="8" y="7" width="10" height="1" fill="#fb923c" />
        <rect x="6" y="10" width="14" height="2" fill="#ea6a28" />

        {/* White fluffy fox cheeks + snout */}
        <rect x="6" y="12" width="14" height="2" fill="#fffaf2" />
        <rect x="8" y="13" width="10" height="2" fill="#fffaf2" />
        <rect x="10" y="11" width="6" height="2" fill="#fffaf2" />
        <rect x="11" y="10" width="4" height="1" fill="#fffaf2" />

        {/* Tiny black nose + smile */}
        <rect x="12" y="12" width="2" height="1" fill="#2b1e16" />
        <rect x="11" y="13" width="1" height="1" fill="#7c4a33" />
        <rect x="14" y="13" width="1" height="1" fill="#7c4a33" />

        {/* Eyes (scan side-to-side when searching, blink when idle) */}
        {active ? (
          <g className="fox-eyes-scan">
            <rect x="9" y="10" width="2" height="2" fill="#1e293b" />
            <rect x="9" y="10" width="1" height="1" fill="#fff" />
            <rect x="15" y="10" width="2" height="2" fill="#1e293b" />
            <rect x="15" y="10" width="1" height="1" fill="#fff" />
          </g>
        ) : (
          <>
            <g className="fox-eyes-open">
              <rect x="9" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="9" y="10" width="1" height="1" fill="#fff" />
              <rect x="15" y="10" width="2" height="2" fill="#1e293b" />
              <rect x="15" y="10" width="1" height="1" fill="#fff" />
            </g>
            <g className="fox-eyes-closed">
              <rect x="9" y="11" width="2" height="1" fill="#1e293b" />
              <rect x="15" y="11" width="2" height="1" fill="#1e293b" />
            </g>
          </>
        )}

        {/* Cute Detective Cap (deerstalker style) */}
        <rect x="8" y="4" width="10" height="3" fill="#2b1e16" />
        <rect x="9" y="3" width="8" height="1" fill="#2b1e16" />
        <rect x="9" y="4" width="8" height="2" fill="#8b5a2b" />
        <rect x="10" y="4" width="6" height="1" fill="#a8703b" />
        <rect x="7" y="6" width="12" height="2" fill="#2b1e16" />
        <rect x="8" y="6" width="10" height="1" fill="#6d4320" />
        {/* Hat band */}
        <rect x="9" y="6" width="8" height="1" fill="#1d6f8a" />
      </g>

      {/* Magnifying Glass Arm (sweeps eagerly while searching!) */}
      <g className={active ? 'fox-glass fox-glass--active' : 'fox-glass'}>
        {/* Handle */}
        <rect x="5" y="18" width="2" height="2" fill="#2b1e16" />
        <rect x="4" y="19" width="2" height="2" fill="#2b1e16" />
        <rect x="5" y="19" width="1" height="1" fill="#7c4a21" />
        {/* Lens rim */}
        <rect x="2" y="12" width="5" height="1" fill="#1e293b" />
        <rect x="2" y="17" width="5" height="1" fill="#1e293b" />
        <rect x="1" y="13" width="1" height="4" fill="#1e293b" />
        <rect x="7" y="13" width="1" height="4" fill="#1e293b" />
        {/* Glass fill + gleaming shine */}
        <rect x="2" y="13" width="5" height="4" fill="#bae6fd" />
        <rect x="3" y="13" width="2" height="2" fill="#e0f2fe" />
        <rect x="3" y="14" width="1" height="1" fill="#ffffff" />
        {/* Twinkle sparkle when active */}
        {active && (
          <g className="fox-sparkle">
            <rect x="2" y="10" width="1" height="1" fill="#fef08a" />
            <rect x="1" y="11" width="3" height="1" fill="#ffffff" />
            <rect x="2" y="12" width="1" height="1" fill="#fef08a" />
          </g>
        )}
      </g>
    </g>
  </svg>
);
