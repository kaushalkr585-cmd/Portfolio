import React, { useEffect, useRef, useState } from 'react';
import { AppMenu } from '../components/AppMenu';
import { xpSound } from '../lib/sound';

type Tool = 'pencil' | 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'ellipse' | 'eyedropper';

const XP_PALETTE = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#8000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040',
];

const editorUrl = '/jspaint/index.html';

interface PaintProps {
  onClose: () => void;
  onMaximize: () => void;
  onMinimize: () => void;
  maximized: boolean;
}

export function Paint({ onClose, onMaximize, onMinimize, maximized }: PaintProps) {
  const [local, setLocal] = useState(false);
  const [status, setStatus] = useState(true);

  return <>
    {local && <AppMenu menus={{
      File: [{label:'Open JS Paint in a new tab',run:()=>window.open(editorUrl,'_blank','noopener,noreferrer')},{label:'Exit',run:onClose}],
      Edit: [],
      View: [
        {label:maximized ? 'Restore' : 'Maximize', run:window.innerWidth > 680 ? onMaximize : undefined},
        {label:'Minimize',run:onMinimize},
        {label:'Status Bar',checked:status,run:()=>setStatus(v=>!v)},
        {label:'Offline Paint',checked:local,run:()=>setLocal(v=>!v)},
      ],
      Tools: [], Help: [],
    }}/>}
    <div style={{position:'relative',flex:1,minHeight:0,background:'#c0c0c0'}}>
      <iframe title="JS Paint" src={editorUrl}
        style={{width:'100%',height:'100%',border:0,display:local ? 'none' : 'block'}}/>
      <div style={{display:local ? 'block' : 'none',height:'100%'}}><OfflinePaint /></div>
    </div>
    {status && <div className="xp-statusbar">
      <span>{local ? 'Offline Paint' : 'Ready'}</span>
      <button onClick={()=>setLocal(!local)} style={{border:0,background:'transparent',font:'inherit',color:'#174884'}}>{local ? 'Return to JS Paint' : 'Offline Paint'}</button>
      <span>JS Paint (MIT) <a href={editorUrl} target="_blank" rel="noreferrer">Open in new tab</a></span>
    </div>}
  </>;
}

const OfflinePaint: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>('brush');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(4);
  const [drawing, setDrawing] = useState(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const undoRef = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, []);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * e.currentTarget.width),
      y: Math.round(((e.clientY - rect.top) / rect.height) * e.currentTarget.height),
    };
  };

  const saveUndo = (ctx: CanvasRenderingContext2D, c: HTMLCanvasElement) => {
    undoRef.current.push(ctx.getImageData(0, 0, c.width, c.height));
    if (undoRef.current.length > 20) undoRef.current.shift();
    setCanUndo(true);
  };

  const floodFill = (ctx: CanvasRenderingContext2D, w: number, h: number, sx: number, sy: number, hex: string) => {
    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    const targetIdx = (sy * w + sx) * 4;
    const tr = data[targetIdx];
    const tg = data[targetIdx + 1];
    const tb = data[targetIdx + 2];
    const nr = parseInt(hex.slice(1, 3), 16);
    const ng = parseInt(hex.slice(3, 5), 16);
    const nb = parseInt(hex.slice(5, 7), 16);
    if (tr === nr && tg === ng && tb === nb) return;

    const stack = [[sx, sy]];
    while (stack.length) {
      const [x, y] = stack.pop()!;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const idx = (y * w + x) * 4;
      if (data[idx] !== tr || data[idx + 1] !== tg || data[idx + 2] !== tb) continue;
      data[idx] = nr;
      data[idx + 1] = ng;
      data[idx + 2] = nb;
      data[idx + 3] = 255;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    ctx.putImageData(img, 0, 0);
  };

  const onDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const p = getPos(e);

    if (tool === 'eyedropper') {
      const px = ctx.getImageData(p.x, p.y, 1, 1).data;
      const hex = `#${[px[0], px[1], px[2]].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
      setColor(hex);
      setTool('brush');
      return;
    }

    saveUndo(ctx, c);

    if (tool === 'fill') {
      floodFill(ctx, c.width, c.height, p.x, p.y, color);
      return;
    }

    setDrawing(true);
    startRef.current = p;
    snapshotRef.current = ctx.getImageData(0, 0, c.width, c.height);

    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'pencil' ? 1 : tool === 'eraser' ? brushSize * 3 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.1, p.y);
      ctx.stroke();
    }
  };

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !canvasRef.current || !startRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      return;
    }

    if (snapshotRef.current) ctx.putImageData(snapshotRef.current, 0, 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    const s = startRef.current;
    ctx.beginPath();
    if (tool === 'line') {
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else if (tool === 'rect') {
      ctx.strokeRect(s.x, s.y, p.x - s.x, p.y - s.y);
    } else if (tool === 'ellipse') {
      ctx.ellipse((s.x + p.x) / 2, (s.y + p.y) / 2, Math.abs(p.x - s.x) / 2, Math.abs(p.y - s.y) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const onUp = () => {
    setDrawing(false);
    startRef.current = null;
    snapshotRef.current = null;
  };

  const handleUndo = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    const prev = undoRef.current.pop();
    if (ctx && prev) ctx.putImageData(prev, 0, 0);
    setCanUndo(undoRef.current.length > 0);
  };

  const handleClear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    saveUndo(ctx, c);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  const handleSave = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'xp-painting.png';
    a.click();
    xpSound.play('print', 0.5);
  };

  const tools: Array<{ id: Tool; label: string; glyph: string }> = [
    { id: 'pencil', label: 'Pencil', glyph: '✎' },
    { id: 'brush', label: 'Brush', glyph: '🖌' },
    { id: 'eraser', label: 'Eraser', glyph: '▭' },
    { id: 'fill', label: 'Fill', glyph: '🪣' },
    { id: 'eyedropper', label: 'Pick', glyph: '🧪' },
    { id: 'line', label: 'Line', glyph: '╱' },
    { id: 'rect', label: 'Rect', glyph: '□' },
    { id: 'ellipse', label: 'Oval', glyph: '◯' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#ece9d8' }}>
      <div className="xp-toolbar" style={{ padding: '4px 8px', gap: 6 }}>
        <button type="button" className="xp-btn" style={{ minWidth: 52 }} disabled={!canUndo} onClick={handleUndo}>Undo</button>
        <button type="button" className="xp-btn" style={{ minWidth: 52 }} onClick={handleClear}>Clear</button>
        <button type="button" className="xp-btn default" style={{ minWidth: 74 }} onClick={handleSave}>Save PNG</button>
        <div className="xp-tb-sep" />
        <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
          <span>Size:</span>
          <input type="range" min={1} max={18} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} style={{ width: 80 }} />
          <span>{brushSize}px</span>
        </label>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
        <aside style={{ width: 64, background: '#ece9d8', borderRight: '1px solid #aca899', padding: 5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, alignContent: 'start' }}>
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              title={t.label}
              onClick={() => setTool(t.id)}
              style={{
                height: 26,
                border: tool === t.id ? '1px solid #316ac5' : '1px solid #aca899',
                background: tool === t.id ? '#fff' : '#f3f1e6',
                boxShadow: tool === t.id ? 'inset 1px 1px 2px rgba(0,0,0,0.2)' : 'inset 1px 1px 0 #fff',
                fontSize: 12,
                padding: 0,
              }}
            >
              {t.glyph}
            </button>
          ))}
        </aside>

        <div style={{ flex: 1, background: '#808080', overflow: 'auto', padding: 10 }}>
          <canvas
            ref={canvasRef}
            width={640}
            height={400}
            onMouseDown={onDown}
            onMouseMove={onMove}
            onMouseUp={onUp}
            onMouseLeave={onUp}
            style={{
              background: '#fff',
              boxShadow: '2px 2px 6px rgba(0,0,0,0.35)',
              cursor: `url('/xp/cursors/cross.cur'), crosshair`,
              display: 'block',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', background: '#ece9d8', borderTop: '1px solid #aca899' }}>
        <div style={{ width: 28, height: 28, border: '2px inset #888', background: color, flexShrink: 0 }} title={`Color: ${color}`} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 16px)', gap: 2 }}>
          {XP_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={c}
              style={{ width: 16, height: 16, padding: 0, background: c, border: color === c ? '2px solid #000' : '1px solid #808080' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
