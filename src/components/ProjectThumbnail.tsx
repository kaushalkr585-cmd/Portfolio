import React from 'react';
import type { PortfolioProject } from '../types/os';

interface ProjectThumbnailProps {
  project: PortfolioProject;
  slideIndex?: number;
  large?: boolean;
}

export const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({
  project,
  slideIndex = 0,
  large = false,
}) => {
  const slide = project.slides[slideIndex] ?? project.slides[0];
  const accent = slide?.accent ?? project.primaryColor;
  const scale = large ? 1.35 : 1;

  const baseStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `linear-gradient(135deg, ${project.primaryColor} 0%, ${project.secondaryColor} 100%)`,
    color: '#fff',
    fontFamily: 'Tahoma, sans-serif',
  };

  if (project.mockupKind === 'desktop-os') {
    return (
      <div style={{ ...baseStyle, background: `url('/xp/wallpapers/bliss.jpg') center/cover no-repeat` }}>
        <div style={{ position: 'absolute', left: 10, top: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ width: 12 * scale, height: 12 * scale, background: 'rgba(255,255,255,0.85)', borderRadius: 2 }} />
          ))}
        </div>
        <div style={{ width: '64%', height: '60%', background: '#ece9d8', border: '2px solid #0054e3', borderRadius: '5px 5px 0 0', boxShadow: '0 8px 24px rgba(0,0,0,0.45)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 14 * scale, background: 'linear-gradient(180deg, #0997ff, #0050ee)', padding: '0 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 7 * scale, fontWeight: 700 }}>
            <span>{slide?.label ?? 'Portfolio XP'}</span>
            <span style={{ background: '#dc4a2a', padding: '0 3px', borderRadius: 1 }}>×</span>
          </div>
          <div style={{ flex: 1, padding: 8 * scale, display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 6 * scale, background: '#fff' }}>
            <div style={{ background: 'linear-gradient(180deg, #7ba2e7, #6375d6)', borderRadius: 3 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 * scale }}>
              <div style={{ height: 8 * scale, width: '75%', background: accent, borderRadius: 2 }} />
              <div style={{ height: 5 * scale, width: '100%', background: '#cbd5e1', borderRadius: 2 }} />
              <div style={{ height: 5 * scale, width: '88%', background: '#cbd5e1', borderRadius: 2 }} />
              <div style={{ flex: 1, background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 2 }} />
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 12 * scale, background: 'linear-gradient(180deg, #3168d5, #1941a5)', display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 28 * scale, height: '100%', background: '#389b38', borderRadius: '0 6px 6px 0' }} />
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'synth') {
    return (
      <div style={{ ...baseStyle, background: `linear-gradient(135deg, ${accent} 0%, #c2410c 100%)` }}>
        <div style={{ width: '78%', height: '56%', background: '#18181b', borderRadius: 8, padding: 10 * scale, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', border: '1px solid #3f3f46' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ width: '36%', height: 16 * scale, background: '#09090b', borderRadius: 3, border: '1px solid #27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7 * scale, color: '#fb923c', fontFamily: 'monospace' }}>
              {slide?.label?.toUpperCase() ?? 'FIELD-01'}
            </div>
            <div style={{ display: 'flex', gap: 6 * scale }}>
              {['#3b82f6', '#22c55e', '#f97316', '#f43f5e'].map((c) => (
                <div key={c} style={{ width: 12 * scale, height: 12 * scale, borderRadius: '50%', background: c, border: '2px solid #27272a' }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 3 * scale }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ height: 22 * scale, borderRadius: 3, background: i % 3 === 1 ? '#27272a' : '#e4e4e7' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'scoreboard') {
    return (
      <div style={{ ...baseStyle, background: 'radial-gradient(circle at 20% 20%, #1f2937 0%, #030712 80%)' }}>
        <div style={{ width: '82%', display: 'flex', flexDirection: 'column', gap: 10 * scale }}>
          <div style={{ fontSize: 12 * scale, fontWeight: 800, color: '#facc15', letterSpacing: -0.3 }}>
            Scorebugs That Look Real.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', background: '#111827', border: '1px solid #374151', borderRadius: 6, overflow: 'hidden', boxShadow: '0 8px 20px rgba(0,0,0,0.5)' }}>
            <div style={{ flex: 1, padding: '8px 10px', background: '#1e3a8a', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 11 * scale }}>
              <span>CHT</span><span>21</span>
            </div>
            <div style={{ padding: '8px 10px', background: '#facc15', color: '#111', fontWeight: 800, fontSize: 8 * scale }}>
              Q3 · 08:42
            </div>
            <div style={{ flex: 1, padding: '8px 10px', background: '#991b1b', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 11 * scale }}>
              <span>17</span><span>BRC</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'studio') {
    return (
      <div style={{ ...baseStyle, background: `linear-gradient(135deg, #4338ca 0%, ${accent} 100%)` }}>
        <div style={{ width: '84%', height: '68%', background: '#ffffff', borderRadius: 6, padding: 10 * scale, color: '#111827', boxShadow: '0 12px 28px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 7 * scale, fontWeight: 700, color: '#6b7280' }}>
            <span>NORTHSTAR STUDIO</span>
            <span>● LIVE</span>
          </div>
          <div style={{ fontSize: 18 * scale, fontWeight: 900, letterSpacing: -1, color: '#4338ca', lineHeight: 0.95 }}>
            MAKE BOLD<br />SYSTEMS.
          </div>
          <div style={{ display: 'flex', gap: 5 * scale }}>
            <span style={{ padding: '2px 6px', borderRadius: 99, background: '#e0e7ff', color: '#3730a3', fontSize: 6.5 * scale, fontWeight: 700 }}>Branding</span>
            <span style={{ padding: '2px 6px', borderRadius: 99, background: '#dcfce7', color: '#166534', fontSize: 6.5 * scale, fontWeight: 700 }}>Interactive</span>
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'ecommerce') {
    return (
      <div style={{ ...baseStyle, background: 'linear-gradient(180deg, #fce7f3 0%, #e0f2fe 100%)', color: '#111' }}>
        <div style={{ width: '82%', height: '72%', background: '#fff', borderRadius: 8, border: '2px solid #f472b6', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 22px rgba(236,72,153,0.2)' }}>
          <div style={{ height: 14 * scale, background: '#f472b6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', fontSize: 6.5 * scale, fontWeight: 800, color: '#111' }}>
            <span>SIDELINE</span>
            <span>BAG · 01</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 * scale, padding: 8 }}>
            <div style={{ width: 52 * scale, height: 32 * scale, borderRadius: 8, background: 'linear-gradient(135deg, #bae6fd, #38bdf8)', border: '2px solid #0284c7' }} />
            <div style={{ fontSize: 9 * scale, fontWeight: 900, letterSpacing: 0.4 }}>BUILT LIKE GEAR.</div>
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'dashboard') {
    return (
      <div style={{ ...baseStyle, background: '#0f172a' }}>
        <div style={{ width: '84%', height: '72%', background: '#111827', borderRadius: 8, border: '1px solid #334155', padding: 8 * scale, display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 8 * scale }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 * scale }}>
            <div style={{ fontSize: 8 * scale, fontWeight: 800, color: '#34d399' }}>WaveDeck</div>
            <div style={{ height: 6 * scale, width: '90%', background: '#065f46', borderRadius: 2 }} />
            <div style={{ height: 6 * scale, width: '70%', background: '#1f2937', borderRadius: 2 }} />
            <div style={{ flex: 1, border: '1px dashed #334155', borderRadius: 4 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 * scale }}>
            {['#22c55e', '#3b82f6', '#f59e0b', '#a855f7'].map((c) => (
              <div key={c} style={{ background: '#1e293b', borderRadius: 4, borderTop: `3px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '50%', height: '55%', background: c, opacity: 0.35, borderRadius: 3 }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupKind === 'mobile') {
    return (
      <div style={{ ...baseStyle, background: 'linear-gradient(135deg, #c4b5fd 0%, #6d28d9 100%)' }}>
        <div style={{ width: 66 * scale, height: 108 * scale, borderRadius: 12, background: '#1e1b4b', border: '3px solid #ddd6fe', padding: 6 * scale, display: 'flex', flexDirection: 'column', gap: 5 * scale, boxShadow: '0 14px 26px rgba(0,0,0,0.4)' }}>
          <div style={{ flex: 1, background: '#ede9fe', borderRadius: 4, color: '#3b0764', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 6.5 * scale, fontWeight: 800, gap: 2 }}>
            <span>COOKIES</span>
            <span style={{ background: '#7c3aed', color: '#fff', padding: '1px 5px', borderRadius: 3 }}>ACCEPT</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ height: 6 * scale, borderRadius: 2, background: '#a78bfa' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...baseStyle, background: `linear-gradient(135deg, #0f172a 0%, ${accent} 100%)` }}>
      <div style={{ width: '80%', height: '68%', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, background: 'rgba(15,23,42,0.75)', padding: 10 * scale, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 8 * scale, fontWeight: 700, color: '#38bdf8' }}>NIGHTLINE // {slide?.label?.toUpperCase()}</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3 * scale, height: 36 * scale }}>
          {[35, 68, 52, 90, 44, 78, 62, 96, 48, 72, 55, 84].map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${h}%`, background: i % 2 === 0 ? '#38bdf8' : '#818cf8', borderRadius: '2px 2px 0 0' }} />
          ))}
        </div>
      </div>
    </div>
  );
};
