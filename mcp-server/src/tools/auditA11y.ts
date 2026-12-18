import { readFile } from 'node:fs/promises';
import { z } from 'zod/v4';
import { resolveInsideWorkspace } from './inspectFile.js';

export const auditAccessibilityInputSchema = z.object({
  path: z.string().min(1).optional().describe('Workspace-relative file to audit'),
  html: z.string().optional().describe('Inline HTML/JSX snippet to audit instead of a file'),
});

export const a11yFindingSchema = z.object({
  rule: z.enum(['missing-label', 'clickable-div', 'empty-src', 'deprecated-center']),
  severity: z.enum(['error', 'warning']),
  line: z.number(),
  message: z.string(),
  snippet: z.string(),
});

export const auditAccessibilityOutputSchema = z.object({
  source: z.string(),
  findings: z.array(a11yFindingSchema),
  errorCount: z.number(),
  warningCount: z.number(),
  passed: z.boolean(),
});

export type A11yFinding = z.infer<typeof a11yFindingSchema>;
export type AuditResult =
  | { ok: true; data: z.infer<typeof auditAccessibilityOutputSchema> }
  | { ok: false; message: string };

function lineOf(content: string, index: number): number {
  return content.slice(0, index).split('\n').length;
}

function snippetAt(content: string, index: number): string {
  const line = content.slice(content.lastIndexOf('\n', Math.max(0, index - 1)) + 1);
  const end = line.indexOf('\n');
  return (end === -1 ? line : line.slice(0, end)).trim().slice(0, 160);
}

/** Static accessibility checks over HTML/JSX source text. */
export function analyzeA11y(content: string, source: string): A11yFinding[] {
  const findings: A11yFinding[] = [];

  // Deprecated <center> element.
  for (const match of content.matchAll(/<center[\s>]/gi)) {
    findings.push({
      rule: 'deprecated-center',
      severity: 'error',
      line: lineOf(content, match.index ?? 0),
      message: 'Deprecated <center> element — use CSS text-align / flex centering instead.',
      snippet: snippetAt(content, match.index ?? 0),
    });
  }

  // Empty src="" (React 19: always src={url || undefined}).
  for (const match of content.matchAll(/\bsrc\s*=\s*(""|'')/g)) {
    findings.push({
      rule: 'empty-src',
      severity: 'error',
      line: lineOf(content, match.index ?? 0),
      message: 'Empty src="" attribute — pass src={url || undefined} to avoid a stray request.',
      snippet: snippetAt(content, match.index ?? 0),
    });
  }

  // Clickable <div> instead of a semantic <button>.
  for (const match of content.matchAll(/<div\b[^>]*\bonClick\s*=/gi)) {
    findings.push({
      rule: 'clickable-div',
      severity: 'error',
      line: lineOf(content, match.index ?? 0),
      message: 'Clickable <div> — use a semantic <button type="button"> for keyboard access.',
      snippet: snippetAt(content, match.index ?? 0),
    });
  }

  // Form controls without an associated <label>.
  const labelTargets = new Set<string>();
  for (const match of content.matchAll(/<label\b[^>]*\bhtmlFor\s*=\s*["']([^"']+)["']/gi)) {
    labelTargets.add(match[1]);
  }
  for (const match of content.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)) {
    labelTargets.add(match[1]);
  }

  for (const match of content.matchAll(/<(input|textarea|select)\b[^>]*>/gi)) {
    const tag = match[0];
    if (/\btype\s*=\s*["'](hidden|submit|button)["']/i.test(tag)) continue;
    if (/\baria-label\s*=/.test(tag) || /\baria-labelledby\s*=/.test(tag)) continue;
    const id = /\bid\s*=\s*["']([^"']+)["']/.exec(tag)?.[1];
    if (id && labelTargets.has(id)) continue;
    findings.push({
      rule: 'missing-label',
      severity: 'error',
      line: lineOf(content, match.index ?? 0),
      message:
        'Form control has no associated <label htmlFor> (or aria-label) — screen readers cannot name it.',
      snippet: snippetAt(content, match.index ?? 0),
    });
  }

  return findings.sort((a, b) => a.line - b.line);
}

export async function auditAccessibility(input: {
  path?: string;
  html?: string;
}): Promise<AuditResult> {
  let content: string;
  let source: string;

  if (input.html !== undefined) {
    content = input.html;
    source = '<inline html>';
  } else if (input.path) {
    const resolved = resolveInsideWorkspace(input.path);
    if (!resolved) {
      return { ok: false, message: `Path traversal rejected: "${input.path}" escapes the workspace root` };
    }
    try {
      content = await readFile(resolved, 'utf8');
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      return { ok: false, message: `Cannot read "${input.path}": ${detail}` };
    }
    source = input.path;
  } else {
    return { ok: false, message: 'Provide either "path" or "html" to audit' };
  }

  const findings = analyzeA11y(content, source);
  const errorCount = findings.filter((f) => f.severity === 'error').length;
  return {
    ok: true,
    data: {
      source,
      findings,
      errorCount,
      warningCount: findings.length - errorCount,
      passed: errorCount === 0,
    },
  };
}
