'use client';

import { useCallback } from 'react';
import type { Post } from '../data/mockPosts';
import { PostCard } from './PostCard';

interface FeedListProps {
  posts: Post[];
  onLike?: (postId: string) => void;
  onCopy?: (postId: string) => void;
}

export function FeedList({ posts, onLike, onCopy }: FeedListProps) {
  const handleLike = useCallback((postId: string) => {
    onLike?.(postId);
  }, [onLike]);

  const handleCopy = useCallback((postId: string) => {
    onCopy?.(postId);
  }, [onCopy]);

  return (
    <section className="feed-list" aria-label="Post feed">
      <div className="feed-list__heading">
        <h2>Latest posts</h2>
        <span className="feed-list__count" aria-live="polite">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {posts.length === 0 && (
        <div className="feed-list__empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
          <strong>No posts yet</strong>
          <p>Be the first to share something — your post will appear here right away.</p>
        </div>
      )}

      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onLike={handleLike}
          onCopy={handleCopy}
        />
      ))}
    </section>
  );
}
