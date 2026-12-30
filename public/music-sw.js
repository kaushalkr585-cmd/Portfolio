// Only versioned, same-origin songs from the local build use this worker.
// Leave navigation, API calls, videos and ordinary MP3 downloads alone.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.destination !== 'audio') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !/^\/xp\/music\/[^/]+\.mp3\?intro=[a-f0-9]{16}$/.test(url.pathname + url.search)) return;
  const range = request.headers.get('Range');
  const match = range?.match(/^bytes=(\d+)-(\d*)$/);
  if (range && !match) return;
  const start = Number(match?.[1] ?? 0);
  if (start >= 128 * 1024) return; // Native seeking beyond the cached opening.
  event.respondWith(fromCache(request, start, match).catch(() => fetch(request)));
});

async function fromCache(request, start, match) {
  const entry = await caches.match(request.url, { cacheName: 'xp-music-starts-v1' });
  if (!entry) return fetch(request);
  const size = Number(entry.headers.get('X-Track-Length'));
  const head = new Uint8Array(await entry.arrayBuffer());
  const end = match?.[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(size) || size < head.length || start >= head.length || end < start) return fetch(request);
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Content-Type': 'audio/mpeg',
    'Content-Length': String(end - start + 1),
  });
  if (match) headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  const first = head.subarray(start, end + 1);
  const body = end < head.length ? first : streamSong(request, first, head.length, end, size);
  return new Response(body, { headers, status: match ? 206 : 200 });
}

function streamSong(request, first, offset, end, size) {
  const abort = new AbortController();
  let reader;
  let skip = 0;
  let remaining = end + 1 - offset;
  return new ReadableStream({
    start(controller) {
      controller.enqueue(first);
    },
    async pull(controller) {
      if (!reader) {
        const headers = new Headers(request.headers);
        headers.set('Range', 'bytes=' + offset + '-' + end);
        const response = await fetch(new Request(request, { headers, signal: abort.signal }));
        // Some hosts ignore Range. Never replay the opening in that case.
        if (response.status === 200) skip = offset;
        else if (response.status !== 206 || response.headers.get('Content-Range') !== 'bytes ' + offset + '-' + end + '/' + size) {
          abort.abort();
          throw new Error('Unexpected music range');
        }
        reader = response.body.getReader();
      }
      while (remaining > 0) {
        const { value, done } = await reader.read();
        if (done) throw new Error('Incomplete music stream');
        const chunk = value.subarray(skip, skip + remaining);
        skip = Math.max(0, skip - value.length);
        if (!chunk.length) continue;
        controller.enqueue(chunk);
        remaining -= chunk.length;
        if (!remaining) {
          controller.close();
          void reader.cancel();
        }
        return;
      }
    },
    cancel() { abort.abort(); },
  });
}
