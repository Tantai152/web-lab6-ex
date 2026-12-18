import { readFileSync } from 'node:fs';
import { createApp } from './app.js';
import { connectDb } from './config/db.js';

// Minimal .env loader (no dotenv dependency): KEY=value lines, loaded once at boot.
function loadDotEnv(path = '.env'): void {
  let content: string;
  try {
    content = readFileSync(path, 'utf8');
  } catch {
    return; // optional locally — real deployments inject env via the host
  }
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!process.env[key]) process.env[key] = trimmed.slice(eq + 1).trim();
  }
}

loadDotEnv();

const port = Number(process.env.PORT ?? 3001);
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/web-lab6-ex1';

const app = createApp();
app.listen(port, () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});

// Media presign/avatar endpoints work without MongoDB; post persistence
// needs it. Log instead of crashing so the upload demo still runs offline.
connectDb(mongoUri).catch((err: unknown) => {
  console.error('MongoDB unavailable — /api/posts will fail until it is reachable:', err);
});
