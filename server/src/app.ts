import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { mediaRouter } from './routes/media.routes.js';
import { postRouter } from './routes/post.routes.js';

export function createApp(): express.Express {
  const app = express();
  const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'web-lab6-ex1-server' });
  });

  app.use('/api/media', mediaRouter);
  app.use('/api/posts', postRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  // Central error handler — Express 5 forwards async rejections here.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: err.issues[0]?.message ?? 'Validation failed' });
      return;
    }
    console.error(err);
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  });

  return app;
}
