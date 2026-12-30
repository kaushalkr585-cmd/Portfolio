export type PowerState =
  | 'boot'
  | 'login'
  | 'logging-on'
  | 'desktop'
  | 'logging-off'
  | 'shutting-down'
  | 'restarting'
  | 'standby'
  | 'powered-off'
  | 'bsod';

export type ThemeId = 'luna-blue' | 'olive-green' | 'silver';

export type WallpaperFit = 'cover' | 'contain' | 'tile' | 'center';

export type ScreenSaverId = 'none' | 'starfield' | 'mystify' | 'xp-logo';

export type AppId =
  | 'about'
  | 'resume'
  | 'projects'
  | 'internet-explorer'
  | 'contact'
  | 'messenger'
  | 'messenger-chat'
  | 'control'
  | 'computer'
  | 'recycle'
  | 'display'
  | 'system-properties'
  | 'app-properties'
  | 'winver'
  | 'media-player'
  | 'image-viewer'
  | 'paint'
  | 'minesweeper'
  | 'calculator'
  | 'notepad'
  | 'cmd'
  | 'ipod'
  | 'task-manager'
  | 'search'
  | 'run'
  | 'help';

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  restoreRect?: { x: number; y: number; width: number; height: number };
  resizable: boolean;
  singleInstance?: boolean;
  props?: Record<string, unknown>;
  nudging?: boolean;
  closing?: boolean;
  minimizing?: boolean;
  restoring?: boolean;
  zooming?: boolean;
  openedAt: number;
}

export interface DesktopIconConfig {
  id: string;
  appId: AppId;
  label: string;
  icon: string;
  x: number;
  y: number;
  isRecycleBin?: boolean;
  customPosition?: boolean;
}

export interface RecycleItem {
  id: string;
  name: string;
  type: string;
  originalLocation: string;
  deletedDate: string;
  size: string;
  icon: string;
  note?: string;
}

export interface ContextMenuItem {
  id: string;
  label?: string;
  icon?: string;
  disabled?: boolean;
  checked?: boolean;
  bold?: boolean;
  separator?: boolean;
  action?: () => void;
  submenu?: ContextMenuItem[];
}

export interface SystemSettings {
  theme: ThemeId;
  wallpaperId: string;
  wallpaperFit: WallpaperFit;
  backgroundColor: string;
  screenSaver: ScreenSaverId;
  screenSaverMinutes: number;
  volume: number; // 0..100
  muted: boolean;
  crtScanlines: boolean;
  largeIcons: boolean;
  showDesktopIcons: boolean;
  autoArrangeIcons: boolean;
}

export interface AppDefinition {
  id: AppId;
  title: string;
  shortTitle?: string;
  subtitle?: string;
  icon: string;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  resizable: boolean;
  singleInstance?: boolean;
  showOnDesktop?: boolean;
  showInAllPrograms?: boolean;
  showInTaskbar?: boolean;
  aliases: string[];
  category: 'portfolio' | 'media' | 'utility' | 'game' | 'system';
}

export interface ProjectComment {
  id: string;
  author: string;
  text: string;
  time: string;
  likes: number;
  liked?: boolean;
}

export interface ProjectSlide {
  label: string;
  caption: string;
  variant: 'hero' | 'ui' | 'mobile' | 'code' | 'detail';
  accent: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  category: 'Apps' | 'Client' | 'Personal' | 'Websites';
  views: string;
  date: string;
  brief: string;
  overview: string;
  role: string;
  year: string;
  tech: string[];
  highlights: string[];
  liveUrl: string;
  repoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  mockupKind: 'studio' | 'desktop-os' | 'synth' | 'ecommerce' | 'scoreboard' | 'player' | 'mobile' | 'dashboard';
  thumbnailUrl?: string;
  demoVideoUrl?: string;
  slides: ProjectSlide[];
  seedComments: ProjectComment[];
}
