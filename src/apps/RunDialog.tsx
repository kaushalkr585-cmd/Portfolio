import React, { useState } from 'react';
import { resolveAppAlias } from '../data/apps';
import { xpSound } from '../lib/sound';
import type { AppId, PowerState } from '../types/os';

interface RunDialogProps {
  onOpenApp: (id: AppId) => void;
  onPower: (p: PowerState) => void;
  onClose: () => void;
}

export const RunDialog: React.FC<RunDialogProps> = ({ onOpenApp, onPower, onClose }) => {
  const [cmd, setCmd] = useState('');
  const [err, setErr] = useState('');

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cmd.trim().toLowerCase();
    if (!raw) return;
    if (raw === 'bsod') { onClose(); onPower('bsod'); return; }
    if (raw === 'shutdown') { onClose(); onPower('shutting-down'); return; }
    if (raw === 'logoff') { onClose(); onPower('logging-off'); return; }
    if (raw === 'restart') { onClose(); onPower('restarting'); return; }
    const hit = resolveAppAlias(raw);
    if (hit) {
      onOpenApp(hit);
      onClose();
    } else {
      xpSound.play('critical');
      setErr(`Windows cannot find '${cmd}'. Check the spelling and try again.`);
    }
  };

  return (
    <form onSubmit={handleRun} style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 9, height: '100%', background: 'var(--xp-window-bg)' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <img src="/xp/icons/run.png" alt="" style={{ width: 32, height: 32 }} />
        <div style={{ fontSize: 11, lineHeight: 1.4 }}>
          Type the name of a program or folder, and Windows will open it for you.
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
        <span style={{ fontWeight: 700 }}>Open:</span>
        <input autoFocus className="xp-input" style={{ flex: 1 }} value={cmd} onChange={(e) => { setCmd(e.target.value); setErr(''); }} list="run-programs" />
        <datalist id="run-programs">{["notepad", "calc", "cmd", "control", "mspaint", "explorer", "winver", "projects"].map(name => <option value={name} key={name} />)}</datalist>
      </label>

      {err && <div style={{ color: '#991b1b', fontSize: 10.5, lineHeight: 1.3 }}>{err}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 'auto' }}>
        <button type="submit" className="xp-btn default" disabled={!cmd.trim()}>OK</button>
        <button type="button" className="xp-btn" onClick={onClose}>Cancel</button>
        <button type="button" className="xp-btn" onClick={() => onOpenApp("computer")}>Browse...</button>
      </div>
    </form>
  );
};
