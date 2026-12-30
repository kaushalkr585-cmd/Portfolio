import type { IncomingMessage, ServerResponse } from 'node:http';

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const maxBytes = 64_000;

async function readBody(req: IncomingMessage & { body?: unknown }) {
  if (Number(req.headers['content-length']) > maxBytes) throw new HttpError(413, 'Request too large.');
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new HttpError(415, 'Expected JSON.');
  }
  try {
    // Vercel may already have parsed the body. Vite provides a Node stream.
    let input = req.body;
    if (input === undefined) {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBytes) throw new HttpError(413, 'Request too large.');
        chunks.push(chunk);
      }
      input = Buffer.concat(chunks);
    }
    if (Buffer.isBuffer(input)) input = input.toString('utf8');
    if (typeof input === 'string') input = JSON.parse(input);
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    if (Buffer.byteLength(JSON.stringify(input)) > maxBytes) throw new HttpError(413, 'Request too large.');
    return input as Record<string, unknown>;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'Invalid JSON body.');
  }
}

type Context = { query: URLSearchParams; body: Record<string, unknown>; env: NodeJS.ProcessEnv };

export function endpoint(method: 'GET' | 'POST', run: (context: Context) => Promise<unknown>) {
  return async function handler(req: IncomingMessage, res: ServerResponse, env = process.env) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      if (req.method !== method) {
        res.setHeader('Allow', method);
        throw new HttpError(405, 'Method not allowed.');
      }
      const query = new URL(req.url || '/', 'http://localhost').searchParams;
      const body = method === 'POST' ? await readBody(req) : {};
      const result = await run({ query, body, env });
      const json = JSON.stringify(result);
      if (Buffer.byteLength(json) > 4_000_000) throw new HttpError(413, 'Page too large for Lite Reader.');
      res.end(json);
    } catch (error) {
      res.statusCode = error instanceof HttpError ? error.status : 502;
      const message = error instanceof HttpError ? error.message : 'Upstream service unavailable.';
      res.end(JSON.stringify({ ok: false, error: message }));
    }
  };
}
