/**
 * MCP stdio discipline: stdout is reserved exclusively for JSON-RPC frames.
 * Every diagnostic line MUST go to stderr.
 */
export function logStderr(message: string): void {
  process.stderr.write(`[lab6-qa-server] ${message}\n`);
}

export function logErrorStderr(scope: string, err: unknown): void {
  const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  process.stderr.write(`[lab6-qa-server] ERROR ${scope}: ${detail}\n`);
}
