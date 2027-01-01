import type { BellConversation } from '../lib/useBellConversation';
import { BellCatAvatar } from './BellCatAvatar';

type Props = { bell: BellConversation; disabled?: boolean };

export function BellPicture({ bell, size, disabled }: Props & { size: number }) {
  return <button type="button" className="bell-picture" title="Pet Bell" aria-label="Pet Bell’s head"
    style={{ width: size, height: size }} disabled={disabled} onClick={() => bell.interact('pet')}>
    <BellCatAvatar size={size} typing={bell.pet.typing} mood={bell.pet.mood}/>
  </button>;
}

const actions = [
  ['feed', 'Feed', 'Feed Bell', <g key="feed"><path fill="#2072ac" d="M1 6h2V4h7v1h1v1h1V5h1V4h2v8h-2v-1h-1v-1h-1v1h-1v1H3v-2H1Z"/><path fill="#73d9f4" d="M2 7h2V5h5v1h1v1h2v2h-2v1H4V9H2Z"/><path fill="#143459" d="M4 6h2v2H4Z"/></g>],
  ['pet', 'Pet', 'Pet Bell', <g key="pet"><path fill="#ac274c" d="M1 4h2V2h4v2h2V2h4v2h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1Z"/><path fill="#fb5978" d="M2 5h2V3h2v2h4V3h2v2h2v3h-2v2h-2v2H6v-2H4V8H2Z"/><path fill="white" d="M4 5h2v2H4Z"/></g>],
  ['play', 'Play', 'Play with Bell', <g key="play"><path fill="#954125" d="M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2Z"/><path fill="#f36b35" d="M5 2h6v1h2v2h1v6h-2v2H5v-1H3v-2H2V5h2V3h1Z"/><path fill="#ffdf65" d="M2 7h12v3H2Z"/><path fill="white" d="M5 3h3v2H5Z"/></g>],
  ['nap', 'Nap', 'Let Bell nap', <g key="nap"><path fill="#405789" d="M6 1h4v1H8v5h2v2h5v2h-1v2h-2v1h-2v1H5v-1H3v-2H2v-2H1V6h1V4h2V2h2Z"/><path fill="#ffda5b" d="M6 2h1v6h2v2h5v1h-2v2H5v-1H4v-2H2V6h1V5h2V3h1Z"/><path fill="#568ce6" d="M12 1h1v2h2v1h-2v2h-1V4h-2V3h2Z"/></g>],
] as const;

export function BellPetControls({ bell, disabled }: Props) {
  const { pet, interact } = bell;
  return <div className="bell-pet-controls">
    <div className="bell-pet-status" role="status">
      <strong>{pet.typing ? 'Typing…' : pet.moodLabel}</strong>
      <span>Food {pet.food}%</span><span>Love {pet.affection}%</span><span>Energy {pet.energy}%</span>
    </div>
    <div className="bell-pet-actions" role="group" aria-label="Bell care actions">
      {actions.map(([action, label, title, icon]) => <button key={action} type="button" disabled={disabled}
        onClick={() => interact(action)} aria-label={title} title={title}>
        <svg viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges" aria-hidden="true">{icon}</svg>
        {label}
      </button>)}
    </div>
  </div>;
}
