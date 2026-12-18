import { z } from 'zod';

export const postSchema = z.object({
  content: z.string().min(1, 'Content is required').max(500, 'Content must be under 500 characters'),
  image: z.instanceof(File, { message: 'Image must be a file' }).optional(),
});

export type PostInput = z.infer<typeof postSchema>;
