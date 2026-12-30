type Operation = '+' | '-' | '*' | '/';
interface Calculation {
  display: string;
  memory: number;
  pending?: { left: number; op: Operation };
  repeat?: { right: number; op: Operation };
  mode: 'entry' | 'operator' | 'result' | 'error';
}

export const initialCalculation: Calculation = { display: '0', memory: 0, mode: 'entry' };

function compute(left: number, op: Operation, right: number) {
  switch (op) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
  }
}

function error(memory: number, display: string): Calculation {
  return { memory, display, mode: 'error' };
}

function result(state: Calculation, value: number): Calculation {
  if (!Number.isFinite(value)) return error(state.memory, 'Overflow');
  return { ...state, display: String(Number(value.toPrecision(15))), mode: 'result' };
}

export function calculate(state: Calculation, key: string): Calculation {
  const { display, memory, pending, repeat, mode } = state;
  const value = Number(display);
  if (key === 'C') return { ...initialCalculation, memory };
  if (key === 'MC') return { ...state, memory: 0 };
  if (key === 'MR') return result({ ...state, repeat: undefined }, memory);
  if (key === 'CE') return { ...initialCalculation, memory, pending };

  if (/^[0-9.]$/.test(key)) {
    const entry = mode === 'entry' ? display : '0';
    if (key === '.' && entry.includes('.')) return state;
    if (key !== '.' && entry.replace(/[-.]/g, '').length >= 15) return state;
    const prefix = key === '.' ? entry : entry.replace(/^(-?)0$/, '$1');
    return { display: prefix + key, memory, pending, mode: 'entry' };
  }
  if (mode === 'error') return state;
  if (key === 'Backspace') {
    if (mode !== 'entry') return state;
    const next = display.slice(0, -1);
    return { ...state, display: !next || next === '-' ? '0' : next };
  }
  if (key === 'MS' || key === 'M+') {
    const next = key === 'MS' ? value : memory + value;
    if (!Number.isFinite(next)) return error(memory, 'Overflow');
    return { ...state, memory: next, mode: mode === 'entry' ? 'result' : mode };
  }
  if (key === '+/-' && mode === 'entry') {
    return { ...state, display: display.startsWith('-') ? display.slice(1) : '-' + display };
  }
  if (key === '+/-' && mode === 'operator') return { ...state, display: '-0', mode: 'entry' };
  if (key === '1/x' && value === 0) return error(memory, 'Cannot divide by zero');
  if (key === '√' && value < 0) return error(memory, 'Invalid input');
  if (key === '√' || key === '1/x' || key === '+/-' || key === '%') {
    const base = pending && (pending.op === '+' || pending.op === '-') ? pending.left : 1;
    const next = key === '√' ? Math.sqrt(value) : key === '1/x' ? 1 / value
      : key === '+/-' ? -value : base * (value / 100);
    return result({ ...state, repeat: undefined }, next);
  }

  if (key === '=') {
    const operation = pending ? { op: pending.op, right: value } : repeat;
    if (!operation) return { ...state, mode: 'result' };
    const { op, right } = operation;
    if (op === '/' && right === 0) return error(memory, 'Cannot divide by zero');
    return result({ ...initialCalculation, memory, repeat: operation }, compute(pending?.left ?? value, op, right));
  }
  if (key === '+' || key === '-' || key === '*' || key === '/') {
    // Changing operators before the next entry replaces the pending operator.
    const current = pending && mode !== 'operator' ? calculate(state, '=') : state;
    if (current.mode === 'error') return current;
    return { display: current.display, pending: { left: Number(current.display), op: key }, memory, mode: 'operator' };
  }
  return state;
}
