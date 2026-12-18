# Task Decomposition — Lab 6 `ex-2` (Exercise 2.1 + 2.2)

- [x] **Task 1 (2.1): Scaffold `mcp-server/` with MCP v2 SDK & `zod/v4`**
  Tạo `mcp-server/package.json` (`@modelcontextprotocol/server`, `zod`, TypeScript strict), `tsconfig.json`, `src/utils/logger.ts` (chỉ ghi ra `stderr`), và `src/tools/inspectFile.ts` (chặn path traversal, trả `{ isError: true, content: [{ type: 'text', text }] }` khi lỗi).
- [x] **Task 2 (2.1): Register Custom MCP Tools via `server.registerTool`**
  Tạo `mcp-server/src/tools/auditA11y.ts` và `mcp-server/src/server.ts` đăng ký các tool (`inspectComponent`, `auditAccessibility`, `proposePatch`) bằng `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`.
- [x] **Task 3 (2.1): Implement `stdio` & Hardened Streamable HTTP Transports**
  Tạo `mcp-server/src/stdio.ts` (chỉ ghi JSON-RPC ra `stdout`) và `mcp-server/src/http.ts` (bind `127.0.0.1`, validate `Origin` allowlist trả HTTP `403` khi sai).
- [x] **Task 4 (2.2): Configure `mcp.config.json` for Playwright & DevTools MCP**
  Tạo `mcp.config.json` ở root cấu hình kết nối `@playwright/mcp` (`browser_snapshot`), `chrome-devtools-mcp` (LCP/INP/network/console), và custom `lab6-qa-server`.
- [ ] **Task 5 (2.2): Implement Bounded `ToolLoopAgent` in `agent-qa/`**
  Tạo `agent-qa/package.json` (`@google/genai`, `zod`, TypeScript strict), `tsconfig.json`, `src/agent.ts` (`stopWhen: isStepCount(20)`, `toolApproval: { applyPatch: 'user-approval' }`), và `src/cli.ts` hỗ trợ chế độ chạy live (khi có `GEMINI_API_KEY`) lẫn offline mock simulation (khi không có key).
- [ ] **Task 6: Verify Typecheck, HTTP 403 Origin Guard, Error Frames & Build**
  Chạy `npm run typecheck` và `npm run build` cho cả `mcp-server/` và `agent-qa/`, kèm script smoke-test `agent-qa` ở chế độ offline để xác nhận loop cap, Human-in-the-Loop approval gate và error frame protocol.
