import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';
import { detectImageType, MIME_BY_TYPE } from '../utils/magicBytes.js';

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES },
});

/** Single-file avatar upload ("avatar" field) with magic-byte verification. */
export function avatarUpload(req: Request, res: Response, next: NextFunction): void {
  upload.single('avatar')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: `Avatar exceeds ${MAX_AVATAR_BYTES} bytes limit` });
      return;
    }
    if (err) {
      next(err);
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No avatar file provided (field "avatar")' });
      return;
    }

    const detected = detectImageType(file.buffer);
    if (!detected) {
      res.status(400).json({
        error: 'Invalid image: binary magic bytes do not match JPEG/PNG/WEBP/GIF',
      });
      return;
    }

    // Bind the verified type onto the request for downstream handlers.
    (req as Request & { detectedImageType?: string }).detectedImageType = detected;
    file.mimetype = MIME_BY_TYPE[detected];
    next();
  });
}
