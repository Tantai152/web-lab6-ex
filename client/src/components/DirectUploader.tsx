import { useEffect, useRef, useState } from 'react';
import type { MediaPost } from '../types/media';
import type { DirectUploadApi } from '../hooks/useDirectUpload';

interface DirectUploaderProps {
  api: DirectUploadApi;
  onPostCreated: (post: MediaPost) => void;
}

export function DirectUploader({ api, onPostCreated }: DirectUploaderProps) {
  const { steps, logs, mode, isUploading, putProgress, error, secondsLeft, upload, uploadFakeExecutable, reset } =
    api;
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [caption, setCaption] = useState('');
  const [authorUid] = useState('demo-user');
  const previewRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0] ?? null;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = undefined;
    setFile(next);
    if (next) {
      const url = URL.createObjectURL(next);
      previewRef.current = url;
      setPreviewUrl(url);
    } else {
      setPreviewUrl(undefined);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const post = await upload(file, caption.trim(), authorUid);
    if (post) onPostCreated(post);
  };

  const handleFakeDemo = async () => {
    reset();
    await uploadFakeExecutable();
  };

  const ttlText =
    secondsLeft === null ? '—' : secondsLeft > 0 ? `${secondsLeft}s left` : 'expired';

  return (
    <section className="uploader" aria-label="Direct upload pipeline">
      <form className="uploader__form" onSubmit={handleUpload}>
        <div className="uploader__row">
          <input
            id="uploader-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
          />
          <label className="uploader__file-label" htmlFor="uploader-file">
            Choose image
          </label>
          <span className="uploader__file-name">{file ? file.name : 'No file chosen'}</span>
        </div>

        {previewUrl && (
          <img className="uploader__preview" src={previewUrl || undefined} alt="Selected preview" />
        )}

        <label className="uploader__label" htmlFor="uploader-caption">
          Caption
        </label>
        <textarea
          id="uploader-caption"
          className="uploader__caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="A caption saved as lightweight metadata in step 3…"
          maxLength={1000}
          rows={2}
        />

        <div className="uploader__actions">
          <button type="submit" className="btn btn--primary" disabled={!file || isUploading}>
            {isUploading ? 'Uploading…' : 'Run 3-step upload'}
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleFakeDemo}
            disabled={isUploading}
          >
            Test fake executable (.exe renamed to .jpg)
          </button>
        </div>

        {error && (
          <p className="uploader__error" role="alert">
            {error}
          </p>
        )}
      </form>

      <div className="pipeline">
        <div className="pipeline__meta">
          <span className={mode === 'mock' ? 'badge badge--mock' : 'badge badge--api'}>
            {mode === 'mock' ? 'Mock simulator (offline)' : 'Live API'}
          </span>
          <span className="pipeline__ttl" aria-live="polite">
            Presigned URL TTL: <strong>{ttlText}</strong>
          </span>
        </div>

        <ol className="pipeline__steps">
          {steps.map((step) => (
            <li key={step.id} className={`pipeline__step pipeline__step--${step.status}`}>
              <span className="pipeline__step-status" aria-hidden="true">
                {step.status === 'done' ? '✓' : step.status === 'error' ? '✕' : step.status === 'running' ? '…' : '○'}
              </span>
              <span className="pipeline__step-text">
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </span>
            </li>
          ))}
        </ol>

        <div className="pipeline__progress" aria-hidden="true">
          <div className="pipeline__progress-bar" style={{ width: `${putProgress}%` }} />
        </div>
        <p className="pipeline__progress-label">Direct PUT progress: {putProgress}%</p>

        {logs.length > 0 && (
          <ul className="pipeline__logs" aria-label="Upload log">
            {logs.map((entry) => (
              <li key={entry.id}>
                <time>{entry.at}</time> [{entry.step}] {entry.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
