import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { localTracks } from '../src/lib/playlist.js';

// A little over three seconds at 320 kbps. Cut at a byte boundary because
// the player receives one continuous stream, never two separate MP3s.
const introSize = 128 * 1024;

export function audioFrames(file: Buffer) {
  if (file.toString('ascii', 0, 3) !== 'ID3') return file;
  const size = file.subarray(6, 10).reduce((n, byte) => n * 128 + byte, 0);
  const footer = file[3] === 4 && (file[5] & 16) ? 10 : 0;
  const offset = 10 + size + footer;
  // Keep unfamiliar layouts intact. The original files are never modified.
  return file[offset] === 255 && (file[offset + 1] & 224) === 224 ? file.subarray(offset) : file;
}

export function prepareMusicBuild() {
  const tracks = localTracks.map(({ audioUrl }) => {
    const path = join('public', audioUrl);
    if (!existsSync(path)) throw new Error('Missing ' + path + '. Restore the MP3s or set VITE_MUSIC_BASE_URL.');
    const frames = audioFrames(readFileSync(path));
    const version = createHash('sha256').update(frames).digest('hex').slice(0, 16);
    return { audioUrl, version, size: frames.length, intro: Buffer.from(frames.subarray(0, introSize)) };
  });
  const groups = [tracks.slice(0, 2), tracks.slice(2)].filter(group => group.length);
  const packs = groups.map(group => {
    const hash = createHash('sha256').update(group.map(t => t.version).join() + introSize).digest('hex').slice(0, 16);
    return {
      url: '/assets/music-' + hash + '.bin',
      tracks: group.map(({ audioUrl, version, size, intro }) => ({
        url: audioUrl + '?intro=' + version, size, bytes: intro.length,
      })),
    };
  });
  return {
    packs,
    write(dir: string) {
      for (const { audioUrl } of tracks) {
        writeFileSync(join(dir, audioUrl), audioFrames(readFileSync(join('public', audioUrl))));
      }
      packs.forEach((pack, i) => {
        writeFileSync(join(dir, pack.url), Buffer.concat(groups[i].map(t => t.intro)));
      });
    },
  };
}
