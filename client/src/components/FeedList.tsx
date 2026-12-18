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
    <section className="feed-list">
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
