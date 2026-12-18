'use client';

import type { Post } from '../data/mockPosts';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
  onCopy?: (postId: string) => void;
}

export function PostCard({ post, onLike, onCopy }: PostCardProps) {
  return (
    <article className="post-card">
      <header className="post-card__header">
        <span className="post-card__author">{post.authorName ?? 'Anonymous'}</span>
        <time className="post-card__time">
          {new Date(post.createdAt).toLocaleString()}
        </time>
      </header>

      {post.imageUrl && (
        <img className="post-card__image" src={post.imageUrl || undefined} alt="" />
      )}

      <p className="post-card__content">{post.content}</p>

      <div className="post-card__actions">
        <button type="button" className="post-card__btn" onClick={() => onLike?.(post._id)}>
          Like
        </button>
        <button type="button" className="post-card__btn" onClick={() => onCopy?.(post._id)}>
          Copy
        </button>
        <button type="button" className="post-card__btn post-card__btn--option">
          Option
        </button>
      </div>
    </article>
  );
}
