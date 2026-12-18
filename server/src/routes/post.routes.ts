import { Router } from 'express';
import { z } from 'zod';
import { PostModel } from '../models/Post.js';

export const postRouter = Router();

const createPostSchema = z.object({
  authorUid: z.string().min(1).max(128),
  mediaUrl: z.string().url(),
  caption: z.string().max(1000).optional().default(''),
});

// Express 5 forwards rejected promises from async handlers to the central
// error middleware, so no try/catch boilerplate is needed here.
postRouter.get('/', async (_req, res) => {
  const posts = await PostModel.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ posts });
});

postRouter.post('/', async (req, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid post payload' });
    return;
  }
  const post = await PostModel.create(parsed.data);
  res.status(201).json({ post });
});
