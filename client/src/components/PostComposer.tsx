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
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleRemoveImage = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = undefined;
    }
    setPreviewUrl(undefined);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const resetForm = useCallback(() => {
    setContent('');
    setImageFile(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
      <div className="post-composer__header">
        <span className="post-composer__avatar" aria-hidden="true">Y</span>
        <span className="post-composer__header-text">
          <h3>Create Post</h3>
          <span>Share it with the feed</span>
        </span>
      </div>

      {error && <p className="post-composer__error">{error}</p>}

      <label className="post-composer__label" htmlFor="post-composer__textarea">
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

      <div className="post-composer__image-row">
        <input
          ref={fileInputRef}
          id="post-composer__image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        <label className="post-composer__file-label" htmlFor="post-composer__image">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
          Add image
        </label>
        {imageFile && <span className="post-composer__file-name">{imageFile.name}</span>}
      </div>

      {previewUrl && (
        <span className="post-composer__preview-wrap">
          <img
            className="post-composer__preview"
            src={previewUrl || undefined}
            alt="Preview"
          />
          <button
            type="button"
            className="post-composer__preview-remove"
            onClick={handleRemoveImage}
            aria-label="Remove image"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </span>
      )}

      <div className="post-composer__footer">
        <span
          className={content.length >= 450 ? 'post-composer__counter post-composer__counter--warn' : 'post-composer__counter'}
          aria-live="polite"
        >
          {content.length} / 500
        </span>
        <button type="submit" disabled={submitting || !content.trim()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
}
