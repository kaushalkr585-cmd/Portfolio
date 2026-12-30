import { cpSync, existsSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import browse from './api/browse.js';
import chat from './api/chat.js';
import contact from './api/contact.js';
import search from './api/search.js';
import ytSearch from './api/yt-search.js';
import { localTracks, musicTracks } from './src/lib/playlist.js';

function localApi(env: NodeJS.ProcessEnv): Plugin {
  const endpoints = { browse, chat, contact, search, 'yt-search': ytSearch };
  function attach(server: { middlewares: Connect.Server }) {
    for (const [name, handler] of Object.entries(endpoints)) {
      server.middlewares.use('/api/' + name, (req, res) => {
        void handler(req, res, env);
      });
    }
  }
  return { name: 'local-api', configureServer: attach, configurePreviewServer: attach };
}

function publicAssets(baseUrl?: string): Plugin {
  const tracks = musicTracks(baseUrl);
  const files = new Set(tracks.map(track => track.audioUrl));
  return {
    name: 'portfolio-public-assets',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) throw new Error('Missing output directory.');
      const root = resolve('public');
      if (tracks === localTracks) {
        for (const path of files) {
          if (!existsSync(root + path)) throw new Error('Missing ' + path + '. Restore the MP3s or set VITE_MUSIC_BASE_URL.');
        }
      }
      cpSync(root, dir, {
        recursive: true,
        filter(source) {
          const path = '/' + relative(root, source).split(sep).join('/');
          if (path === '/xp/avatar.png' || path === '/xp/avatar.webp') return false;
          if (path.startsWith('/xp/music/') && path.endsWith('.mp3')) return files.has(path);
          return true;
        },
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    build: {
      copyPublicDir: false,
      // Cache React independently when a desktop app changes.
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] } },
      },
    },
    plugins: [react(), localApi(env), publicAssets(env.VITE_MUSIC_BASE_URL)],
  };
});
