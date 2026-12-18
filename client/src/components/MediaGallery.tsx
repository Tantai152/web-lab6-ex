import type { MediaPost } from '../types/media';

interface MediaGalleryProps {
  posts: MediaPost[];
}

export function MediaGallery({ posts }: MediaGalleryProps) {
  return (
    <section className="gallery" aria-label="Uploaded media metadata gallery">
      <div className="gallery__heading">
        <h2>Metadata gallery</h2>
        <span className="gallery__count" aria-live="polite">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="gallery__empty">
          <strong>No uploads yet</strong>
          <p>Run the 3-step upload above — the saved metadata record will appear here.</p>
        </div>
      ) : (
        <ul className="gallery__grid">
          {posts.map((post) => (
            <li key={post._id} className="gallery-card">
              <img
                className="gallery-card__image"
                src={post.mediaUrl || undefined}
                alt={post.caption || 'Uploaded media'}
              />
              <div className="gallery-card__body">
                <p className="gallery-card__caption">{post.caption || '(no caption)'}</p>
                <p className="gallery-card__meta">
                  <span>{post.authorUid}</span>
                  <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time>
                </p>
                <code className="gallery-card__id">{post._id}</code>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
