import { endpoint, HttpError } from '../server/http.js';

export default endpoint('GET', async ({ query }) => {
  const q = (query.get('q') || '').trim();
  if (!q) return { ok: true, wiki: [], hn: [] };
  const signal = AbortSignal.timeout(8_000);
  const [wikiRes, hnRes] = await Promise.allSettled([
    fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=8&srsearch=${encodeURIComponent(q)}`, {
      signal,
      headers: { 'User-Agent': 'PortfolioXP/2.0 (portfolio demo)' },
    }).then(parseResults),
    fetch(`https://hn.algolia.com/api/v1/search?hitsPerPage=8&query=${encodeURIComponent(q)}`, { signal }).then(parseResults),
  ]);
  if (wikiRes.status === 'rejected' && hnRes.status === 'rejected') {
    throw new HttpError(502, 'Web search unavailable.');
  }
  const wikiJson = (wikiRes.status === 'fulfilled' ? wikiRes.value : {}) as {
    query?: { search?: Array<{ title: string; snippet: string; pageid: number }> };
  };
  const hnJson = (hnRes.status === 'fulfilled' ? hnRes.value : {}) as {
    hits?: Array<{ objectID: string; title?: string; url?: string; author?: string; points?: number; num_comments?: number }>;
  };
  const wiki = (wikiJson.query?.search || []).map((it) => ({
    title: it.title,
    snippet: it.snippet
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&'),
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(it.title.replace(/\s+/g, '_'))}`,
  }));
  const hn = (hnJson.hits || [])
    .filter((it) => it.title)
    .map((it) => ({
      title: it.title || '',
      url: it.url || `https://news.ycombinator.com/item?id=${it.objectID}`,
      author: it.author || '',
      points: it.points || 0,
      comments: it.num_comments || 0,
    }));
  return { ok: true, wiki, hn };
});

function parseResults(response: Response) {
  if (!response.ok) throw new Error('Search failed.');
  return response.json();
}
