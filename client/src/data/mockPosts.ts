export type Post = {
  _id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  authorName?: string;
};

export const mockPosts: Post[] = [
  {
    _id: 'mock-1',
    content: 'Welcome to the feed! This is a sample post when the backend is offline.',
    imageUrl: undefined,
    createdAt: new Date(Date.now() - 100000).toISOString(),
    authorName: 'Demo User',
  },
  {
    _id: 'mock-2',
    content: 'Real-time delta sync works by prepending new posts and deduplicating by _id.',
    imageUrl: undefined,
    createdAt: new Date(Date.now() - 200000).toISOString(),
    authorName: 'Demo User',
  },
  {
    _id: 'mock-3',
    content: 'Try clicking "Simulate Pusher Delta" to see a new post appear at the top.',
    imageUrl: undefined,
    createdAt: new Date(Date.now() - 300000).toISOString(),
    authorName: 'Demo User',
  },
];
