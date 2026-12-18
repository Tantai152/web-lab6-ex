'use client';

import { useState } from 'react';
import type { Post } from '../data/mockPosts';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
  onCopy?: (postId: string) => void;
}

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return `hsl(${hash % 360} 62% 42%)`;
}

export function PostCard({ post, onLike, onCopy }: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const authorName = post.authorName ?? 'Anonymous';

  const handleLike = () => {
    setLiked((prev) => !prev);
    onLike?.(post._id);
  };

  return (
    <article className="post-card">
      <header className="post-card__header">
        <span
          className="post-card__avatar"
          style={{ background: avatarColor(authorName) }}
          aria-hidden="true"
        >
          {authorName.charAt(0)}
        </span>
        <span className="post-card__meta">
          <span className="post-card__author">{authorName}</span>
          <time className="post-card__time" dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleString()}
          </time>
        </span>
      </header>

      {post.imageUrl && (
        <img className="post-card__image" src={post.imageUrl || undefined} alt={post.content.slice(0, 80)} />
      )}

      <p className="post-card__content">{post.content}</p>

      <div className="post-card__actions">
        <button
          type="button"
          className={liked ? 'post-card__btn post-card__btn--active' : 'post-card__btn'}
          onClick={handleLike}
          aria-pressed={liked}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
          {liked ? 'Liked' : 'Like'}
        </button>
        <button type="button" className="post-card__btn" onClick={() => onCopy?.(post._id)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
          Copy
        </button>
        <button type="button" className="post-card__btn post-card__btn--option" aria-label="More options">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
        </button>
      </div>
    </article>
  );
}
