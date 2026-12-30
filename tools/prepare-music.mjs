import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { localTracks } from '../src/lib/playlist.ts';

const dir = 'r2-upload';
const names = new Set(localTracks.map(track => basename(track.audioUrl)));
mkdirSync(dir, { recursive: true });
if (readdirSync(dir).some(name => !names.has(name))) {
  throw new Error('Unexpected files in r2-upload. Move them outside the upload folder and retry.');
}
for (const track of localTracks) {
  copyFileSync('public' + track.audioUrl, join(dir, basename(track.audioUrl)));
}
console.log(`Prepared ${names.size} local tracks in ${dir}/. No files uploaded.`);
