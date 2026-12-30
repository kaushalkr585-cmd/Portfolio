import { PORTFOLIO_PROJECTS } from './portfolio.js';

export const projects = PORTFOLIO_PROJECTS.map(project => ({
  name: project.title, summary: project.brief, details: project.overview,
  tools: project.tech, url: project.liveUrl, highlights: project.highlights,
}));
