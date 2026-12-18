import { Router } from 'express';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { avatarUpload } from '../middlewares/avatarUpload.js';
import type { DetectedImageType } from '../utils/magicBytes.js';

export const PRESIGN_TTL_SECONDS = 300;

const presignSecret = process.env.PRESIGN_SECRET ?? 'dev-only-presign-secret-change-me';
const publicBaseUrl = process.env.API_PUBLIC_URL ?? 'http://127.0.0.1:3001';

const ALLOWED_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

const presignSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.enum(ALLOWED_CONTENT_TYPES),
  fileSize: z.number().int().positive().max(25 * 1024 * 1024),
  authorUid: z.string().min(1).max(128).optional(),
  // Callers may request a shorter TTL, never longer than the hard cap.
  expiresIn: z.number().int().positive().max(PRESIGN_TTL_SECONDS).optional(),
});

function sign(key: string, contentType: string, expiresAt: number): string {
  const payload = `PUT\n${key}\n${contentType}\n${expiresAt}`;
  return createHmac('sha256', presignSecret).update(payload).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

// In-memory stand-in for the R2/S3 bucket so the 3-step flow runs locally
// without real object storage. In production, `uploadUrl` points at the
// bucket instead and this map/route is deleted.
const objects = new Map<string, { bytes: Buffer; contentType: string }>();
const avatars = new Map<string, { bytes: Buffer; contentType: string }>();

export const mediaRouter = Router();

mediaRouter.post('/presign', (req, res) => {
  const parsed = presignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid presign request' });
    return;
  }

  const { fileName, contentType, authorUid, expiresIn } = parsed.data;
  const ttl = Math.min(expiresIn ?? PRESIGN_TTL_SECONDS, PRESIGN_TTL_SECONDS);
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `uploads/${authorUid ?? 'anonymous'}/${Date.now()}-${randomUUID()}-${safeName}`;
  const signature = sign(key, contentType, expiresAt);

  const url = new URL(`/api/media/object/${encodeURIComponent(key)}`, publicBaseUrl);
  url.searchParams.set('contentType', contentType);
  url.searchParams.set('expires', String(expiresAt));
  url.searchParams.set('signature', signature);

  res.json({
    uploadUrl: url.toString(),
    key,
    contentType,
    expiresIn: ttl,
    expiresAt,
    signature,
  });
});

// Mock storage endpoint: verifies the HMAC signature (which binds the key,
// ContentType and expiry) before accepting the direct PUT body.
mediaRouter.put('/object/:key', async (req, res) => {
  const key = decodeURIComponent(req.params.key);
  const contentType = String(req.query.contentType ?? '');
  const expires = Number(req.query.expires ?? 0);
  const signature = String(req.query.signature ?? '');

  if (!contentType || !expires || !signature) {
    res.status(400).json({ error: 'Missing presign parameters' });
    return;
  }
  if (Math.floor(Date.now() / 1000) > expires) {
    res.status(403).json({ error: 'Presigned URL expired' });
    return;
  }
  if (!safeEqual(signature, sign(key, contentType, expires))) {
    res.status(403).json({ error: 'Invalid presign signature' });
    return;
  }
  if (req.headers['content-type'] !== contentType) {
    res.status(400).json({ error: 'Content-Type does not match presigned binding' });
    return;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  objects.set(key, { bytes: Buffer.concat(chunks), contentType });

  res.json({ key, mediaUrl: `${publicBaseUrl}/api/media/object/${encodeURIComponent(key)}` });
});

mediaRouter.get('/object/:key', (req, res) => {
  const key = decodeURIComponent(req.params.key);
  const object = objects.get(key);
  if (!object) {
    res.status(404).json({ error: 'Object not found' });
    return;
  }
  res.setHeader('Content-Type', object.contentType);
  res.send(object.bytes);
});

mediaRouter.post('/avatar', avatarUpload, (req, res) => {
  const file = req.file!;
  const detected = (req as unknown as { detectedImageType?: DetectedImageType }).detectedImageType;
  const id = randomUUID();
  avatars.set(id, { bytes: file.buffer, contentType: file.mimetype });

  res.status(201).json({
    id,
    detectedType: detected,
    contentType: file.mimetype,
    size: file.size,
    mediaUrl: `${publicBaseUrl}/api/media/avatar/${id}`,
  });
});

mediaRouter.get('/avatar/:id', (req, res) => {
  const avatar = avatars.get(req.params.id);
  if (!avatar) {
    res.status(404).json({ error: 'Avatar not found' });
    return;
  }
  res.setHeader('Content-Type', avatar.contentType);
  res.send(avatar.bytes);
});
