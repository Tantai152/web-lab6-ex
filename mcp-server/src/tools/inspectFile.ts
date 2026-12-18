import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { z } from 'zod/v4';

export const inspectFileInputSchema = z.object({
  path: z
    .string()
    .min(1)
    .describe('Path of the file to inspect, relative to the allowed workspace root'),
});

export const inspectFileOutputSchema = z.object({
  path: z.string(),
  sizeBytes: z.number(),
  lineCount: z.number(),
  preview: z.string(),
});

export interface InspectFileOk {
  ok: true;
  data: z.infer<typeof inspectFileOutputSchema>;
}

export interface InspectFileError {
  ok: false;
  message: string;
}

export type InspectFileResult = InspectFileOk | InspectFileError;

/** Workspace root the tools are allowed to read from (env-overridable). */
export function workspaceRoot(): string {
  return resolve(process.env.QA_WORKSPACE_ROOT ?? process.cwd());
}

/**
 * Resolves a user-supplied path inside the workspace root and rejects
 * anything that escapes it (path traversal, absolute paths outside root).
 */
export function resolveInsideWorkspace(inputPath: string): string | null {
  const root = workspaceRoot();
  const resolved = resolve(root, inputPath);
  if (resolved !== root && !resolved.startsWith(root + sep)) return null;
  return resolved;
}

export async function inspectFile(inputPath: string): Promise<InspectFileResult> {
  const resolved = resolveInsideWorkspace(inputPath);
  if (!resolved) {
    return {
      ok: false,
      message: `Path traversal rejected: "${inputPath}" escapes the workspace root`,
    };
  }

  try {
    const info = await stat(resolved);
    if (!info.isFile()) {
      return { ok: false, message: `Path is not a file: "${inputPath}"` };
    }
    const content = await readFile(resolved, 'utf8');
    const lines = content.split('\n');
    return {
      ok: true,
      data: {
        path: inputPath,
        sizeBytes: info.size,
        lineCount: lines.length,
        preview: lines.slice(0, 40).join('\n'),
      },
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return { ok: false, message: `Cannot inspect "${inputPath}": ${detail}` };
  }
}
