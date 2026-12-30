import { useEffect, useRef } from 'react';
import { FFT_SIZE, mediaPlayerEngine } from '../lib/music';

type Preset = 'Battery' | 'Bars' | 'Scope' | 'Alchemy';

function ribbons(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, energy: number) {
  const span = Math.min(h, w * 0.68);
  const color = ctx.createLinearGradient(0, 0, w, 0);
  color.addColorStop(0, '#183c98');
  color.addColorStop(0.24, '#18abff');
  color.addColorStop(0.42, '#56ffed');
  color.addColorStop(0.61, '#3896ff');
  color.addColorStop(0.83, '#aa59ff');
  color.addColorStop(1, '#522c9c');
  ctx.strokeStyle = color;
  ctx.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < 2; layer++) {
    const phase = t * (layer ? -0.75 : 1.05) + layer * 2.8;
    for (let i = 0; i < 42; i++) {
      const offset = i / 41;
      ctx.beginPath();
      ctx.globalAlpha = i === 0 ? 0.66 : (0.055 + offset * 0.06) * (layer ? 0.73 : 1);
      ctx.lineWidth = Math.max(0.8, span / 360);
      for (let j = 0; j <= 180; j++) {
        const x = j / 180;
        const a = x * Math.PI;
        const envelope = Math.sin(a) ** 1.3;
        const y = Math.sin(3.4 * a + phase + offset * 1.6)
          + 0.45 * Math.sin(5 * a - phase * 1.4 + offset * 2.3)
          + 0.22 * Math.cos(9 * a + phase + offset * 0.3);
        ctx.lineTo(x * w, h / 2 + span * envelope * (y * (0.178 + energy * 0.085) + (offset - 0.5) * 0.13));
      }
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#84ddff';
  for (let i = 1; i < 110; i++) {
    const x = 0.5 + 0.48 * Math.sin(i * 41.8 + t * 0.05);
    const y = Math.sin(i * 93 + t * 0.36) * Math.cos(i * 14.7);
    ctx.globalAlpha = (0.55 + 0.42 * Math.sin(i + t)) * Math.sin(Math.PI * x);
    ctx.fillRect(x * w, h / 2 + y * span * 0.42, 1.4, 1.4);
  }
}

export function Visualizer({ preset, playing, trackId, stopped }: {
  preset: Preset; playing: boolean; trackId: string; stopped: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const lastFrame = useRef<{ preset: Preset; trackId: string } | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const spectrum = new Uint8Array(FFT_SIZE / 2);
    const samples = new Uint8Array(FFT_SIZE);
    let frame = 0;
    let previous = 0;
    let w = 0, h = 0;
    let energy = 0;
    let peak = 0.1;
    if (stopped) phase.current = 0;

    function draw(now: number) {
      if (!ctx || !w || !h) return;
      if (playing) {
        frame = requestAnimationFrame(draw);
        if (now - previous < 1000 / 45) return;
        if (previous) phase.current += Math.min(0.08, (now - previous) / 1000);
        previous = now;
        mediaPlayerEngine.getFrequencyData(spectrum);
        mediaPlayerEngine.getWaveformData(samples);
        let sum = 0;
        peak = Math.max(0.032, peak * 0.82);
        for (const byte of samples) {
          const sample = (byte - 128) / 128;
          sum += sample * sample;
          peak = Math.max(peak, Math.abs(sample));
        }
        energy += (Math.min(1, Math.sqrt(sum / samples.length) * 3) - energy) * 0.32;
      }
      const t = phase.current;
      const radius = Math.min(w, h);
      ctx.save();
      const glow = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, Math.max(w,h) * 0.62);
      glow.addColorStop(0, '#0a2246');
      glow.addColorStop(0.5, '#030e22');
      glow.addColorStop(1, '#000001');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      if (preset === 'Battery') {
        ribbons(ctx, w, h, t, energy);
      } else if (preset === 'Bars') {
        const count = Math.min(64, Math.floor(w / 7));
        const width = w * 0.94 / count;
        const color = ctx.createLinearGradient(0, h * 0.12, 0, h * 0.88);
        color.addColorStop(0, '#ffb441');
        color.addColorStop(0.27, '#8bff6a');
        color.addColorStop(0.7, '#1be3fc');
        color.addColorStop(1, '#0063f1');
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
          const index = Math.floor(((i+1) / count) ** 2 * 65);
          const level = playing ? spectrum[index] / 255 : 0.1 + 0.47 * Math.abs(Math.sin(i * 1.64) * Math.cos(i * 0.31));
          const top = h * (0.87 - level * 0.74);
          for (let y = h * 0.87; y >= top; y -= 5) ctx.fillRect(w * 0.03 + i * width, y, width - 2, 3.5);
        }
      } else if (preset === 'Scope') {
        ctx.strokeStyle = '#53ffb6';
        ctx.shadowColor = '#00ffaf';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const value = playing ? (samples[i] - 128) / (128 * peak) : 0.45 * Math.sin(i / 22);
          ctx.lineTo(w * i / (samples.length - 1), h * (0.5 + value * 0.32));
        }
        ctx.stroke();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        for (let ring = 0; ring < 32; ring++) {
          ctx.strokeStyle = 'hsla(' + (t * 19 + ring * 5 + 174) + ',95%,60%,0.48)';
          ctx.beginPath();
          const r = radius * (0.21 + energy * 0.075 + 0.05 * Math.sin(t * 2 + ring * 0.22));
          const angle = ring * Math.PI / 16 + t;
          ctx.arc(w / 2 + Math.cos(angle) * radius * 0.12, h / 2 + Math.sin(angle) * radius * 0.12, r, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    const observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame);
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      if (!w || !h) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(w * scale);
      const height = Math.round(h * scale);
      // Freeze the actual last frame on Pause instead of drawing a sample waveform.
      if (!playing && !stopped && lastFrame.current?.preset === preset &&
          lastFrame.current.trackId === trackId && canvas.width === width && canvas.height === height) return;
      lastFrame.current = { preset, trackId };
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      previous = 0;
      draw(performance.now());
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [preset, playing, trackId, stopped]);

  return <canvas ref={canvasRef} aria-label={preset + ' visualization'} />;
}
