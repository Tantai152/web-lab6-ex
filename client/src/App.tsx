'use client';

import { useState, useCallback } from 'react';
import { PostComposer } from './components/PostComposer';
import { FeedList } from './components/FeedList';
import { AuthModal } from './components/AuthModal';
import { useAuth } from './hooks/useAuth';
import { useDeltaFeed } from './hooks/useDeltaFeed';
import { mockPosts } from './data/mockPosts';
import type { Post } from './data/mockPosts';

function App() {
  const { user, logout, loading: authLoading } = useAuth();
  const {
    posts,
    simulateIncomingDelta,
    error: feedError,
    dedupeCount,
  } = useDeltaFeed(mockPosts);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const handlePostCreated = useCallback((post: Post) => {
    simulateIncomingDelta(post);
  }, [simulateIncomingDelta]);

  const handleLike = useCallback(() => {
    // Like action wired to local state; backend integration can be added later
  }, []);

  const handleCopy = useCallback((postId: string) => {
    const post = posts.find((p) => p._id === postId);
    if (post) {
      navigator.clipboard?.writeText(post.content).catch(() => {
        // Clipboard API unavailable or denied — fail silently
      });
    }
  }, [posts]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleOpenAuth = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const handleAuthClose = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Logout errors are surfaced by useAuth
    }
  }, [logout]);

  return (
    <div className="app" data-theme={theme}>
      <header className="app__header">
        <div className="app__brand">ex-0 Feed</div>

        <div className="app__header__actions">
          {user ? (
            <>
              <span className="app__user-badge">{user.email ?? 'User'}</span>
              <button
                type="button"
                className="app__btn app__btn--outline"
                disabled={authLoading}
                onClick={handleLogout}
              >
                {authLoading ? 'Signing out...' : 'Logout'}
              </button>
            </>
          ) : (
            <button type="button" className="app__btn" onClick={handleOpenAuth}>
              Sign In
            </button>
          )}

          <button
            type="button"
            className="app__btn app__btn--outline"
            onClick={handleToggleTheme}
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>

          <button
            type="button"
            className="app__btn app__btn--outline"
            onClick={() =>
              simulateIncomingDelta({
                _id: 'sim-1',
                content: 'Simulated Pusher delta post — prepended to feed.',
                imageUrl: undefined,
                createdAt: new Date().toISOString(),
                authorName: 'Simulated',
              })
            }
          >
            Simulate Pusher Delta
          </button>

          <span className="app__dedupe">Dedupe: {dedupeCount}</span>
        </div>
      </header>

      <main className="app__main">
        {feedError && <p className="app__error">{feedError}</p>}

        <PostComposer onPostCreated={handlePostCreated} />

        <FeedList posts={posts} onLike={handleLike} onCopy={handleCopy} />
      </main>

      <AuthModal isOpen={authModalOpen} onClose={handleAuthClose} />
    </div>
  );
}

export default App;
