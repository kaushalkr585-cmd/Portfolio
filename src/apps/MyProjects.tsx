import React, { useState } from 'react';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { APP_REGISTRY } from '../data/apps';
import { AppMenu } from '../components/AppMenu';
import { xpSound } from '../lib/sound';
import type { PortfolioProject, ProjectComment } from '../types/os';
import { ProjectThumbnail } from '../components/ProjectThumbnail';
import { UserAvatarSvg } from '../components/XpFlag';

const CATEGORIES: Array<'All' | PortfolioProject['category']> = ['All', 'Apps', 'Websites'];
const COMMENTS_KEY = 'portfolio_xp_comments_v1';

function loadComments(): Record<string, ProjectComment[]> {
  try {
    const raw = localStorage.getItem(COMMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const seed: Record<string, ProjectComment[]> = {};
  PORTFOLIO_PROJECTS.forEach((p) => (seed[p.slug] = p.seedComments));
  return seed;
}

export const MyProjects: React.FC<{ initialSlug?: string; onClose: () => void }> = ({ initialSlug, onClose }) => {
  const [history, setHistory] = useState(initialSlug ? ['', initialSlug] : ['']);
  const [histIdx, setHistIdx] = useState(initialSlug ? 1 : 0);
  const [category, setCategory] = useState<'All' | PortfolioProject['category']>('All');
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, ProjectComment[]>>(loadComments);

  const activeProject = PORTFOLIO_PROJECTS.find(p => p.slug === history[histIdx]);

  function visit(index: number) {
    setHistIdx(index);
    setSlideIdx(0);
    setSearch('');
    setShowSuggestions(false);
    xpSound.play('menu', 0.4);
  }

  function openProject(slug: string) {
    if (slug === history[histIdx]) return visit(histIdx);
    setHistory([...history.slice(0, histIdx + 1), slug]);
    visit(histIdx + 1);
  }

  function home() {
    setCategory('All');
    openProject('');
  }

  const filteredSuggestions = search.trim()
    ? PORTFOLIO_PROJECTS.filter(
        (p) =>
          p.title.toLowerCase().includes(search.trim().toLowerCase()) ||
          search.toLowerCase().includes(p.slug) ||
          p.category.toLowerCase().includes(search.toLowerCase()) ||
          p.tech.some((t) => t.toLowerCase().includes(search.toLowerCase())),
      )
    : [];

  const saveComments = (next: Record<string, ProjectComment[]>) => {
    setCommentsMap(next);
    try {
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !commentText.trim()) return;
    const entry: ProjectComment = {
      id: `c-${Date.now()}`,
      author: 'Visitor',
      text: commentText.trim(),
      time: 'Just now',
      likes: 0,
      liked: false,
    };
    const next = {
      ...commentsMap,
      [activeProject.slug]: [entry, ...(commentsMap[activeProject.slug] ?? [])],
    };
    saveComments(next);
    setCommentText('');
    xpSound.play('ding', 0.4);
  };

  const toggleLike = (slug: string, id: string) => {
    const list = (commentsMap[slug] ?? []).map((c) =>
      c.id === id ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 } : c,
    );
    saveComments({ ...commentsMap, [slug]: list });
  };

  const bg = dark ? '#0f0f0f' : '#ffffff';
  const fg = dark ? '#f1f5f9' : '#111827';
  const muted = dark ? '#9ca3af' : '#6b7280';
  const border = dark ? '#27272a' : '#e5e7eb';
  const chipBg = dark ? '#27272a' : '#f3f4f6';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <AppMenu menus={{
        File: [{ label: 'All Projects', run: home }, { label: 'Exit', run: onClose }],
        View: [
          { label: 'Previous view', run: histIdx > 0 ? () => visit(histIdx - 1) : undefined },
          { label: 'Next view', run: histIdx < history.length - 1 ? () => visit(histIdx + 1) : undefined },
          { label: 'Dark mode', checked: dark, run: () => setDark(!dark) },
        ],
        Projects: PORTFOLIO_PROJECTS.map(p => ({ label: p.title.split(' — ')[0], run: () => openProject(p.slug) })),
      }} />
      <div className="xp-project-web" style={{ flex: 1, minHeight: 0, overflow: 'auto', background: bg, color: fg, display: 'flex', flexDirection: 'column', fontFamily: 'XP Emoticons, Inter, Arial, sans-serif' }}>
        {/* Header */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderBottom: `1px solid ${border}`, gap: 14, position: 'sticky', top: 0, background: bg, zIndex: 20 }}>
          <button
            type="button"
            onClick={home}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: fg, padding: 0, fontWeight: 900, fontSize: 18, letterSpacing: -0.6 }}
          >
            <img width="32" height="32" src={APP_REGISTRY.projects.icon} alt="" />
            <span style={{ whiteSpace: 'nowrap' }}>My Projects</span>
          </button>

          <form style={{ position: 'relative', flex: '1 1 190px', minWidth: 0, maxWidth: 420 }}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setShowSuggestions(false); }}
            onSubmit={e => {
              e.preventDefault();
              if (filteredSuggestions.length === 1) openProject(filteredSuggestions[0].slug);
              else setShowSuggestions(true);
            }}>
            <div style={{ display: 'flex', border: `1px solid ${dark ? '#3f3f46' : '#d1d5db'}`, borderRadius: 999, overflow: 'hidden', background: dark ? '#18181b' : '#f9fafb' }}>
              <input
                id="myprojects-search"
                name="myprojects-search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search projects or tech..."
                style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', padding: '6px 14px', background: 'transparent', color: fg, fontSize: 12 }}
              />
              <button type="submit" aria-label="Search projects" style={{ border: 'none', background: chipBg, color: fg, padding: '0 14px', fontSize: 14 }}>
                🔍
              </button>
            </div>
            {showSuggestions && search.trim() && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: '110%', background: bg, border: `1px solid ${border}`, borderRadius: 10, boxShadow: '0 8px 20px rgba(0,0,0,0.2)', overflow: 'hidden', zIndex: 40 }}>
                {filteredSuggestions.length === 0 ? (
                  <div style={{ padding: '10px 14px', fontSize: 12, color: muted }}>No matching projects</div>
                ) : (
                  filteredSuggestions.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => { openProject(p.slug); setSearch(''); }}
                      style={{ width: '100%', padding: '8px 14px', background: 'none', border: 'none', color: fg, display: 'flex', justifyContent: 'space-between', fontSize: 12, textAlign: 'left' }}
                    >
                      <strong>{p.title}</strong>
                      <span style={{ color: muted }}>{p.category}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </form>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {PORTFOLIO.socials.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer" title={s.label}>
                <img width="22" height="22" src={s.icon} alt={s.label} />
              </a>
            ))}
          </div>
        </header>

        <nav aria-label="Project gallery" style={{ display: 'flex', alignItems: 'center', padding: '8px 18px', gap: 5, borderBottom: '1px solid ' + border }}>
          {activeProject && <button className="xp-btn" onClick={() => visit(Math.max(0, histIdx - 1))}>‹ Back</button>}
          {CATEGORIES.map(cat => {
            const active = !activeProject && cat === category;
            return <button key={cat} aria-pressed={active}
              onClick={() => { setCategory(cat); if (activeProject) openProject(''); }}
              style={{ background: active ? '#2459af' : chipBg, color: active ? 'white' : fg, border: 'none', padding: '6px 14px', borderRadius: 5, fontSize: 12 }}>
              {cat}
            </button>;
          })}
          <button className="xp-btn" style={{ marginLeft: 'auto' }} onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
        </nav>
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          {!activeProject ? (
            <div style={{ flex: 1, padding: 18, overflowY: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 18 }}>
                {PORTFOLIO_PROJECTS.filter(proj => category === 'All' || proj.category === category).map(proj => {
                  const videoCount = proj.slides.filter((s) => Boolean(s.videoUrl)).length;
                  const shotCount = proj.slides.length - videoCount;
                  const badgeText = videoCount > 0 ? `${videoCount} Video · ${shotCount} Shots` : `${proj.slides.length} Items`;
                  return (
                    <button
                      key={proj.slug}
                      type="button"
                      onClick={() => openProject(proj.slug)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        color: fg,
                        alignSelf: 'start',
                      }}
                    >
                      <div style={{ aspectRatio: '16/9', borderRadius: 10, overflow: 'hidden', position: 'relative', border: `1px solid ${border}`, background: '#0b0d12' }}>
                        {proj.thumbnailUrl ? (
                          <img src={proj.thumbnailUrl} alt={proj.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        ) : (
                          <ProjectThumbnail project={proj} />
                        )}
                        {proj.demoVideoUrl && (
                          <span style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(220,38,38,0.92)', color: '#fff', padding: '2px 7px', borderRadius: 4, fontSize: 10, fontWeight: 800, letterSpacing: 0.3, boxShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                            ▶ DEMO
                          </span>
                        )}
                        <span style={{ position: 'absolute', bottom: 6, right: 6, background: 'rgba(0,0,0,0.78)', color: '#fff', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>
                          {badgeText}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'flex-start' }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: `1px solid ${border}` }}>
                          <UserAvatarSvg size={28} variant="primary" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{proj.title}</div>
                          <div style={{ color: muted, fontSize: 11 }}>{proj.views} · {proj.date}</div>
                        </div>
                      </div>
                      <p style={{ color: muted, fontSize: 12, lineHeight: 1.5, margin: '12px 0 8px' }}>{proj.brief}</p>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {proj.tech.slice(0, 4).map(tech => <span key={tech} style={{ background: chipBg, padding: '3px 6px', borderRadius: 3 }}>{tech}</span>)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (() => {
            const activeSlide = activeProject.slides[slideIdx] ?? activeProject.slides[0];
            return (
            <div key={activeProject.slug} className="xp-project-detail" style={{ flex: 1, padding: 18, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 230px', gap: 18 }}>
              <div>
                {/* Media Viewer (Demo Video or Screenshot) */}
                <div style={{ aspectRatio: '16/9', borderRadius: 12, overflow: 'hidden', position: 'relative', border: `1px solid ${border}`, background: '#0b0d12' }}>
                  {activeSlide?.videoUrl ? (
                    <video
                      key={activeSlide.videoUrl}
                      src={activeSlide.videoUrl}
                      poster={activeSlide.imageUrl}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', background: '#000' }}
                    />
                  ) : activeSlide?.imageUrl ? (
                    <img
                      src={activeSlide.imageUrl}
                      alt={`${activeProject.title} — ${activeSlide.label}`}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', background: '#0b0d12' }}
                    />
                  ) : (
                    <ProjectThumbnail project={activeProject} slideIndex={slideIdx} large />
                  )}
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() => setSlideIdx((i) => (i - 1 + activeProject.slides.length) % activeProject.slides.length)}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 16, zIndex: 5 }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => setSlideIdx((i) => (i + 1) % activeProject.slides.length)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 16, zIndex: 5 }}
                  >
                    ›
                  </button>
                </div>

                {/* Caption bar below viewer so native video controls remain unobstructed */}
                {activeSlide && (
                  <div style={{ marginTop: 8, fontSize: 11.5, lineHeight: 1.4, color: muted }}>
                    <strong style={{ color: fg }}>{activeSlide.videoUrl ? '▶ ' : ''}{activeSlide.label}:</strong> {activeSlide.caption}
                  </div>
                )}

                {/* Thumbnail Strip */}
                <div className="xp-project-thumbs" style={{ display: 'flex', gap: 8, marginTop: 10, overflowX: 'auto', paddingBottom: 4 }}>
                  {activeProject.slides.map((s, i) => {
                    const selected = i === slideIdx;
                    return (
                      <button
                        key={`${activeProject.slug}-thumb-${i}`}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        title={s.label}
                        style={{
                          width: 96,
                          height: 54,
                          borderRadius: 6,
                          padding: 0,
                          overflow: 'hidden',
                          position: 'relative',
                          flexShrink: 0,
                          border: selected ? '2px solid #ef4444' : `1px solid ${border}`,
                          background: '#0b0d12',
                          opacity: selected ? 1 : 0.72,
                        }}
                      >
                        {s.imageUrl ? (
                          <img src={s.imageUrl} alt={s.label} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        ) : (
                          <ProjectThumbnail project={activeProject} slideIndex={i} />
                        )}
                        {s.videoUrl && (
                          <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.38)', color: '#fff', fontSize: 13, fontWeight: 900 }}>
                            ▶
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 19 }}>{activeProject.title}</h2>
                    <div style={{ color: muted, fontSize: 12 }}>{activeProject.views} · {activeProject.date} · {activeProject.role}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {activeProject.slides.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        style={{ width: 9, height: 9, borderRadius: '50%', border: 'none', padding: 0, background: i === slideIdx ? '#ef4444' : muted }}
                        aria-label={`Slide ${i + 1}`}
                      />
                    ))}
                    <span style={{ marginLeft: 8, background: '#ef4444', color: '#fff', borderRadius: 99, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>{activeProject.category}</span>
                  </div>
                </div>

                <div style={{ marginTop: 14, background: chipBg, borderRadius: 10, padding: 14, fontSize: 12.5, lineHeight: 1.55 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Brief</div>
                  <div style={{ marginBottom: 10 }}>{activeProject.brief}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Overview</div>
                  <div style={{ marginBottom: 10 }}>{activeProject.overview}</div>
                  <ul style={{ margin: '0 0 10px', paddingLeft: 18 }}>
                    {activeProject.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {activeProject.tech.map((t) => (
                      <span key={t} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 99, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>{t}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                    <a href={activeProject.liveUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 700, fontSize: 12 }}>Live Demo ↗</a>
                    <a href={activeProject.repoUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 700, fontSize: 12 }}>
                      {activeProject.repoUrl.includes('instagram.com') ? 'Instagram ↗' : 'Source Code ↗'}
                    </a>
                  </div>
                </div>

                {/* Persistent Mock Comments */}
                <section style={{ marginTop: 18 }}>
                  <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>{(commentsMap[activeProject.slug] ?? []).length} Comments</h3>
                  <form onSubmit={submitComment} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                    <input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment (saved locally in browser)..."
                      style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: `1px solid ${border}`, background: bg, color: fg, fontSize: 12 }}
                    />
                    <button type="submit" disabled={!commentText.trim()} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: 12 }}>
                      Comment
                    </button>
                  </form>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(commentsMap[activeProject.slug] ?? []).map((c) => (
                      <div key={c.id} style={{ borderBottom: `1px solid ${border}`, paddingBottom: 8 }}>
                        <div style={{ fontSize: 11 }}><strong>{c.author}</strong> <span style={{ color: muted }}>· {c.time}</span></div>
                        <div style={{ fontSize: 12, margin: '4px 0' }}>{c.text}</div>
                        <button
                          type="button"
                          onClick={() => toggleLike(activeProject.slug, c.id)}
                          style={{ background: 'none', border: 'none', color: c.liked ? '#ef4444' : muted, fontSize: 11, padding: 0 }}
                        >
                          {c.liked ? '♥' : '♡'} {c.likes}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Suggested Rail */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: 12 }}>
                  <span>More Projects</span>
                  <button
                    type="button"
                    onClick={() => {
                      const i = PORTFOLIO_PROJECTS.findIndex((p) => p.slug === activeProject.slug);
                      openProject(PORTFOLIO_PROJECTS[(i + 1) % PORTFOLIO_PROJECTS.length].slug);
                    }}
                    style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 11, fontWeight: 700 }}
                  >
                    Next ›
                  </button>
                </div>
                {PORTFOLIO_PROJECTS.filter((p) => p.slug !== activeProject.slug).map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => openProject(p.slug)}
                    style={{ display: 'flex', gap: 8, background: 'none', border: 'none', padding: 0, textAlign: 'left', color: fg }}
                  >
                    <div style={{ width: 96, height: 54, borderRadius: 6, overflow: 'hidden', flexShrink: 0, border: `1px solid ${border}`, position: 'relative', background: '#0b0d12' }}>
                      {p.thumbnailUrl ? (
                        <img src={p.thumbnailUrl} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <div style={{ width: 220, height: 138, transform: 'scale(0.436)', transformOrigin: 'top left', pointerEvents: 'none' }}>
                          <ProjectThumbnail project={p} />
                        </div>
                      )}
                      {p.demoVideoUrl && (
                        <span style={{ position: 'absolute', bottom: 3, right: 3, background: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 8, padding: '1px 4px', borderRadius: 3, fontWeight: 800 }}>
                          ▶
                        </span>
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 11 }}>{p.title}</div>
                      <div style={{ color: muted, fontSize: 10 }}>{p.category} · {p.date}</div>
                    </div>
                  </button>
                ))}
              </aside>
            </div>
            );
          })()}
        </div>
      </div>

      <div className="xp-statusbar">
        <span>Project gallery</span>
        <span>{activeProject ? activeProject.title : category === 'All' ? `${PORTFOLIO_PROJECTS.length} projects` : `${PORTFOLIO_PROJECTS.filter((p) => p.category === category).length} of ${PORTFOLIO_PROJECTS.length} projects (${category})`}</span>
      </div>
    </div>
  );
};
