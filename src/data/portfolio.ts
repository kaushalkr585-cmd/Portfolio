import type { PortfolioProject, RecycleItem } from '../types/os.js';

/**
 * SINGLE-FILE PORTFOLIO CONFIGURATION
 * Customize your name, bio, socials, resume, projects, and tools here.
 */
const fullName = 'Kaushal Kumar';
const firstName = fullName.split(' ')[0];

export const PORTFOLIO = {
  brandName: fullName.replaceAll(' ', ''),
  osLabel: fullName.replaceAll(' ', '') + ' XP',
  version: 'XP SP3 — Portfolio Edition 2.0',
  fullName,
  role: 'Developer & Creator',
  location: 'Ranchi, Jharkhand',
  phone: '+91-6203077667',
  email: 'kaushalkr.585@gmail.com',
  website: 'https://www.ragvion.in',
  availability: 'Available for AI & Backend Roles',
  taglineLine1: "After you log on, the system's yours to explore.",
  taglineLine2: 'Every detail has been designed with a purpose.',
  welcomeTitle: `Welcome to ${firstName}’s portfolio`,
  welcomeBody: 'Open My Projects to explore Ragvion & Nexarion, or My Resume for the full CV.',
  bioParagraphs: [
    {
      badge: '👋',
      title: '01. A little about me',
      text: "I'm Kaushal Kumar, a Computer Science graduate who enjoys building things, experimenting with technology, and figuring out how ideas turn into real products. I'm particularly interested in AI engineering and backend development, with Python being my primary language.",
    },
    {
      badge: '🤖',
      title: '02. What I build',
      text: "I like working on systems that solve interesting technical problems. I've independently built **Ragvion**, a multi-tenant RAG platform, and **Nexarion**, a multi-agent code review system. Both projects reflect my interest in exploring AI beyond simple API integrations — from retrieval pipelines and evaluation to agent orchestration and backend architecture.",
    },
    {
      badge: '🎬',
      title: '03. Beyond engineering',
      text: "Not everything happens in a code editor. I also spend time editing videos and creating motion graphics using Adobe After Effects and Premiere Pro. I enjoy the creative process just as much as the technical one, especially experimenting with visuals, timing, and movement. It's a different way of turning ideas into something tangible.",
    },
  ],
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/mystry.editz/', icon: '/xp/icons/instagram-xp.png' },
    { label: 'GitHub', url: 'https://github.com/kaushalkr585-cmd', icon: '/xp/icons/github.svg' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/kaushal-kumar-746359455/', icon: '/xp/icons/linkedin.svg' },
    { label: 'Editing Portfolio', url: 'https://editing-portfolio-client.vercel.app/', icon: '/xp/icons/video.png' },
  ],
  skills: [
    { label: 'Python & FastAPI', icon: '/xp/icons/brands/python.svg' },
    { label: 'RAG & LangGraph', icon: '/xp/icons/brands/langchain.svg' },
    { label: 'Multi-Agent Systems', icon: '/xp/icons/brands/langgraph.svg' },
    { label: 'Qdrant / BM25 / RAGAS', icon: '/xp/icons/brands/qdrant.svg' },
    { label: 'TypeScript & React / Next.js', icon: '/xp/icons/brands/typescript.svg' },
    { label: 'PostgreSQL & SQL', icon: '/xp/icons/brands/postgresql.svg' },
    { label: 'OpenCV & Deep Learning', icon: '/xp/icons/brands/opencv.svg' },
  ],
  software: [
    { label: 'Python / FastAPI / Pytest', icon: '/xp/icons/brands/fastapi.svg' },
    { label: 'LangGraph & Qdrant', icon: '/xp/icons/brands/qdrant.svg' },
    { label: 'Docker & Git', icon: '/xp/icons/brands/docker.svg' },
    { label: 'PostgreSQL & MySQL', icon: '/xp/icons/brands/mysql.svg' },
    { label: 'Next.js / React / Tailwind', icon: '/xp/icons/brands/react.svg' },
    { label: 'Adobe Premiere Pro', icon: '/xp/icons/brands/premierepro.svg' },
    { label: 'Adobe After Effects', icon: '/xp/icons/brands/aftereffects.svg' },
  ],
  // Shown in Start Menu -> Recently Used / tools list
  toolsMenu: [
    'Python',
    'FastAPI',
    'LangGraph',
    'Qdrant',
    'PostgreSQL',
    'Docker',
    'TypeScript',
    'React & Next.js',
    'Pytest',
    'OpenCV',
    'Adobe Premiere Pro',
    'Adobe After Effects',
  ],
  resume: {
    summary:
      'Computer Science graduate with experience building backend applications using Python and FastAPI. Developed projects involving RAG-based systems, LLM integration, and multi-agent code review. Worked with tools like LangGraph, Qdrant, PostgreSQL, and Docker, with a focus on building practical AI applications and reliable backend systems.',
    techGroups: [
      { label: 'Languages', items: 'Python, TypeScript, SQL' },
      { label: 'AI / ML', items: 'Machine Learning, RAG, LangGraph, Multi-Agent Systems, RAGAS, OpenCV' },
      { label: 'Retrieval', items: 'Qdrant, FastEmbed, BM25, Hybrid Search, Reciprocal Rank Fusion, Cross-Encoder Reranking' },
      { label: 'Backend', items: 'FastAPI, REST APIs, SSE, SQLAlchemy, Pydantic, PostgreSQL' },
      { label: 'Frontend & Tools', items: 'Next.js, React.js, Tailwind CSS, Docker, Pytest, Git' },
    ],
    projects: [
      {
        name: 'Ragvion - Multi-Tenant RAG Platform',
        tech: 'Python, FastAPI, LangGraph, Qdrant, BM25, Groq, PostgreSQL, Docker',
        liveUrl: 'https://www.ragvion.in',
        repoUrl: 'https://github.com/kaushalkr585-cmd',
        bullets: [
          'Built a multi-tenant RAG platform with JWT/Google OAuth2, workspace isolation, Google Drive, GitHub, Notion, and web crawling integrations; supported 6 document formats and 4 chunking strategies.',
          'Combined dense retrieval, BM25, reciprocal rank fusion, and cross-encoder reranking, increasing context recall from 81.7% to 95.0% on a 30-sample evaluation.',
          'Implemented a 10-node LangGraph workflow with SSE streaming, query transformation, relevance gating, grounded generation, inline citations, and prompt-injection defenses.',
          'Added asynchronous RAGAS evaluation and trace-based observability across 4 retrieval strategies and 5 metrics; reached a 90.0% evaluation pass rate (0.952 score) with 175 passing Pytest checks.',
        ],
      },
      {
        name: 'Nexarion - Multi-Agent Code Review Platform',
        tech: 'Python, FastAPI, React, TypeScript, NVIDIA Nemotron, PostgreSQL',
        liveUrl: 'https://nexarion-4yio.onrender.com/',
        repoUrl: 'https://github.com/kaushalkr585-cmd',
        bullets: [
          'Designed a centralized orchestration engine coordinating seven specialized agents for security, code quality, performance, documentation, and test analysis.',
          'Tested the GitHub-integrated pipeline on 7 PRs; manually confirmed 18 of 22 findings as valid in one PR review.',
          'Introduced diff-aware analysis with changed-line mapping, AST-based semantic caching, duplicate suppression, and severity prioritization to focus reviews on actionable findings.',
          'Built parallel dispatch with FastAPI APIs and PostgreSQL persistence so independent agent analyses run concurrently and findings remain available for follow-up.',
        ],
      },
    ],
    experience: [
      {
        role: 'Data Analyst Intern',
        company: 'Rashtriya Ispat Nigam Limited (RINL) – Vizag Steel Plant',
        location: 'Vizag, India',
        period: 'May 2025 – June 2025',
        bullets: [
          'Analyzed monthly raw material consumption across 4 MySQL tables using joins, filters, and aggregations; delivered a final inventory analysis report with charts, graphs, and observations.',
        ],
      },
      {
        role: 'Computer Vision and Machine Learning Intern',
        company: 'NIST University',
        location: 'Brahmapur, Odisha',
        period: 'July 2024 – August 2024',
        bullets: [
          'Processed 5,000 images using Python and OpenCV for image preprocessing and computer vision workflows.',
          'Trained and evaluated a CNN-based image classification model, achieving 87% validation accuracy.',
        ],
      },
    ],
    independentProjects: [
      {
        name: 'Ragvion - Multi-Tenant RAG Platform',
        desc: 'JWT/Google OAuth2, hybrid dense+BM25+RRF+cross-encoder retrieval (81.7% → 95.0% recall), 10-node LangGraph workflow, and RAGAS eval (0.952 score, 175 passing Pytest checks).',
      },
      {
        name: 'Nexarion - Multi-Agent Code Review Platform',
        desc: 'Seven specialized AI review agents with AST-based semantic caching, diff-aware analysis, and parallel FastAPI/PostgreSQL orchestration.',
      },
    ],
    education: [
      {
        degree: 'B.Tech in Computer Science and Engineering | CGPA: 7.8/10',
        school: 'NIST University',
        location: 'Brahmapur, Odisha',
        year: 'Nov 2022 – Apr 2026',
      },
    ],
    certifications: [
      'Apna College Prime – AI/ML Program (March 2026 – October 2026)',
      'Claude Academy – Claude Code 101 (Completed: 23 September 2026)',
      'Kaggle – Intro to Deep Learning (September 2026)',
    ],
    creative: {
      title: 'Video Editing Portfolio',
      url: 'https://editing-portfolio-client.vercel.app/',
      bullets: [
        'Edit independent video projects using Adobe Premiere Pro.',
        'Create motion graphics using Adobe After Effects.',
        'Combine edited footage and animated graphics into finished videos.',
      ],
    },
  },
};

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'ragvion',
    title: 'Ragvion — Multi-Tenant RAG Platform',
    category: 'Apps',
    views: 'Live Demo',
    date: '2026',
    year: '2026',
    role: 'Backend & AI/ML Architecture',
    brief: 'Multi-tenant Retrieval-Augmented Generation platform with hybrid retrieval, 10-node LangGraph workflow, and trace-based RAGAS evaluation.',
    overview:
      'Built with JWT/Google OAuth2, workspace isolation, Google Drive, GitHub, Notion, and web crawling integrations supporting 6 document formats and 4 chunking strategies. Combines dense retrieval, BM25, reciprocal rank fusion, and cross-encoder reranking—raising context recall from 81.7% to 95.0% on a 30-sample evaluation with a 90.0% RAGAS pass rate (0.952 score) and 175 passing Pytest checks.',
    tech: ['Python', 'FastAPI', 'LangGraph', 'Qdrant', 'BM25', 'Groq', 'PostgreSQL', 'Docker'],
    highlights: [
      'Context recall improved from 81.7% to 95.0% via dense + BM25 + RRF + cross-encoder reranking',
      '10-node LangGraph workflow with SSE streaming, relevance gating, inline citations & prompt-injection defenses',
      'Asynchronous RAGAS evaluation (0.952 score, 90.0% pass rate) & 175 passing Pytest checks',
    ],
    liveUrl: 'https://ragvion.in/',
    repoUrl: 'https://github.com/kaushalkr585-cmd',
    primaryColor: '#0f172a',
    secondaryColor: '#2563eb',
    mockupKind: 'dashboard',
    thumbnailUrl: '/projects/ragvion/hero.webp',
    demoVideoUrl: '/projects/ragvion/demo.mp4',
    slides: [
      {
        label: 'Live Demo Walkthrough',
        caption: 'Recorded walkthrough navigating Documents, Eval & Traces, and streaming a hybrid-search answer.',
        variant: 'hero',
        accent: '#2563eb',
        imageUrl: '/projects/ragvion/hero.webp',
        videoUrl: '/projects/ragvion/demo.mp4',
      },
      {
        label: 'Chat Workspace',
        caption: 'Clean dark workspace with guest session access, Tune controls, and RAG starter prompts.',
        variant: 'hero',
        accent: '#2563eb',
        imageUrl: '/projects/ragvion/hero.webp',
      },
      {
        label: 'Documents & Knowledge Base',
        caption: 'Upload PDF, DOCX, CSV, XLSX, TXT, or MD files with per-session isolation and Google Drive sync.',
        variant: 'ui',
        accent: '#059669',
        imageUrl: '/projects/ragvion/documents.webp',
      },
      {
        label: 'Evaluation & Observability',
        caption: 'RAGAS strategy evaluation matrix comparing Dense, BM25, Hybrid, and Hybrid+Rerank with live trace waterfall.',
        variant: 'code',
        accent: '#0ea5e9',
        imageUrl: '/projects/ragvion/eval.webp',
      },
      {
        label: 'Streaming Answer',
        caption: 'Real-time streamed response explaining hybrid retrieval with structured markdown tables and Trace inspection.',
        variant: 'detail',
        accent: '#3b82f6',
        imageUrl: '/projects/ragvion/chat.webp',
      },
    ],
    seedComments: [],
  },
  {
    slug: 'nexarion',
    title: 'Nexarion — Multi-Agent Code Review',
    category: 'Apps',
    views: 'Live Demo',
    date: '2026',
    year: '2026',
    role: 'AI Orchestration & Full-Stack Engineering',
    brief: 'Centralized orchestration engine coordinating seven specialized agents for security, code quality, performance, docs, and test review.',
    overview:
      'GitHub-integrated multi-agent PR review pipeline tested across 7 PRs (18 of 22 findings manually confirmed valid in one PR review). Features diff-aware changed-line mapping, AST-based semantic caching, duplicate suppression, severity prioritization, and parallel FastAPI/PostgreSQL dispatch.',
    tech: ['Python', 'FastAPI', 'React', 'TypeScript', 'NVIDIA Nemotron', 'PostgreSQL'],
    highlights: [
      '7 specialized review agents dispatched in parallel with PostgreSQL persistence',
      'Diff-aware changed-line mapping, AST-based semantic caching & duplicate suppression',
      'Tested on 7 real PRs; 18 of 22 findings manually confirmed valid in one review',
    ],
    liveUrl: 'https://nexarion-4yio.onrender.com/',
    repoUrl: 'https://github.com/kaushalkr585-cmd',
    primaryColor: '#312e81',
    secondaryColor: '#06b6d4',
    mockupKind: 'player',
    thumbnailUrl: '/projects/nexarion/hero.webp',
    demoVideoUrl: '/projects/nexarion/demo.mp4',
    slides: [
      {
        label: 'Live Demo Walkthrough',
        caption: 'Recorded tour through AI Assistant, Overview, Specialized Agents, Pull Requests, and Review History.',
        variant: 'hero',
        accent: '#4f46e5',
        imageUrl: '/projects/nexarion/hero.webp',
        videoUrl: '/projects/nexarion/demo.mp4',
      },
      {
        label: 'AI Code Review Workspace',
        caption: 'Unified chat and review shell with quick actions for PR reviews, code diffs, agents, and history.',
        variant: 'hero',
        accent: '#4f46e5',
        imageUrl: '/projects/nexarion/hero.webp',
      },
      {
        label: 'Specialized AI Review Agents',
        caption: 'Configurable Security (Bandit + SAST), Code Quality (Ruff), Performance (AST Metrics), and Documentation agents.',
        variant: 'ui',
        accent: '#0891b2',
        imageUrl: '/projects/nexarion/agents.webp',
      },
      {
        label: 'GitHub Pull Requests',
        caption: 'Connect GitHub repositories to fetch real pull requests and run automated multi-agent reviews.',
        variant: 'detail',
        accent: '#06b6d4',
        imageUrl: '/projects/nexarion/prs.webp',
      },
      {
        label: 'Review History & Audits',
        caption: 'Persisted execution audits and findings history across repositories with quick New Review launch.',
        variant: 'code',
        accent: '#6366f1',
        imageUrl: '/projects/nexarion/history.webp',
      },
    ],
    seedComments: [],
  },
  {
    slug: 'editing-portfolio',
    title: 'Video Editing & Motion Portfolio',
    category: 'Websites',
    views: 'Live Demo',
    date: '2026',
    year: '2026',
    role: 'Video Editor & Motion Designer',
    brief: 'Dedicated showcase of independent video editing projects and motion graphics crafted in Adobe Premiere Pro and After Effects.',
    overview:
      'Live editing portfolio showcasing visual storytelling, rhythmic cuts, color grading, and animated motion graphics produced with Adobe Premiere Pro and Adobe After Effects. Includes SaaS product animations, Apple UI-style motion work, and real estate talking-head edits.',
    tech: ['Adobe Premiere Pro', 'Adobe After Effects', 'Motion Graphics', 'Video Editing'],
    highlights: [
      'Featured works include Claude SaaS Animation, Nexarion SaaS Animation, Apple UI Style, and Real Estate Talking Head Video',
      'Searchable, category-filterable portfolio grid with embedded video previews',
      'Linked directly from My Resume, Start Menu, and About Me',
    ],
    liveUrl: 'https://editing-portfolio-client.vercel.app/',
    repoUrl: 'https://www.instagram.com/mystry.editz/',
    primaryColor: '#7c2d12',
    secondaryColor: '#f59e0b',
    mockupKind: 'studio',
    thumbnailUrl: '/projects/editing-portfolio/hero.webp',
    demoVideoUrl: '/projects/editing-portfolio/demo.mp4',
    slides: [
      {
        label: 'Live Demo Walkthrough',
        caption: 'Smooth scroll walkthrough from the hero feature video through Selected Work and contact footer.',
        variant: 'hero',
        accent: '#f59e0b',
        imageUrl: '/projects/editing-portfolio/hero.webp',
        videoUrl: '/projects/editing-portfolio/demo.mp4',
      },
      {
        label: 'Hero & Feature Reel',
        caption: 'Editorial landing stage spotlighting Claude SaaS Animation (0:24) with warm amber typography.',
        variant: 'hero',
        accent: '#f59e0b',
        imageUrl: '/projects/editing-portfolio/hero.webp',
      },
      {
        label: 'Selected Work Grid',
        caption: 'Searchable, category-filtered showcase featuring Claude SaaS Animation and Nexarion SaaS Animation.',
        variant: 'ui',
        accent: '#ea580c',
        imageUrl: '/projects/editing-portfolio/projects.webp',
      },
      {
        label: 'More Edits & Contact',
        caption: 'Apple UI Style (0:09), Real Estate Talking Head Video (0:36), studio email copy, and Instagram link.',
        variant: 'detail',
        accent: '#d97706',
        imageUrl: '/projects/editing-portfolio/contact.webp',
      },
    ],
    seedComments: [],
  },
];

export const INITIAL_RECYCLE_ITEMS: RecycleItem[] = [
  {
    id: 'rb-1',
    name: 'portfolio_final_v2_REALLY_FINAL.psd',
    type: 'Photoshop Document',
    originalLocation: `C:\\Documents and Settings\\${firstName}\\Desktop`,
    deletedDate: '2026-11-12 4:18 PM',
    size: '184 MB',
    icon: '/xp/icons/pictures.png',
    note: 'Replaced by the cleaner final layout.',
  },
  {
    id: 'rb-2',
    name: 'comic-sans-hero-concept.html',
    type: 'HTML Document',
    originalLocation: 'D:\\Experiments\\Typography',
    deletedDate: '2026-10-04 11:02 AM',
    size: '4 KB',
    icon: '/xp/icons/ie.png',
    note: 'A bold typography experiment best left in the bin.',
  },
  {
    id: 'rb-3',
    name: 'unused-marquee-banner.gif',
    type: 'GIF Image',
    originalLocation: `C:\\Documents and Settings\\${firstName}\\My Pictures`,
    deletedDate: '2026-09-19 2:45 PM',
    size: '2.1 MB',
    icon: '/xp/icons/video.png',
    note: 'Moved here after modernizing the header.',
  },
  {
    id: 'rb-4',
    name: 'meeting-notes-todo.txt',
    type: 'Text Document',
    originalLocation: `C:\\Documents and Settings\\${firstName}\\My Documents`,
    deletedDate: '2026-08-29 9:15 AM',
    size: '2 KB',
    icon: '/xp/icons/notepad.png',
    note: 'All tasks shipped and closed.',
  },
];

export const MESSENGER_BOT_REPLIES: Array<{ keywords: string[]; reply: string; openApp?: 'projects' | 'resume' | 'contact' | 'about' | 'display' }> = [
  {
    keywords: ['hi', 'hello', 'hey', 'yo', 'sup', 'morning', 'afternoon'],
    reply: "Hey there! 👋 Welcome to Portfolio XP. Ask me about projects, skills, resume, themes, or how to get in touch!",
  },
  {
    keywords: ['project', 'work', 'portfolio', 'built', 'made', 'case'],
    reply: "I've got 3 live featured projects — Ragvion, Nexarion, and my Video Editing & Motion Portfolio — complete with demo videos and screenshots. Opening My Projects now!",
    openApp: 'projects',
  },
  {
    keywords: ['resume', 'cv', 'experience', 'education', 'job'],
    reply: "Let me pull up My Resume—it has full experience, tools, and a Print / Download button!",
    openApp: 'resume',
  },
  {
    keywords: ['contact', 'email', 'hire', 'available', 'freelance', 'message', 'reach'],
    reply: `${firstName} is currently ${PORTFOLIO.availability.toLowerCase()}! You can send a message in Contact Me or copy ${PORTFOLIO.email}.`,
    openApp: 'contact',
  },
  {
    keywords: ['skill', 'stack', 'tech', 'python', 'fastapi', 'rag', 'langgraph', 'react', 'typescript', 'code', 'ai', 'ml'],
    reply: "Core stack: Python, FastAPI, LangGraph, Qdrant, BM25, RAGAS, PostgreSQL, Docker, TypeScript, React/Next.js, OpenCV, plus Premiere Pro & After Effects!",
    openApp: 'about',
  },
  {
    keywords: ['theme', 'wallpaper', 'bliss', 'olive', 'silver', 'luna', 'color', 'background', 'screensaver'],
    reply: "Want to change the vibe? Display Properties has Luna Blue, Olive Green, and Silver themes—plus all 20 authentic Windows XP wallpapers and 3 live screensavers!",
    openApp: 'display',
  },
  {
    keywords: ['easter', 'secret', 'bsod', 'command', 'cmd', 'cheat', 'hack', 'fun'],
    reply: "Try Command Prompt (`neofetch`, `winver`, `bsod`), press Ctrl+Shift+Esc for Task Manager, right-click the desktop to change themes, or hit Nudge in this chat! 😉",
  },
  {
    keywords: ['shutdown', 'logoff', 'log off', 'restart', 'turn off', 'sleep', 'standby'],
    reply: "Open the Start Menu and click Log Off or Shut Down for the authentic XP dimmed power dialogs, sounds, and boot sequence!",
  },
  {
    keywords: ['who', 'about', 'kaushal', 'name'],
    reply: `This is ${PORTFOLIO.fullName}'s Windows XP portfolio—Developer & Creator from ${PORTFOLIO.location}. Check Ragvion & Nexarion in My Projects!`,
    openApp: 'about',
  },
];
