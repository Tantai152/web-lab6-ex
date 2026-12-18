import { useCallback, useEffect, useState } from 'react';
import { DirectUploader } from './components/DirectUploader';
import { MediaGallery } from './components/MediaGallery';
import { useDirectUpload } from './hooks/useDirectUpload';
import type { MediaPost } from './types/media';

export default function App() {
  const api = useDirectUpload();
  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    let cancelled = false;
    api.loadPosts().then((loaded) => {
      if (!cancelled && loaded.length > 0) setPosts(loaded);
    });
    return () => {
      cancelled = true;
    };
    // loadPosts is stable (empty deps) — run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePostCreated = useCallback((post: MediaPost) => {
    setPosts((prev) => [post, ...prev.filter((p) => p._id !== post._id)]);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className="app" data-theme={theme}>
      <header className="app__header">
        <div className="app__brand">
          <span className="app__brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16" /><path d="m12 4 8 8-8 8" /></svg>
          </span>
          <span className="app__brand__text">
            <span className="app__brand__name">ex-1 Direct Upload</span>
            <span className="app__brand__tagline">Presign · PUT · Save metadata</span>
          </span>
        </div>

        <div className="app__header__actions">
          <span className={api.mode === 'mock' ? 'badge badge--mock' : 'badge badge--api'}>
            <span className="badge__dot" aria-hidden="true" />
            {api.mode === 'mock' ? 'Offline mock simulator' : 'Live API'}
          </span>
          <button
            type="button"
            className="app__btn app__btn--outline app__btn--icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></svg>
            )}
          </button>
        </div>
      </header>

      <main className="app__main">
        <section className="app__hero">
          <span className="app__hero__eyebrow">
            <span className="badge__dot" aria-hidden="true" />
            Exercise 1.1 + 1.2
          </span>
          <h1 className="app__hero__title">Uploads that <em>skip the server</em></h1>
          <p className="app__hero__subtitle">
            The browser asks Express for a presigned URL, PUTs the binary straight to storage, then
            saves only lightweight JSON metadata. Magic bytes are checked on both ends.
          </p>
          <ol className="app__hero__steps">
            <li><strong>Presign</strong><span>ContentType bound · TTL ≤ 300s · HMAC-SHA256</span></li>
            <li><strong>Direct PUT</strong><span>Binary never touches Express RAM</span></li>
            <li><strong>Save metadata</strong><span>mediaUrl + caption → MongoDB</span></li>
          </ol>
        </section>

        <DirectUploader api={api} onPostCreated={handlePostCreated} />
        <MediaGallery posts={posts} />
      </main>
    </div>
  );
}
