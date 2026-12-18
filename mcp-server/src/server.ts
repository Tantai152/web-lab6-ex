import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';
import {
  inspectFile,
  inspectFileInputSchema,
  inspectFileOutputSchema,
  resolveInsideWorkspace,
} from './tools/inspectFile.js';
import {
  auditAccessibility,
  auditAccessibilityInputSchema,
  auditAccessibilityOutputSchema,
} from './tools/auditA11y.js';
import { logStderr } from './utils/logger.js';

type TextResult =
  | { content: [{ type: 'text'; text: string }]; structuredContent: Record<string, unknown> }
  | { isError: true; content: [{ type: 'text'; text: string }] };

function okResult(data: Record<string, unknown>): TextResult {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], structuredContent: data };
}

function errorResult(message: string): TextResult {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

const proposePatchInputSchema = z.object({
  path: z.string().min(1).describe('Workspace-relative file the patch would modify'),
  summary: z.string().min(1).describe('Human-readable summary of the proposed change'),
  patch: z.string().min(1).describe('Unified-diff style patch text to propose (never applied here)'),
});

const proposePatchOutputSchema = z.object({
  path: z.string(),
  summary: z.string(),
  patch: z.string(),
  requiresApproval: z.literal(true),
  applied: z.literal(false),
});

export function createQaServer(): McpServer {
  const server = new McpServer({ name: 'lab6-qa-server', version: '0.1.0' });

  server.registerTool(
    'inspectComponent',
    {
      description:
        'Inspect a workspace file (path-traversal guarded): size, line count and a source preview.',
      inputSchema: inspectFileInputSchema,
      outputSchema: inspectFileOutputSchema,
    },
    async ({ path }) => {
      const result = await inspectFile(path);
      if (!result.ok) return errorResult(result.message);
      return okResult(result.data);
    },
  );

  server.registerTool(
    'auditAccessibility',
    {
      description:
        'Audit HTML/JSX for missing <label> associations, clickable <div>s, empty src="" attributes and deprecated <center> tags.',
      inputSchema: auditAccessibilityInputSchema,
      outputSchema: auditAccessibilityOutputSchema,
    },
    async (input) => {
      const result = await auditAccessibility(input);
      if (!result.ok) return errorResult(result.message);
      return okResult(result.data);
    },
  );

  server.registerTool(
    'proposePatch',
    {
      description:
        'Propose a patch for human approval. NEVER applies changes — returns the proposal with requiresApproval=true so the agent can gate it behind Human-in-the-Loop approval.',
      inputSchema: proposePatchInputSchema,
      outputSchema: proposePatchOutputSchema,
    },
    async ({ path, summary, patch }) => {
      if (!resolveInsideWorkspace(path)) {
        return errorResult(`Path traversal rejected: "${path}" escapes the workspace root`);
      }
      logStderr(`proposePatch received for ${path} (not applied, awaiting approval)`);
      return okResult({ path, summary, patch, requiresApproval: true, applied: false });
    },
  );

  return server;
}
