'use client';

import { useState, useRef, useEffect, useCallback, FormEvent } from 'react';
import { postSchema } from '../schemas/post.schema';

interface PostComposerProps {
  onPostCreated: (post: {
    _id: string;
    content: string;
    imageUrl?: string;
    createdAt: string;
  }) => void;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export function PostComposer({ onPostCreated }: PostComposerProps) {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const previewUrlRef = useRef<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Revoke object URL when a new file is selected
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = undefined;
    }
    setImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      previewUrlRef.current = url;
      setPreviewUrl(url);
    } else {
      setPreviewUrl(undefined);
    }
  };

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = useCallback(() => {
    setContent('');
    setImageFile(null);
    setError(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = undefined;
    }
    setPreviewUrl(undefined);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append('content', content);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    // Zod runtime validation
    const result = postSchema.safeParse({ content, image: imageFile ?? undefined });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        body: formData,
        // Browser sets Content-Type: multipart/form-data with boundary automatically
      });

      if (!response.ok) {
        throw new Error(`Server responded ${response.status}`);
      }

      const data = await response.json();
      onPostCreated({
        _id: data._id ?? `local-${Date.now()}`,
        content: data.content ?? content,
        imageUrl: data.imageUrl,
        createdAt: data.createdAt ?? new Date().toISOString(),
      });
      resetForm();
    } catch (err: unknown) {
      // Graceful fallback: add post directly to local feed when backend is offline
      const message = err instanceof Error ? err.message : 'Post failed';
      setError(message);

      const localPost = {
        _id: `local-${Date.now()}`,
        content,
        imageUrl: previewUrl,
        createdAt: new Date().toISOString(),
      };
      onPostCreated(localPost);
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="post-composer" onSubmit={handleSubmit}>
      <h3>Create Post</h3>

      {error && <p className="post-composer__error">{error}</p>}

      <label htmlFor="post-composer__textarea">
        Content
      </label>
      <textarea
        id="post-composer__textarea"
        className="post-composer__textarea"
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
        maxLength={500}
      />

      <label htmlFor="post-composer__image">
        Image (optional)
      </label>
      <input
        id="post-composer__image"
        type="file"
        accept="image/*"
        onChange={handleImageChange}
      />

      {previewUrl && (
        <img
          className="post-composer__preview"
          src={previewUrl || undefined}
          alt="Preview"
        />
      )}

      <button type="submit" disabled={submitting || !content.trim()}>
        {submitting ? 'Posting...' : 'Post'}
      </button>
    </form>
  );
}
