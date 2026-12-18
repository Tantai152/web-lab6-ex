'use client';

import { useState, useEffect, useCallback } from 'react';
import Pusher from 'pusher-js';
import type { Post } from '../data/mockPosts';

interface UseDeltaFeedReturn {
  posts: Post[];
  simulateIncomingDelta: (post: Post) => void;
  isConnected: boolean;
  error: string | null;
  dedupeCount: number;
}

export function useDeltaFeed(initialPosts: Post[] = []): UseDeltaFeedReturn {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dedupeCount, setDedupeCount] = useState(0);

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER;

    // Graceful fallback when Pusher env vars are missing
    if (!pusherKey || !pusherCluster) {
      setIsConnected(false);
      setError(null);
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });

    const channel = pusher.subscribe('feed');

    const handleNewPost = (data: Post) => {
      setPosts((prev) => {
        // Deduplicate by _id — do not refetch full /posts
        if (prev.some((p) => p._id === data._id)) {
          setDedupeCount((c) => c + 1);
          return prev;
        }
        return [data, ...prev];
      });
    };

    channel.bind('new-post', handleNewPost);

    pusher.connection.bind('connected', () => {
      setIsConnected(true);
      setError(null);
    });
    pusher.connection.bind('disconnected', () => setIsConnected(false));
    pusher.connection.bind('error', (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Pusher connection error';
      setError(message);
    });

    // Mandatory unmount teardown
    return () => {
      channel.unbind_all();
      pusher.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const simulateIncomingDelta = useCallback((post: Post) => {
    setPosts((prev) => {
      if (prev.some((p) => p._id === post._id)) {
        setDedupeCount((c) => c + 1);
        return prev;
      }
      return [post, ...prev];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { posts, simulateIncomingDelta, isConnected, error, dedupeCount };
}
