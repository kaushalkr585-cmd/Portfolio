type Pack = { url: string; tracks: { url: string; size: number; bytes: number }[] };
declare const __MUSIC_PACKS__: Pack[];
const packs: Pack[] = typeof __MUSIC_PACKS__ === 'undefined' ? [] : __MUSIC_PACKS__;
const musicUrls = new Map(packs.flatMap(pack =>
  pack.tracks.map(track => [track.url.split('?')[0], track.url] as const)));

export function musicUrl(url: string) {
  return musicUrls.get(url) ?? url;
}

export function preparingOpenings() {
  return warming.size > 0 && !!navigator.serviceWorker?.controller;
}

let storage: Promise<Cache> | undefined;
const warming = new Map<string, Promise<void>>();

async function openStorage() {
  await navigator.serviceWorker.register('/music-sw.js');
  const cache = await caches.open('xp-music-starts-v1');
  const current = new Set(musicUrls.values());
  for (const key of await cache.keys()) {
    const url = new URL(key.url);
    if (!current.has(url.pathname + url.search)) await cache.delete(key);
  }
  return cache;
}

async function loadPack(pack: Pack) {
  const cache = await (storage ??= openStorage().catch(error => {
    storage = undefined;
    throw error;
  }));
  const keys = new Set((await cache.keys()).map(key => key.url));
  if (pack.tracks.every(track => keys.has(new URL(track.url, location.origin).href))) return;
  const response = await fetch(pack.url, { priority: 'low' });
  if (!response.ok) throw new Error('Music preload unavailable');
  const data = await response.arrayBuffer();
  if (data.byteLength !== pack.tracks.reduce((sum, t) => sum + t.bytes, 0)) {
    throw new Error('Incomplete music preload');
  }
  let offset = 0;
  await Promise.all(pack.tracks.map(track => {
    const start = offset;
    offset += track.bytes;
    return cache.put(track.url, new Response(data.slice(start, offset), {
      headers: { 'X-Track-Length': String(track.size) },
    }));
  }));
}

// No registration in development, with external storage, or on constrained connections.
// Playback never waits for registration, storage permission or a preload request.
export function warmMusic(library = false) {
  if (!packs.length || !navigator.serviceWorker || !('caches' in window)) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;
  for (const pack of library ? packs : packs.slice(0, 1)) {
    if (warming.has(pack.url)) continue;
    warming.set(pack.url, loadPack(pack).catch(() => { warming.delete(pack.url); }));
  }
}
