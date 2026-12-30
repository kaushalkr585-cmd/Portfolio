import { cpSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import browse from './api/browse.js';
import chat from './api/chat.js';
import contact from './api/contact.js';
import search from './api/search.js';
import ytSearch from './api/yt-search.js';
import { musicTracks } from './src/lib/playlist.js';
import { prepareMusicBuild } from './tools/music-build.js';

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

function publicAssets(music?: ReturnType<typeof prepareMusicBuild>): Plugin {
  return {
    name: 'portfolio-public-assets',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) throw new Error('Missing output directory.');
      const root = resolve('public');
      cpSync(root, dir, {
        recursive: true,
        filter(source) {
          const path = '/' + relative(root, source).split(sep).join('/');
          if (path === '/xp/avatar.png' || path === '/xp/avatar.webp') return false;
          if (path.startsWith('/xp/music/') && path.endsWith('.mp3')) return false;
          return true;
        },
      });
      music?.write(dir);
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const remote = env.VITE_MUSIC_BASE_URL?.trim();
  if (remote) musicTracks(remote); // Validate before omitting local files.
  const music = command === 'build' && !remote ? prepareMusicBuild() : undefined;
  return {
    define: { __MUSIC_PACKS__: JSON.stringify(music?.packs ?? []) },
    build: {
      copyPublicDir: false,
      // Cache React independently when a desktop app changes.
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] } },
      },
    },
    plugins: [react(), localApi(env), publicAssets(music)],
  };
});
