import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createQaServer } from './server.js';
import { logStderr, logErrorStderr } from './utils/logger.js';

const HOST = '127.0.0.1';
const PORT = Number(process.env.MCP_HTTP_PORT ?? 3002);

const DEFAULT_ALLOWED_ORIGINS = ['http://127.0.0.1:5173', 'http://localhost:5173'];
const allowedOrigins = new Set(
  (process.env.MCP_ALLOWED_ORIGINS ?? DEFAULT_ALLOWED_ORIGINS.join(','))
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
);

const mcpHandler = createMcpHandler(() => createQaServer(), {
  logger: {
    debug: (...args: unknown[]) => logStderr(`sdk debug: ${args.map(String).join(' ')}`),
    warn: (...args: unknown[]) => logStderr(`sdk warn: ${args.map(String).join(' ')}`),
  },
  onerror: (error) => logErrorStderr('http', error),
});

function isOriginAllowed(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  // Non-browser clients (curl, MCP hosts) send no Origin — allow them.
  // Any present Origin must be on the allowlist.
  if (!origin) return true;
  return allowedOrigins.has(origin);
}

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

function toWebRequest(req: IncomingMessage, body: Buffer): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  const url = `http://${HOST}:${PORT}${req.url ?? '/mcp'}`;
  return new Request(url, {
    method: req.method ?? 'GET',
    headers,
    body: body.length > 0 && req.method !== 'GET' && req.method !== 'HEAD' ? body : undefined,
  });
}

async function sendWebResponse(res: ServerResponse, webRes: Response): Promise<void> {
  res.statusCode = webRes.status;
  webRes.headers.forEach((value, name) => res.setHeader(name, value));
  if (!webRes.body) {
    res.end();
    return;
  }
  for await (const chunk of webRes.body) {
    res.write(chunk as Uint8Array);
  }
  res.end();
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'lab6-qa-server', transport: 'streamable-http' }));
    return;
  }

  if (url.pathname !== '/mcp') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found — POST to /mcp' }));
    return;
  }

  if (!isOriginAllowed(req)) {
    logStderr(`rejected Origin "${req.headers.origin ?? ''}" (not in allowlist)`);
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32000, message: 'Forbidden: Origin not in allowlist' },
      }),
    );
    return;
  }

  try {
    const body = await readBody(req);
    const webRes = await mcpHandler.fetch(toWebRequest(req, body));
    await sendWebResponse(res, webRes);
  } catch (err) {
    logErrorStderr('http handler', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, HOST, () => {
  logStderr(`streamable HTTP listening on http://${HOST}:${PORT}/mcp`);
  logStderr(`allowed origins: ${[...allowedOrigins].join(', ') || '(none — only Origin-less clients)'}`);
});
