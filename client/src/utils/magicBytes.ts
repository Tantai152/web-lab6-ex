import type { AllowedContentType } from '../types/media';

export type DetectedImageType = 'jpeg' | 'png' | 'webp' | 'gif';

/**
 * Detects the real image type from the leading bytes of a file, ignoring
 * its name and declared MIME type. Mirrors the server-side validator so a
 * fake upload (e.g. an .exe renamed to .jpg) is rejected before any network
 * call is made.
 */
export function detectImageType(bytes: Uint8Array): DetectedImageType | null {
  if (bytes.length < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';

  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'png';
  }

  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return 'webp';
  }

  if (
    bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61
  ) {
    return 'gif';
  }

  return null;
}

export const CONTENT_TYPE_BY_DETECTED: Record<DetectedImageType, AllowedContentType> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

/** Reads only the first 12 bytes of a File for the magic-byte pre-check. */
export async function detectFileImageType(file: File): Promise<DetectedImageType | null> {
  const head = await file.slice(0, 12).arrayBuffer();
  return detectImageType(new Uint8Array(head));
}
