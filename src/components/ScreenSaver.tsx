import React, { useEffect, useRef } from 'react';
import type { ScreenSaverId } from '../types/os';

interface ScreenSaverProps {
  mode: ScreenSaverId;
  onExit: () => void;
}

export const ScreenSaver: React.FC<ScreenSaverProps> = ({ mode, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;

    if (mode === 'starfield') {
      const stars = Array.from({ length: 180 }, () => ({
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1000,
        z: Math.random() * 1200 + 50,
      }));
      const draw = () => {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        for (const s of stars) {
          s.z -= 7;
          if (s.z <= 1) {
            s.x = (Math.random() - 0.5) * 1600;
            s.y = (Math.random() - 0.5) * 1000;
            s.z = 1200;
          }
          const k = 320 / s.z;
          const px = s.x * k + cx;
          const py = s.y * k + cy;
          const size = Math.max(1, (1 - s.z / 1200) * 3.5);
          ctx.fillStyle = '#fff';
          ctx.fillRect(px, py, size, size);
        }
        raf = requestAnimationFrame(draw);
      };
      draw();
    } else if (mode === 'mystify') {
      const makePoly = (color: string) => ({
        color,
        pts: Array.from({ length: 4 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2),
          vy: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2),
        })),
        history: [] as Array<Array<{ x: number; y: number }>>,
      });
      const polys = [makePoly('#38bdf8'), makePoly('#a855f7')];
      const draw = () => {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (const p of polys) {
          for (const pt of p.pts) {
            pt.x += pt.vx;
            pt.y += pt.vy;
            if (pt.x < 0 || pt.x > canvas.width) pt.vx *= -1;
            if (pt.y < 0 || pt.y > canvas.height) pt.vy *= -1;
          }
          p.history.push(p.pts.map((pt) => ({ x: pt.x, y: pt.y })));
          if (p.history.length > 8) p.history.shift();
          p.history.forEach((frame, idx) => {
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (idx + 1) / p.history.length;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            frame.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
            ctx.closePath();
            ctx.stroke();
          });
          ctx.globalAlpha = 1;
        }
        raf = requestAnimationFrame(draw);
      };
      draw();
    } else {
      let x = canvas.width / 2 - 60;
      let y = canvas.height / 2 - 30;
      let vx = 3.2;
      let vy = 2.4;
      let hue = 0;
      const draw = () => {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        x += vx;
        y += vy;
        if (x < 20 || x + 150 > canvas.width) { vx *= -1; hue = (hue + 67) % 360; }
        if (y < 20 || y + 70 > canvas.height) { vy *= -1; hue = (hue + 67) % 360; }
        ctx.font = 'bold 34px Tahoma, sans-serif';
        ctx.fillStyle = `hsl(${hue}, 85%, 65%)`;
        ctx.fillText('Portfolio XP', x, y + 42);
        raf = requestAnimationFrame(draw);
      };
      draw();
    }

    const exitEvt = () => onExit();
    const timer = window.setTimeout(() => {
      window.addEventListener('keydown', exitEvt);
      window.addEventListener('mousedown', exitEvt);
    }, 350);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', exitEvt);
      window.removeEventListener('mousedown', exitEvt);
    };
  }, [mode, onExit]);

  return (
    <canvas
      ref={canvasRef}
      onClick={onExit}
      style={{ position: 'fixed', inset: 0, zIndex: 10002, cursor: 'none', background: '#000' }}
    />
  );
};
