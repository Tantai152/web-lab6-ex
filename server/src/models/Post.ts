import { Schema, model, type InferSchemaType } from 'mongoose';

const postSchema = new Schema(
  {
    authorUid: { type: String, required: true, trim: true, index: true },
    mediaUrl: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

// Feed queries: one author's posts newest-first, and the global feed sort.
postSchema.index({ authorUid: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

export type Post = InferSchemaType<typeof postSchema>;
export const PostModel = model('Post', postSchema);
