import type { BellMood } from '../lib/bellPet';
import './BellCatAvatar.css';

type Pose = BellMood | 'typing';
type AvatarProps = { size?: number; typing?: boolean; mood?: BellMood };

function Face({ pose }: { pose: Pose }) {
  const smiling = pose === 'happy' || pose === 'loved' || pose === 'eating';
  const wide = pose === 'surprised' || pose === 'hungry';
  return <g className="bell-face">
    {/* The ears move independently of the cheek outline. */}
    <g className="bell-ear">
      <path d="M5 13V5h1V4h3v1h1v1h2v1h1v2h1v4Z"/>
      <path fill="#f59b44" d="M6 12V5h3v1h1v1h2v2h1v3Z"/>
      <path fill="#ffb1a0" d="M7 11V7h1v1h2v3Z"/>
    </g>
    <g className="bell-ear-right">
      <path d="M17 11V8h2V7h1V6h2V5h1V4h3v1h1v8H17Z"/>
      <path fill="#596075" d="M19 11V8h2V7h1V6h1V5h3v7Z"/>
      <path fill="#ffb1a0" d="M22 11V8h2V7h1v4Z"/>
    </g>
    <path d="M4 14h1v-3h2v-1h2V9h2V8h10v1h2v1h2v1h2v3h1v5h-1v2h-2v1h-3v1H10v-1H7v-1H5v-2H4Z"/>
    <path fill="#e6d7cd" d="M5 14h1v-3h3v-1h2V9h10v1h2v1h3v3h1v5h-1v1h-2v1h-3v1H11v-1H8v-1H6v-1H5Z"/>
    <path fill="#fffaf0" d="M5 14h1v-3h3v-1h2V9h10v1h2v1h3v3h1v4h-2v1h-2v1H9v-1H7v-1H5Z"/>
    <path fill="#f59b44" d="M6 14v-3h3v-1h2V9h4v2h-1v1h-2v1H9v1Z"/>
    <path fill="#ce692c" d="M6 12h2v1H6zm4-2h2v1h-2Z"/>
    <path fill="#596075" d="M19 9h2v1h2v1h3v3h-2v-1h-3v-1h-2Z"/>
    <path fill="#fff" d="M15 10h2v2h-2zm-7 7h2v1H8Z"/>
    <path fill="#f49a94" d="M7 17h3v1H7zm15 0h3v1h-3Z"/>
    <path fill="#695061" d="M2 16h5v1H2zm1 3h4v1H3zm22-3h5v1h-5zm0 3h4v1h-4Z"/>
    {pose === 'sleepy' ? <path d="M9 15h1v1h3v1h-3v-1H9zm10 1h3v-1h1v1h-1v1h-3Z"/>
      : smiling ? <path d="M9 16v-2h1v-1h2v1h1v2h-1v-1h-2v1zm10 0v-2h1v-1h2v1h1v2h-1v-1h-2v1Z"/>
      : <>
        <g className="bell-eyes">
          {[10, 20].map(x => <g key={x} transform={'translate(' + x + ' 13)'}>
            {wide && <path d="M-1 0h4v4h-4Z"/>}
            <path d="M0 0h3v4H0Z"/>
            <path fill="#fff" d="M0 0h1v1H0Z"/>
            <path fill={pose === 'hungry' ? '#76d9ff' : '#8a6562'} d="M1 3h2v1H1Z"/>
          </g>)}
        </g>
        <path className="bell-blink" d="M9 16h4v1H9zm10 0h4v1h-4Z"/>
      </>}
    <path fill="#d96c74" d="M15 16h2v1h-2Z"/>
    {wide ? <path d="M15 18h2v2h-2Z"/> :
      <path d="M13 18h2v-1h2v1h2v1h-2v-1h-2v1h-2Z"/>}
    {(pose === 'playful' || pose === 'eating' || pose === 'happy') &&
      <path className="bell-tongue" fill="#ee667d" d="M15 18h2v2h-2Z"/>}
  </g>;
}

function Accent({ pose }: { pose: Pose }) {
  switch (pose) {
    case 'sleepy':
      return <g fill="#e7faff" className="bell-zzz">
        <path d="M20 9h3v1h-1v1h1v1h-3v-1h1v-1h-1zm4-6h5v1h-1v1h-1v1h-1v1h3v1h-5V7h1V6h1V5h1V4h-3Z"/>
      </g>;
    case 'loved':
      return <g fill="#ed3765">
        <path className="bell-heart" d="M12 2h1V1h2v1h2V1h2v1h1v2h-1v1h-1v1h-1v1h-2V6h-1V5h-1V4h-1Z"/>
        <path className="bell-heart side" d="M1 9h1V8h1v1h1V8h1v3H4v1H3v-1H2v-1H1Z"/>
      </g>;
    case 'surprised':
      return <path fill="#b32c37" d="M15 1h2v4h-2zm0 5h2v1h-2Z"/>;
    case 'curious':
      return <path className="bell-mark" fill="#235da1" d="M14 1h4v1h1v2h-2v1h-2V4h1V3h1V2h-2v1h-2V2h1zm1 5h2v1h-2Z"/>;
    case 'hungry':
      return <g className="bell-mark">
        <path fill="#27659e" d="M11 2h2V1h5v1h1v1h1V2h1V1h1v5h-1V5h-1V4h-1v1h-1v1h-5V5h-2Z"/>
        <path fill="#fff" d="M13 3h1v1h-1Z"/>
      </g>;
    case 'typing':
      return <g>
        <path d="M12 1h9v1h1v4h-4v1h-2V6h-5V2h1Z"/>
        <path fill="white" d="M12 2h9v3h-9Z"/>
        {[0,1,2].map(i => <rect className="bell-dot" style={{ animationDelay: i * 0.2 + 's' }} key={i} x={14+2*i} y="3" width="1" height="1"/>)}
      </g>;
    default: return null;
  }
}

function Foreground({ pose }: { pose: Pose }) {
  if (pose === 'typing') return <g>
    <path d="M4 26h24v5H4Z"/>
    <path fill="#c0cfde" d="M5 27h22v3H5Z"/>
    <path fill="#647b9a" d="M6 28h3v1H6zm4 0h2v1h-2zm3 0h6v1h-6zm7 0h2v1h-2zm3 0h3v1h-3Z"/>
  </g>;
  if (pose === 'playful') return <g className="bell-ball">
    <path d="M2 23h4v1h1v1h1v4H7v1H6v1H2v-1H1v-1H0v-4h1v-1h1Z"/>
    <path fill="#ee4864" d="M2 24h4v1h1v4H6v1H2v-1H1v-4h1Z"/>
    <path fill="#ffe1a2" d="M1 26h6v2H1Z"/>
    <path fill="white" d="M2 25h2v1H2Z"/>
  </g>;
  if (pose === 'eating') return <g>
    <path className="bell-kibble" fill="#a25129" d="M10 26v-2h3v-1h2v1h2v-1h3v1h2v2Z"/>
    <path d="M7 25h18v3h-1v2h-2v1H10v-1H8v-2H7Z"/>
    <path fill="#2588ca" d="M8 26h16v2h-1v1H9v-1H8Z"/>
    <path fill="#8ee7ff" d="M8 26h16v1H8Z"/>
    <path fill="#fff" d="M14 27h3v1h1v-1h1v2h-5Z"/>
  </g>;
  return null;
}

export function BellCatAvatar({ size = 96, typing = false, mood = 'idle' }: AvatarProps) {
  const pose = typing ? 'typing' : mood;
  const sleeping = pose === 'sleepy';
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="#352935" shapeRendering="crispEdges"
    role="img" aria-label={typing ? 'Bell is typing' : 'Bell the pixel cat, ' + pose}
    className={'bell-cat bell-cat--' + pose}>
    <path fill={sleeping ? '#243867' : pose === 'loved' ? '#fac5d6' : '#94d5fb'} d="M0 0h32v32H0Z"/>
    <path fill={sleeping ? '#49568d' : pose === 'loved' ? '#ffe3eb' : '#cbf1ff'} d="M0 12h32v13H0Z"/>
    {sleeping ? <path fill="#ffe58d" d="M4 3h4v1H5v4h4V6h1v3H9v1H4V9H3V4h1Z"/> :
      <path fill="#fff" d="M0 10h2V8h3v2h2v2H0zm32 5h-2v-2h-3v2h-2v2h7Z"/>}
    <path className="bell-glint" fill="white" d="M2 2h1v1h1v1H3v1H2V4H1V3h1zm27 6h1v1h1v1h-1v1h-1v-1h-1V9h1Zm-18-6h1v1h-1Z"/>
    <path fill={sleeping ? '#8586b6' : '#ffda9b'} d="M0 24h32v8H0Z"/>
    <path fill={sleeping ? '#55558b' : '#e6a266'} d="M0 24h32v1H0zm0 6h32v2H0Z"/>
    <path fill="#49314f" opacity=".25" d="M5 28h22v2H5Z"/>
    <g className="bell-tail">
      <path d="M21 25h4v-2h1v-4h1v-1h3v1h1v6h-1v2h-2v1h-7Z"/>
      <path fill="#ed9141" d="M22 26h4v-2h1v-5h3v6h-1v1h-2v1h-5Z"/>
      <path fill="#fff8ea" d="M27 19h3v3h-3Z"/>
      <path fill="#835043" d="M27 23h3v1h-3Z"/>
    </g>
    <g className="bell-torso">
      <path d="M8 20h16v3h1v5h-1v1H8v-1H7v-5h1Z"/>
      <path fill="#fff8ed" d="M9 21h14v2h1v5H8v-5h1Z"/>
      <path fill="#eb8c3d" d="M8 23h3v4H8Z"/>
      <path fill="#566076" d="M22 23h2v5h-3v-3h1Z"/>
      <path fill="#cf2840" d="M9 21h14v3H9Z"/>
      <path d="M14 23h4v4h-4Z"/>
      <path fill="#ffc72f" d="M15 24h2v2h-2Z"/>
      <path fill="#fff9b1" d="M15 24h1v1h-1Z"/>
    </g>
    <g transform={sleeping ? 'translate(0 5)' : undefined}><Face pose={pose}/></g>
    <Foreground pose={pose}/>
    {pose !== 'eating' && [9,18].map(x => <g key={x} transform={'translate(' + x + ' 25)'}>
      <g className={x === 9 ? 'bell-paw-l' : 'bell-paw-r'}>
        <path d="M0 1h1V0h3v1h1v3H0Z"/>
        <path fill="#fff9ec" d="M1 1h3v2H1Z"/>
      </g>
    </g>)}
    <Accent pose={pose}/>
  </svg>;
}
