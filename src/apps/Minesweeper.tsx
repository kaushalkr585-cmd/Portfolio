import React, { useEffect, useState } from 'react';
import { xpSound } from '../lib/sound';

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  count: number;
}

const LEVELS = {
  beginner: { label: 'Beginner (9×9)', rows: 9, cols: 9, mines: 10 },
  intermediate: { label: 'Intermediate (12×12)', rows: 12, cols: 12, mines: 24 },
  expert: { label: 'Expert (12×18)', rows: 12, cols: 18, mines: 40 },
};

type LevelKey = keyof typeof LEVELS;

const NUM_COLORS = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000000', '#808080'];

function makeBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, count: 0 })),
  );
}

function seedMines(rows: number, cols: number, mines: number, safeR: number, safeC: number): Cell[][] {
  const b = makeBoard(rows, cols);
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (b[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    b[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (b[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (b[r + dr]?.[c + dc]?.mine) cnt++;
        }
      }
      b[r][c].count = cnt;
    }
  }
  return b;
}

export const Minesweeper: React.FC = () => {
  const [level, setLevel] = useState<LevelKey>('beginner');
  const cfg = LEVELS[level];
  const [board, setBoard] = useState<Cell[][]>(() => makeBoard(cfg.rows, cfg.cols));
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(t);
  }, [started, status]);

  const reset = (lv: LevelKey = level) => {
    setLevel(lv);
    setBoard(makeBoard(LEVELS[lv].rows, LEVELS[lv].cols));
    setStarted(false);
    setStatus('playing');
    setSeconds(0);
  };

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    let next = board.map((row) => row.map((cell) => ({ ...cell })));
    if (!started) {
      next = seedMines(cfg.rows, cfg.cols, cfg.mines, r, c);
      setStarted(true);
    }
    const target = next[r]?.[c];
    if (!target || target.flagged || target.revealed) return;

    if (target.mine) {
      target.revealed = true;
      next.forEach((row) => row.forEach((cell) => { if (cell.mine) cell.revealed = true; }));
      setBoard(next);
      setStatus('lost');
      xpSound.play('critical');
      return;
    }

    const stack = [[r, c]];
    while (stack.length) {
      const [cr, cc] = stack.pop()!;
      const cell = next[cr]?.[cc];
      if (!cell || cell.revealed || cell.flagged) continue;
      cell.revealed = true;
      if (cell.count === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr || dc) stack.push([cr + dr, cc + dc]);
          }
        }
      }
    }

    const safeLeft = next.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    setBoard(next);
    if (safeLeft === 0) {
      setStatus('won');
      xpSound.play('tada');
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status !== 'playing') return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    const cell = next[r][c];
    if (cell.revealed) return;
    cell.flagged = !cell.flagged;
    setBoard(next);
  };

  const flags = board.flat().filter((c) => c.flagged).length;
  const minesLeft = Math.max(-99, cfg.mines - flags);
  const fmt = (n: number) => String(Math.max(0, n)).padStart(3, '0');
  const face = status === 'won' ? '😎' : status === 'lost' ? '😵' : '🙂';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#c0c0c0', padding: 6, gap: 6, overflow: 'auto' }}>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {(Object.keys(LEVELS) as LevelKey[]).map((k) => (
          <button key={k} type="button" className="xp-btn" style={{ minWidth: 0, padding: '2px 6px', fontSize: 10, fontWeight: level === k ? 700 : 400 }} onClick={() => reset(k)}>
            {k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ border: '3px inset #fff', background: '#c0c0c0', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ background: '#000', color: '#ff1e1e', fontFamily: 'monospace', fontSize: 20, fontWeight: 700, padding: '1px 5px', minWidth: 46, textAlign: 'right' }}>
          {minesLeft < 0 ? `-${String(Math.abs(minesLeft)).padStart(2, '0')}` : fmt(minesLeft)}
        </div>
        <button type="button" onClick={() => reset(level)} style={{ width: 30, height: 30, fontSize: 14, padding: 0, border: '2px outset #fff', background: '#c0c0c0' }} title="New Game">
          {face}
        </button>
        <div style={{ background: '#000', color: '#ff1e1e', fontFamily: 'monospace', fontSize: 20, fontWeight: 700, padding: '1px 5px', minWidth: 46, textAlign: 'right' }}>
          {fmt(seconds)}
        </div>
      </div>

      <div style={{ border: '3px inset #fff', alignSelf: 'center', display: 'grid', gridTemplateColumns: `repeat(${cfg.cols}, 22px)` }}>
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => reveal(r, c)}
              onContextMenu={(e) => toggleFlag(e, r, c)}
              style={{
                width: 22,
                height: 22,
                padding: 0,
                fontSize: cell.flagged || (cell.revealed && cell.mine) ? 14 : 12,
                fontWeight: 900,
                border: cell.revealed ? '1px solid #999' : '2px outset #fff',
                background: cell.revealed ? (cell.mine ? '#ef4444' : '#d4d0c8') : '#c0c0c0',
                color: cell.mine ? '#000' : NUM_COLORS[cell.count],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {cell.revealed ? (cell.mine ? '💣' : cell.count || '') : cell.flagged ? '🚩' : ''}
            </button>
          )),
        )}
      </div>

      <div style={{ fontSize: 10, color: '#333', textAlign: 'center' }}>
        {status === 'won' ? 'You won! 🎉 Click smiley to replay.' : status === 'lost' ? 'Boom! Click smiley to try again.' : 'Left-click reveal · Right-click flag'}
      </div>
    </div>
  );
};
