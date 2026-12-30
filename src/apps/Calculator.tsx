import { useEffect, useReducer } from 'react';
import { calculate, initialCalculation } from '../lib/calculator';
import './Calculator.css';

const keys = [
  'MC', '7', '8', '9', '/', '√',
  'MR', '4', '5', '6', '*', '%',
  'MS', '1', '2', '3', '-', '1/x',
  'M+', '0', '+/-', '.', '+', '=',
];
const shortcuts: Record<string, string> = {
  Enter: '=', Escape: 'C', Delete: 'CE', F9: '+/-', '@': '√', r: '1/x', ',': '.',
};

export function Calculator({ active }: { active: boolean }) {
  const [state, press] = useReducer(calculate, initialCalculation);
  const { display, pending, memory } = state;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest('input, textarea, select'))) return;
      const key = shortcuts[e.key] ?? e.key;
      if (!keys.includes(key) && !['C', 'CE', 'Backspace'].includes(key)) return;
      e.preventDefault();
      press(key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const button = (key: string) => (
    <button type="button" key={key} className="xp-btn" onClick={() => press(key)}
      data-action={/^(M|C|Backspace|[+*/=-]$)/.test(key)}
      data-pending={state.mode === 'operator' && pending?.op === key}>
      {key}
    </button>
  );

  return (
    <div className="xp-calculator">
      <output aria-label="Calculator display" aria-live="polite">
        <small>{pending && `${pending.left} ${pending.op}`}</small>
        <span style={{ fontSize: display.length > 17 ? 15 : 19 }}>{display}</span>
      </output>
      <div className="calc-edit">
        <span title="Memory">{memory !== 0 ? 'M' : ''}</span>
        {['Backspace', 'CE', 'C'].map(button)}
      </div>
      <div className="calc-pad">{keys.map(button)}</div>
    </div>
  );
}
