export interface WallpaperItem {
  id: string;
  name: string;
  src: string;
}

// Portfolio backdrop and the original XP wallpaper collection.
export const XP_WALLPAPERS: WallpaperItem[] = [
  { id: 'hills', name: 'Portfolio Hills', src: '/xp/wallpapers/kaushal-hills.jpg' },
  { id: 'bliss', name: 'Bliss', src: '/xp/wallpapers/bliss.jpg' },
  { id: 'windows-xp', name: 'Windows XP', src: '/xp/wallpapers/windows-xp.jpg' },
  { id: 'ascent', name: 'Ascent', src: '/xp/wallpapers/ascent.jpg' },
  { id: 'autumn', name: 'Autumn', src: '/xp/wallpapers/autumn.jpg' },
  { id: 'azul', name: 'Azul', src: '/xp/wallpapers/azul.jpg' },
  { id: 'crystal', name: 'Crystal', src: '/xp/wallpapers/crystal.jpg' },
  { id: 'follow', name: 'Follow', src: '/xp/wallpapers/follow.jpg' },
  { id: 'friend', name: 'Friend', src: '/xp/wallpapers/friend.jpg' },
  { id: 'home', name: 'Home', src: '/xp/wallpapers/home.jpg' },
  { id: 'moon-flower', name: 'Moon flower', src: '/xp/wallpapers/moon-flower.jpg' },
  { id: 'peace', name: 'Peace', src: '/xp/wallpapers/peace.jpg' },
  { id: 'power', name: 'Power', src: '/xp/wallpapers/power.jpg' },
  { id: 'purple-flower', name: 'Purple flower', src: '/xp/wallpapers/purple-flower.jpg' },
  { id: 'radiance', name: 'Radiance', src: '/xp/wallpapers/radiance.jpg' },
  { id: 'red-moon-desert', name: 'Red moon desert', src: '/xp/wallpapers/red-moon-desert.jpg' },
  { id: 'ripple', name: 'Ripple', src: '/xp/wallpapers/ripple.jpg' },
  { id: 'stonehenge', name: 'Stonehenge', src: '/xp/wallpapers/stonehenge.jpg' },
  { id: 'tulips', name: 'Tulips', src: '/xp/wallpapers/tulips.jpg' },
  { id: 'vortec-space', name: 'Vortec space', src: '/xp/wallpapers/vortec-space.jpg' },
  { id: 'wind', name: 'Wind', src: '/xp/wallpapers/wind.jpg' },
];

export function getWallpaperById(id: string): WallpaperItem {
  return XP_WALLPAPERS.find((w) => w.id === id) ?? XP_WALLPAPERS[0];
}
