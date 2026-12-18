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
        <a className="app__brand" href="#" onClick={(e) => e.preventDefault()} aria-label="ex-0 Feed — home">
          <span className="app__brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16" /><path d="m12 4 8 8-8 8" /></svg>
          </span>
          <span className="app__brand__text">
            <span className="app__brand__name">ex-0 Feed</span>
            <span className="app__brand__tagline">Realtime delta sync</span>
          </span>
        </a>

        <div className="app__header__actions">
          {user ? (
            <>
              <span className="app__user-badge">
                <span className="app__user-badge__avatar" aria-hidden="true">
                  {(user.email ?? 'U').charAt(0)}
                </span>
                {user.email ?? 'User'}
              </span>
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
            <button type="button" className="app__btn app__btn--primary" onClick={handleOpenAuth}>
              Sign In
            </button>
          )}

          <button
            type="button"
            className="app__btn app__btn--outline app__btn--icon"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></svg>
            )}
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>
            Simulate Pusher Delta
          </button>

          <span className="app__dedupe" title="Duplicate delta posts dropped by _id">
            <span className="app__dedupe__dot" aria-hidden="true" />
            Dedupe: {dedupeCount}
          </span>
        </div>
      </header>

      <main className="app__main">
        <section className="app__hero">
          <span className="app__hero__eyebrow">
            <span className="app__dedupe__dot" aria-hidden="true" />
            Live feed
          </span>
          <h1 className="app__hero__title">Posts that arrive <em>instantly</em></h1>
          <p className="app__hero__subtitle">
            New posts stream in over Pusher and merge into the feed by delta — no full refetch, no duplicates.
          </p>
        </section>

        {feedError && <p className="app__error">{feedError}</p>}

        <PostComposer onPostCreated={handlePostCreated} />

        <FeedList posts={posts} onLike={handleLike} onCopy={handleCopy} />
      </main>

      <AuthModal isOpen={authModalOpen} onClose={handleAuthClose} />
    </div>
  );
}

export default App;
