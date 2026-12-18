import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AllowedContentType,
  MediaPost,
  PipelineStep,
  PresignResponse,
  StepStatus,
  UploadLogEntry,
  UploadStepId,
} from '../types/media';
import { CONTENT_TYPE_BY_DETECTED, detectFileImageType } from '../utils/magicBytes';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:3001';
const PRESIGN_TTL_SECONDS = 300;

type PipelineMode = 'api' | 'mock';

interface CreatePostResponse {
  post: MediaPost;
}

function initialSteps(): PipelineStep[] {
  return [
    { id: 'presign', label: '1 · Request presigned URL', detail: 'POST /api/media/presign', status: 'idle' },
    { id: 'put', label: '2 · Direct PUT to storage', detail: 'Binary bypasses the Express server', status: 'idle' },
    { id: 'save', label: '3 · Save metadata', detail: 'POST /api/posts (lightweight JSON)', status: 'idle' },
  ];
}

function isConnectionError(err: unknown): boolean {
  return err instanceof TypeError; // fetch() rejects with TypeError on ERR_CONNECTION_REFUSED
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useDirectUpload() {
  const [steps, setSteps] = useState<PipelineStep[]>(initialSteps);
  const [logs, setLogs] = useState<UploadLogEntry[]>([]);
  const [mode, setMode] = useState<PipelineMode>('api');
  const [isUploading, setIsUploading] = useState(false);
  const [putProgress, setPutProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const logSeq = useRef(0);

  // Presigned-URL countdown (expiresIn <= 300s, bound server-side).
  useEffect(() => {
    if (expiresAt === null) {
      setSecondsLeft(null);
      return;
    }
    const tick = () => setSecondsLeft(Math.max(0, expiresAt - Math.floor(Date.now() / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const log = useCallback((step: UploadStepId, message: string) => {
    logSeq.current += 1;
    const entry: UploadLogEntry = {
      id: `log-${Date.now()}-${logSeq.current}`,
      step,
      message,
      at: new Date().toLocaleTimeString(),
    };
    setLogs((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const setStep = useCallback((id: UploadStepId, status: StepStatus, detail?: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status, detail: detail ?? s.detail } : s)),
    );
  }, []);

  const reset = useCallback(() => {
    setSteps(initialSteps());
    setLogs([]);
    setError(null);
    setPutProgress(0);
    setExpiresAt(null);
  }, []);

  const putWithProgress = useCallback(
    (url: string, file: File, contentType: AllowedContentType): Promise<string> =>
      new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', url);
        xhr.setRequestHeader('Content-Type', contentType);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setPutProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText) as { mediaUrl?: string };
              resolve(data.mediaUrl ?? url);
            } catch {
              resolve(url);
            }
          } else {
            reject(new Error(`Direct PUT failed (${xhr.status}): ${xhr.responseText}`));
          }
        };
        xhr.onerror = () => reject(new TypeError('Direct PUT network error'));
        xhr.send(file);
      }),
    [],
  );

  /**
   * Runs the 3-step direct-upload pipeline. Any connection failure switches
   * the remaining steps to the in-browser mock simulator so the demo works
   * end-to-end with no backend or MongoDB running.
   */
  const upload = useCallback(
    async (file: File, caption: string, authorUid = 'demo-user'): Promise<MediaPost | null> => {
      setError(null);
      setPutProgress(0);
      setSteps(initialSteps());
      setLogs([]);
      setExpiresAt(null);
      setMode('api');
      setIsUploading(true);

      try {
        // Magic-byte pre-check — reject fakes before any network call.
        const detected = await detectFileImageType(file);
        if (!detected) {
          const message =
            'Rejected: file magic bytes are not JPEG/PNG/WEBP/GIF (possible executable renamed).';
          setError(message);
          setStep('presign', 'error', message);
          log('presign', message);
          return null;
        }
        const contentType = CONTENT_TYPE_BY_DETECTED[detected];
        log('presign', `Magic bytes OK → ${detected} (${contentType}), ${file.size} bytes`);

        // ---- Step 1: request presigned URL -------------------------------
        setStep('presign', 'running');
        let presign: PresignResponse | null = null;
        let offline = false;
        try {
          const res = await fetch(`${API_BASE}/api/media/presign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              contentType,
              fileSize: file.size,
              authorUid,
              expiresIn: PRESIGN_TTL_SECONDS,
            }),
          });
          if (!res.ok) throw new Error(`Presign failed (${res.status}): ${await res.text()}`);
          presign = (await res.json()) as PresignResponse;
        } catch (err) {
          if (!isConnectionError(err)) throw err;
          offline = true;
        }

        if (offline || !presign) {
          setMode('mock');
          log('presign', 'Backend unreachable (ERR_CONNECTION_REFUSED) — using mock simulator');
          await delay(450);
          presign = {
            uploadUrl: 'mock://storage/upload',
            key: `uploads/${authorUid}/mock-${Date.now()}-${file.name}`,
            contentType,
            expiresIn: PRESIGN_TTL_SECONDS,
            expiresAt: Math.floor(Date.now() / 1000) + PRESIGN_TTL_SECONDS,
            signature: 'mock-signature',
          };
        }
        setExpiresAt(presign.expiresAt);
        setStep(
          'presign',
          'done',
          `TTL ${presign.expiresIn}s · ContentType bound: ${presign.contentType}`,
        );
        log('presign', `Presigned URL issued for ${presign.key} (expires in ${presign.expiresIn}s)`);

        // ---- Step 2: direct binary PUT ------------------------------------
        setStep('put', 'running');
        let mediaUrl: string;
        if (mode === 'mock' || presign.uploadUrl.startsWith('mock://')) {
          for (let p = 20; p <= 100; p += 20) {
            setPutProgress(p);
            await delay(140);
          }
          mediaUrl = URL.createObjectURL(file);
          log('put', 'Mock PUT complete — object stored, CDN URL minted locally');
        } else {
          mediaUrl = await putWithProgress(presign.uploadUrl, file, contentType);
          log('put', `Direct PUT complete → ${mediaUrl}`);
        }
        setStep('put', 'done', `Uploaded ${file.size} bytes at 100%`);

        // ---- Step 3: persist lightweight metadata --------------------------
        setStep('save', 'running');
        let saved: MediaPost;
        if (presign.uploadUrl.startsWith('mock://')) {
          await delay(350);
          saved = {
            _id: `mock-${Date.now()}`,
            authorUid,
            mediaUrl,
            caption,
            createdAt: new Date().toISOString(),
          };
          log('save', 'Mock metadata saved locally (backend offline)');
        } else {
          try {
            const res = await fetch(`${API_BASE}/api/posts`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ authorUid, mediaUrl, caption }),
            });
            if (!res.ok) throw new Error(`Save metadata failed (${res.status})`);
            saved = ((await res.json()) as CreatePostResponse).post;
            log('save', `Metadata persisted with _id ${saved._id}`);
          } catch (err) {
            if (!isConnectionError(err)) throw err;
            saved = {
              _id: `mock-${Date.now()}`,
              authorUid,
              mediaUrl,
              caption,
              createdAt: new Date().toISOString(),
            };
            setMode('mock');
            log('save', 'Metadata endpoint unreachable — saved to mock gallery instead');
          }
        }
        setStep('save', 'done', `Stored _id ${saved._id}`);
        return saved;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setError(message);
        setSteps((prev) =>
          prev.map((s) => (s.status === 'running' ? { ...s, status: 'error' as StepStatus } : s)),
        );
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [log, putWithProgress, setStep],
  );

  /** Builds an .exe payload renamed to .jpg to prove magic-byte rejection. */
  const uploadFakeExecutable = useCallback(async (): Promise<null> => {
    const mzHeader = new Uint8Array(64);
    mzHeader[0] = 0x4d; // 'M'
    mzHeader[1] = 0x5a; // 'Z' — DOS/PE executable signature, not JPEG (FF D8 FF)
    const fake = new File([mzHeader], 'evil.jpg', { type: 'image/jpeg' });
    await upload(fake, 'Fake executable demo');
    return null;
  }, [upload]);

  const loadPosts = useCallback(async (): Promise<MediaPost[]> => {
    try {
      const res = await fetch(`${API_BASE}/api/posts`);
      if (!res.ok) throw new Error(`GET /api/posts failed (${res.status})`);
      const data = (await res.json()) as { posts: MediaPost[] };
      return data.posts;
    } catch {
      return []; // offline — App merges these with locally saved mock posts
    }
  }, []);

  return {
    steps,
    logs,
    mode,
    isUploading,
    putProgress,
    error,
    secondsLeft,
    expiresAt,
    upload,
    uploadFakeExecutable,
    reset,
    loadPosts,
  };
}

export type DirectUploadApi = ReturnType<typeof useDirectUpload>;
