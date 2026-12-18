import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createQaServer } from './server.js';
import { logStderr, logErrorStderr } from './utils/logger.js';

// stdout carries ONLY JSON-RPC frames — all diagnostics go to stderr.
logStderr('starting stdio transport (stdout reserved for JSON-RPC)');

serveStdio(() => createQaServer(), {
  onerror: (error) => logErrorStderr('stdio', error),
});
