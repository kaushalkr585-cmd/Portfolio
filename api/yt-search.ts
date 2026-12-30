import { endpoint, HttpError } from '../server/http.js';

interface YtVideoItem {
  id: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  thumbnail: string;
}

function collectYouTubeVideos(node: unknown, out: YtVideoItem[], seen: Set<string>) {
  if (!node || typeof node !== 'object' || out.length >= 16) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectYouTubeVideos(item, out, seen);
      if (out.length >= 16) return;
    }
    return;
  }
  const obj = node as Record<string, unknown>;
  if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
    const vr = obj.videoRenderer as Record<string, unknown>;
    const id = typeof vr.videoId === 'string' ? vr.videoId : '';
    if (/^[a-zA-Z0-9_-]{11}$/.test(id) && !seen.has(id)) {
      const titleObj = vr.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
      const title = titleObj?.runs?.map((r) => r.text || '').join('') || titleObj?.simpleText || '';
      const ownerObj = vr.ownerText as { runs?: Array<{ text?: string }> } | undefined;
      const channel = ownerObj?.runs?.[0]?.text || 'YouTube';
      const lenObj = vr.lengthText as { simpleText?: string } | undefined;
      const viewsObj = vr.shortViewCountText as { simpleText?: string } | undefined;
      if (title) {
        seen.add(id);
        out.push({
          id,
          title,
          channel,
          duration: lenObj?.simpleText || 'LIVE',
          views: viewsObj?.simpleText || '',
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        });
      }
    }
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object') collectYouTubeVideos(val, out, seen);
    if (out.length >= 16) return;
  }
}

export default endpoint('GET', async ({ query }) => {
  const q = (query.get('q') || '').trim();
  if (!q) return { ok: true, videos: [] };
  const ytRes = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, {
    signal: AbortSignal.timeout(8_000),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  if (!ytRes.ok) throw new HttpError(502, 'Video search unavailable.');
  const html = await ytRes.text();
  const videos: YtVideoItem[] = [];
  const seen = new Set<string>();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (match) {
    const data = JSON.parse(match[1]);
    collectYouTubeVideos(data, videos, seen);
  }
  return { ok: true, videos };
});
