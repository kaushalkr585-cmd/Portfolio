import React, { useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { xpSound } from '../lib/sound';
import type { AppId } from '../types/os';

interface MyResumeProps {
  onOpenApp: (appId: AppId) => void;
  onClose: () => void;
}

export const MyResume: React.FC<MyResumeProps> = ({ onOpenApp, onClose }) => {
  const [zoom, setZoom] = useState(100);
  const [openMenu, setOpenMenu] = useState<'file' | 'view' | null>(null);
  const [status, setStatus] = useState('Use Zoom controls or click paper to toggle size');

  const scale = zoom / 100;
  const pageWidth = Math.round(860 * scale);
  const zoomIn = () => setZoom((z) => Math.min(150, z + 15));
  const zoomOut = () => setZoom((z) => Math.max(70, z - 15));

  const linkedin = PORTFOLIO.socials.find((s) => s.label === 'LinkedIn')?.url ?? '#';
  const github = PORTFOLIO.socials.find((s) => s.label === 'GitHub')?.url ?? '#';

  const handleDownload = () => {
    const lines = [
      PORTFOLIO.fullName,
      `${PORTFOLIO.location} | ${PORTFOLIO.phone} | ${PORTFOLIO.email}`,
      `LinkedIn: ${linkedin} | GitHub: ${github}`,
      '',
      'PROFESSIONAL SUMMARY',
      PORTFOLIO.resume.summary,
      '',
      'TECHNICAL SKILLS',
      ...PORTFOLIO.resume.techGroups.map((g) => `${g.label}: ${g.items}`),
      '',
      'PROJECTS',
      ...PORTFOLIO.resume.projects.flatMap((p) => [
        `${p.name} (${p.tech})`,
        ...p.bullets.map((b) => `  • ${b}`),
        '',
      ]),
      'EXPERIENCE',
      ...PORTFOLIO.resume.experience.flatMap((e) => [
        `${e.company} — ${e.role} (${e.location} | ${e.period})`,
        ...e.bullets.map((b) => `  • ${b}`),
        '',
      ]),
      'EDUCATION',
      ...PORTFOLIO.resume.education.map((ed) => `${ed.school} — ${ed.degree} (${ed.location} | ${ed.year})`),
      '',
      'CERTIFICATIONS',
      ...PORTFOLIO.resume.certifications.map((c) => `  • ${c}`),
      '',
      'CREATIVE & EXTRACURRICULAR EXPERIENCE',
      `${PORTFOLIO.resume.creative.title}: ${PORTFOLIO.resume.creative.url}`,
      ...PORTFOLIO.resume.creative.bullets.map((b) => `  • ${b}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${PORTFOLIO.fullName.replace(/\s+/g, '_')}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    xpSound.play('print');
    setStatus('Saved text copy of resume.');
  };

  const handlePrint = () => {
    xpSound.play('print');
    setStatus('Opening print dialog...');
    window.print();
  };

  const headingStyle: React.CSSProperties = {
    margin: `${Math.round(16 * scale)}px 0 ${Math.round(6 * scale)}px`,
    fontSize: 15 * scale,
    fontWeight: 700,
    borderBottom: '1.5px solid #111',
    paddingBottom: 2 * scale,
    color: '#000',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }} onClick={() => setOpenMenu(null)}>
      <div className="xp-menubar" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${openMenu === 'file' ? 'open' : ''}`} onClick={() => setOpenMenu((m) => (m === 'file' ? null : 'file'))}>File</button>
          {openMenu === 'file' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { setOpenMenu(null); handleDownload(); }}>Save Resume (.txt)</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { setOpenMenu(null); handlePrint(); }}>Print...</button>
              <div className="xp-dropdown-sep" />
              <button type="button" className="xp-dropdown-item" onClick={onClose}>Exit</button>
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <button type="button" className={`xp-menu-trigger ${openMenu === 'view' ? 'open' : ''}`} onClick={() => setOpenMenu((m) => (m === 'view' ? null : 'view'))}>View</button>
          {openMenu === 'view' && (
            <div className="xp-dropdown-menu">
              <button type="button" className="xp-dropdown-item" onClick={() => { zoomIn(); setOpenMenu(null); }}>Zoom In (+15%)</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { zoomOut(); setOpenMenu(null); }}>Zoom Out (−15%)</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { setZoom(100); setOpenMenu(null); }}>Actual Size (100%)</button>
              <button type="button" className="xp-dropdown-item" onClick={() => { setZoom(130); setOpenMenu(null); }}>Large View (130%)</button>
            </div>
          )}
        </div>
      </div>

      <div className="xp-toolbar">
        <button type="button" className="xp-tb-action" onClick={zoomOut} title="Zoom Out">
          <span>−</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={() => setZoom((z) => (z === 100 ? 130 : 100))} title="Toggle 100% / 130%">
          <img src="/xp/icons/search.png" alt="" />
          <span>{zoom}%</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={zoomIn} title="Zoom In">
          <span>+</span>
        </button>
        <div className="xp-tb-sep" />
        <button type="button" className="xp-tb-action" onClick={handleDownload}>
          <img src="/xp/icons/floppy.png" alt="" />
          <span>Save</span>
        </button>
        <button type="button" className="xp-tb-action" onClick={handlePrint}>
          <img src="/xp/icons/printer.png" alt="" />
          <span>Print</span>
        </button>
        <div className="xp-tb-sep" />
        <button type="button" className="xp-tb-action" onClick={() => onOpenApp('contact')}>
          <img src="/xp/icons/outlook-express.svg" alt="" />
          <span>Contact Me</span>
        </button>
      </div>

      <div className="xp-resume-scroll" style={{ flex: 1, overflow: 'auto', background: '#7f7f7f', padding: '22px 24px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        <article
          className={`xp-resume-paper${zoom > 100 ? ' zoomed' : ''}`}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) return;
            setZoom((z) => (z >= 130 ? 100 : 130));
          }}
          title="Click empty area to toggle zoom"
          style={{
            width: pageWidth,
            maxWidth: zoom <= 100 ? '100%' : 'none',
            flexShrink: 0,
            boxSizing: 'border-box',
            background: '#ffffff',
            color: '#111111',
            padding: `${Math.round(42 * scale)}px ${Math.round(52 * scale)}px`,
            boxShadow: '0 8px 28px rgba(0,0,0,0.42)',
            transition: 'width 0.16s ease',
            cursor: zoom >= 130 ? 'zoom-out' : 'zoom-in',
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 13 * scale,
            lineHeight: 1.46,
          }}
        >
          {/* Centered PDF-style Header */}
          <header style={{ textAlign: 'center', marginBottom: 14 * scale }}>
            <h1 style={{ margin: 0, fontSize: 30 * scale, fontWeight: 700, letterSpacing: 0.2 }}>
              {PORTFOLIO.fullName}
            </h1>
            <div style={{ marginTop: 4 * scale }}>
              {PORTFOLIO.location} | {PORTFOLIO.phone} |{' '}
              <a href={`mailto:${PORTFOLIO.email}`} style={{ color: '#000', textDecoration: 'none' }}>{PORTFOLIO.email}</a>
            </div>
            <div style={{ marginTop: 3 * scale }}>
              <a href={linkedin} target="_blank" rel="noreferrer" style={{ color: '#000', textDecoration: 'underline' }}>LinkedIn</a>
              {' | '}
              <a href={github} target="_blank" rel="noreferrer" style={{ color: '#000', textDecoration: 'underline' }}>GitHub</a>
            </div>
          </header>

          {/* Professional Summary */}
          <section>
            <h2 style={headingStyle}>Professional Summary</h2>
            <p style={{ margin: 0 }}>{PORTFOLIO.resume.summary}</p>
          </section>

          {/* Technical Skills */}
          <section>
            <h2 style={headingStyle}>Technical Skills</h2>
            {PORTFOLIO.resume.techGroups.map((g) => (
              <div key={g.label} style={{ marginBottom: 1.5 }}>
                <strong>{g.label}:</strong> {g.items}
              </div>
            ))}
          </section>

          {/* Projects */}
          <section>
            <h2 style={headingStyle}>Projects</h2>
            {PORTFOLIO.resume.projects.map((p) => (
              <div key={p.name} style={{ marginBottom: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '2px 8px' }}>
                  <strong>{p.name}</strong>
                  <span style={{ whiteSpace: 'nowrap' }}>
                    {p.liveUrl && (
                      <>
                        <a href={p.liveUrl} target="_blank" rel="noreferrer" style={{ color: '#000', textDecoration: 'underline' }}>Live Demo</a>
                        {' | '}
                      </>
                    )}
                    <a href={p.repoUrl} target="_blank" rel="noreferrer" style={{ color: '#000', textDecoration: 'underline' }}>GitHub</a>
                  </span>
                </div>
                <div style={{ fontStyle: 'italic', marginBottom: 2 }}>{p.tech}</div>
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {p.bullets.map((b, i) => <li key={i} style={{ marginBottom: 1.5 }}>{b}</li>)}
                </ul>
              </div>
            ))}
          </section>

          {/* Experience */}
          <section>
            <h2 style={headingStyle}>Experience</h2>
            {PORTFOLIO.resume.experience.map((exp) => (
              <div key={exp.role} style={{ marginBottom: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2px 8px' }}>
                  <strong>{exp.company}</strong>
                  <span>{exp.location}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2px 8px', fontStyle: 'italic', marginBottom: 2 }}>
                  <span>{exp.role}</span>
                  <span>{exp.period}</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {exp.bullets.map((b, i) => <li key={i} style={{ marginBottom: 1.5 }}>{b}</li>)}
                </ul>
              </div>
            ))}
          </section>

          {/* Education */}
          <section>
            <h2 style={headingStyle}>Education</h2>
            {PORTFOLIO.resume.education.map((ed) => (
              <div key={ed.school}>
                <strong>{ed.school}</strong>
                <div>{ed.degree}</div>
                <div>{ed.location} | {ed.year}</div>
              </div>
            ))}
          </section>

          {/* Certifications */}
          <section>
            <h2 style={headingStyle}>Certifications</h2>
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {PORTFOLIO.resume.certifications.map((c) => <li key={c} style={{ marginBottom: 1 }}>{c}</li>)}
            </ul>
          </section>

          {/* Creative & Extracurricular Experience */}
          <section>
            <h2 style={headingStyle}>Creative &amp; Extracurricular Experience</h2>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 2 }}>
              <a href={PORTFOLIO.resume.creative.url} target="_blank" rel="noreferrer" style={{ color: '#000', textDecoration: 'underline' }}>
                {PORTFOLIO.resume.creative.title}
              </a>
            </div>
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {PORTFOLIO.resume.creative.bullets.map((b) => <li key={b} style={{ marginBottom: 1 }}>{b}</li>)}
            </ul>
          </section>
        </article>
      </div>

      <div className="xp-statusbar">
        <span>{status}</span>
        <span>{zoom}%</span>
      </div>
    </div>
  );
};
