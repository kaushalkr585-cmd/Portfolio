import { lookup } from 'node:dns';
import { get as httpGet, type IncomingMessage } from 'node:http';
import { get as httpsGet } from 'node:https';
import { isIPv4 } from 'node:net';
import { endpoint, HttpError } from '../server/http.js';

function isPublicIPv4(ip: string) {
  if (!isIPv4(ip)) return false;
  const [a, b, c] = ip.split('.').map(Number);
  return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
    (a === 203 && b === 0 && c === 113));
}

function requestPage(url: URL, signal: AbortSignal) {
  const host = url.hostname.replace(/\.$/, '');
  if (!['http:', 'https:'].includes(url.protocol) || url.port || url.username || url.password ||
      host.startsWith('[') || /(^|\.)(localhost|local|internal)$/.test(host) ||
      (isIPv4(host) && !isPublicIPv4(host))) {
    throw new HttpError(403, 'Blocked address.');
  }
  const get = url.protocol === 'https:' ? httpsGet : httpGet;
  return new Promise<IncomingMessage>((resolve, reject) => {
    get(url, {
      agent: false,
      signal,
      family: 4,
      // Validate the address used by this connection, including on each redirect.
      lookup(name, _options, done) {
        lookup(name, { family: 4 }, (error, address) => {
          if (error) return done(error, '', 4);
          if (!isPublicIPv4(address)) return done(new HttpError(403, 'Blocked address.'), '', 4);
          done(null, address, 4);
        });
      },
      headers: {
        'User-Agent': 'PortfolioXP/2.0 (Lite Reader)',
        'Accept-Encoding': 'identity',
        Accept: 'text/html,application/xhtml+xml,text/plain',
      },
    }, resolve).on('error', reject);
  });
}

function sanitizeProxiedHtml(
  html: string,
  finalUrl: string,
): { html: string; isSpaShell: boolean; textLen: number } {
  const safeBase = finalUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  let cleaned = html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/<object\b[\s\S]*?<\/object\s*>/gi, '')
    .replace(/<embed\b[^>]*\/?>/gi, '')
    .replace(/<applet\b[\s\S]*?<\/applet\s*>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, '')
    .replace(/<base\b[^>]*\/?>/gi, '')
    .replace(/<meta[^>]+http-equiv\s*=\s*["']?(?:content-security-policy|refresh|x-frame-options)["']?[^>]*>/gi, '')
    .replace(/\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|action|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1=$2#$2');

  // Measure visible text (outside style/title/head) to detect empty client-side SPA shells
  const bodyOnlyMatch = cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodySample = bodyOnlyMatch ? bodyOnlyMatch[1] : cleaned;
  const visibleText = bodySample
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript\s*>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg\s*>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const textLen = visibleText.length;
  const isSpaShell =
    textLen < 90 &&
    /id\s*=\s*["'](?:root|app|__next|__nuxt)["']/i.test(html);

  // Resolve anchor hrefs to absolute URLs so IE6 bridge handles all navigation cleanly
  cleaned = cleaned.replace(/<a\b([^>]*?)\bhref\s*=\s*(["'])([^"']+)\2([^>]*)>/gi, (full, pre, q, rawHref, post) => {
    const h = rawHref.trim();
    if (!h || h.startsWith('#') || h.startsWith('mailto:') || h.startsWith('tel:')) {
      return full;
    }
    try {
      const abs = new URL(h, finalUrl).toString();
      if (!/^https?:\/\//i.test(abs)) return full;
      const safeAbs = abs.replace(/"/g, '&quot;');
      const cleanedPre = String(pre).replace(/\btarget\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      const cleanedPost = String(post).replace(/\btarget\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      return `<a${cleanedPre} href=${q}${safeAbs}${q} data-ie6-url="${safeAbs}"${cleanedPost}>`;
    } catch {
      return full;
    }
  });

  // First-party IE6 navigation & status-bar hover bridge (iframe has NO allow-same-origin)
  const bridgeScript = `<script>
(function(){
  var BASE = ${JSON.stringify(finalUrl)};
  function absUrl(raw){
    try { var u = new URL(raw, BASE); return (u.protocol==='http:'||u.protocol==='https:') ? u.href : ''; } catch(e){ return ''; }
  }
  document.addEventListener('click', function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var raw = a.getAttribute('data-ie6-url') || a.getAttribute('href') || '';
    if (!raw || raw.charAt(0)==='#') return;
    if (/^(mailto:|tel:)/i.test(raw)) return;
    var u = absUrl(raw);
    if (!u) return;
    ev.preventDefault();
    parent.postMessage({ __ie6: true, type: 'nav', url: u }, '*');
  }, true);
  document.addEventListener('mouseover', function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var u = absUrl(a.getAttribute('data-ie6-url') || a.getAttribute('href') || '');
    if (u) parent.postMessage({ __ie6: true, type: 'hover', url: u }, '*');
  }, true);
  document.addEventListener('mouseout', function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (a) parent.postMessage({ __ie6: true, type: 'hover', url: '' }, '*');
  }, true);
  document.addEventListener('submit', function(ev){
    var f = ev.target;
    if (!f || f.tagName !== 'FORM') return;
    var method = (f.getAttribute('method') || 'get').toLowerCase();
    var action = absUrl(f.getAttribute('action') || BASE);
    if (!action) return;
    ev.preventDefault();
    if (method === 'get') {
      try {
        var u = new URL(action);
        var fd = new FormData(f);
        fd.forEach(function(val, key){ if (typeof val === 'string') u.searchParams.set(key, val); });
        parent.postMessage({ __ie6: true, type: 'nav', url: u.href }, '*');
      } catch(e){}
    } else {
      parent.postMessage({ __ie6: true, type: 'post-blocked', url: action }, '*');
    }
  }, true);
})();
</script>`;

  const injectedHead = `<base href="${safeBase}">
<style>
  body { font-family: Arial, Tahoma, sans-serif; color: #111; background: #fff; margin: 12px; line-height: 1.5; }
  img { max-width: 100%; height: auto; }
  pre, code { white-space: pre-wrap; word-break: break-word; }
  input, textarea { caret-color: #000 !important; cursor: text !important; }
</style>`;

  if (/<head\b[^>]*>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<head\b[^>]*>/i, (tag) => `${tag}\n${injectedHead}`);
  } else {
    cleaned = `<!doctype html><html><head><meta charset="utf-8">${injectedHead}</head><body>${cleaned}</body></html>`;
  }
  if (/<\/body\s*>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<\/body\s*>/i, `${bridgeScript}\n</body>`);
  } else {
    cleaned += `\n${bridgeScript}`;
  }
  return { html: cleaned, isSpaShell, textLen };
}

function checkAllowsFraming(headers: IncomingMessage['headers']): boolean {
  const xfo = String(headers['x-frame-options'] || '').toLowerCase();
  if (xfo.includes('deny') || xfo.includes('sameorigin')) return false;
  const csp = String(headers['content-security-policy'] || '').toLowerCase();
  const faMatch = csp.match(/frame-ancestors\s+([^;]+)/);
  if (faMatch) {
    const val = faMatch[1].trim();
    if (val === "'none'" || !val.includes('*')) return false;
  }
  return true;
}

export default endpoint('GET', async ({ query }) => {
  const target = query.get('url');
  if (!target || !URL.canParse(target)) throw new HttpError(400, 'Enter a valid URL.');
  let url = new URL(target);
  const signal = AbortSignal.timeout(12_000);
  for (let hop = 0; hop < 4; hop++) {
    const response = await requestPage(url, signal);
    const { headers, statusCode: status = 502 } = response;
    if (status >= 300 && status < 400 && headers.location) {
      response.destroy();
      url = new URL(headers.location, url);
      continue;
    }

    const type = headers['content-type'] || 'text/html';
    if (!/^(text\/html|application\/xhtml\+xml|text\/plain)(;|$)/i.test(type)) {
      response.destroy();
      throw new HttpError(415, 'Lite Reader supports HTML and plain text.');
    }
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of response) {
      chunks.push(chunk.subarray(0, 1_500_000 - size));
      size += chunk.length;
      if (size >= 1_500_000) break;
    }
    const source = Buffer.concat(chunks).toString('utf8');
    const title = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/\s+/g, ' ').trim() || url.hostname;
    const parsed = /html/i.test(type)
      ? sanitizeProxiedHtml(source, url.href)
      : { html: `<pre>${source.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`, isSpaShell: false, textLen: source.length };

    // Only deliver untrusted page content as JSON. The client uses a sandboxed iframe.
    return { ok: status >= 200 && status < 300, status, url: url.href, title, source,
      allowsFraming: checkAllowsFraming(headers), ...parsed };
  }
  throw new HttpError(502, 'Too many redirects.');
});
