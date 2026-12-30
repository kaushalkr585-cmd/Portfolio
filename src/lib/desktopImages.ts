import { APP_REGISTRY, INITIAL_DESKTOP_ICONS } from '../data/apps';
import { PORTFOLIO, PORTFOLIO_PROJECTS } from '../data/portfolio';
import { getWallpaperById } from '../data/wallpapers';
import { localTracks } from './playlist';
import type { AppId } from '../types/os';

// Keep these small, shared images available across the boot/login unmounts.
const images = new Map<string, HTMLImageElement>();

function warm(src: string, priority: HTMLImageElement['fetchPriority'] = 'auto') {
  if (images.has(src)) return;
  const image = new Image();
  images.set(src, image);
  image.fetchPriority = priority;
  image.onerror = () => images.delete(src);
  image.src = src;
  // Never make sign-in wait for the network or a failed decode.
  void image.decode().catch(() => {});
}

export function warmDesktopImages(wallpaper: string, pins: AppId[]) {
  if (wallpaper !== 'none') warm(getWallpaperById(wallpaper).src);
  for (const item of INITIAL_DESKTOP_ICONS) warm(item.icon);
  for (const id of pins) warm(APP_REGISTRY[id].icon);
  for (const name of ['wlm-xp', 'info', 'volume', 'computer', 'folder-open', 'go']) {
    warm('/xp/icons/' + name + '.png');
  }
  for (const item of [...PORTFOLIO.socials, ...PORTFOLIO.skills, ...PORTFOLIO.software]) {
    warm(item.icon);
  }
}

export function warmMenuImages() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  warm(localTracks[0].coverUrl, 'low');
  for (const app of Object.values(APP_REGISTRY)) warm(app.icon, 'low');
  for (const name of ['logoff.png', 'xp-turnoff.png', 'recent-xp.png', 'all-programs-arrow.svg']) {
    warm('/xp/icons/' + name, 'low');
  }
  for (const project of PORTFOLIO_PROJECTS) {
    if (project.thumbnailUrl) warm(project.thumbnailUrl, 'low');
  }
}
