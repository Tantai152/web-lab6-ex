export type AllowedContentType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';

export interface PresignRequest {
  fileName: string;
  contentType: AllowedContentType;
  fileSize: number;
  authorUid?: string;
  expiresIn?: number;
}

export interface PresignResponse {
  uploadUrl: string;
  key: string;
  contentType: AllowedContentType;
  expiresIn: number;
  expiresAt: number;
  signature: string;
}

/** Lightweight metadata document persisted by POST /api/posts (step 3). */
export interface MediaPost {
  _id: string;
  authorUid: string;
  mediaUrl: string;
  caption: string;
  createdAt: string;
}

export type UploadStepId = 'presign' | 'put' | 'save';

export type StepStatus = 'idle' | 'running' | 'done' | 'error' | 'skipped';

export interface PipelineStep {
  id: UploadStepId;
  label: string;
  detail: string;
  status: StepStatus;
}

export interface UploadLogEntry {
  id: string;
  step: UploadStepId;
  message: string;
  at: string;
}
