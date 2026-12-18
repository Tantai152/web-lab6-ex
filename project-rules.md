# Project Rules — Lab 6 Exercise 2 (ex-2: 2.1 + 2.2)

## Tech Stack & Architecture
- `mcp-server/`: Custom MCP Server v2 (`@modelcontextprotocol/server`, `zod/v4`, TypeScript `strict: true`).
- `agent-qa/`: Bounded QA Agent (`@google/genai`, `ToolLoopAgent` pattern, TypeScript `strict: true`).
- `mcp.config.json`: Khai báo kết nối `@playwright/mcp`, `chrome-devtools-mcp` và custom local MCP server.

## Strict Code Contracts (Exercise 2.1 & 2.2)
- **2.1 (Custom MCP Server v2 — Spec 2026-07-28):**
  - BẮT BUỘC dùng `@modelcontextprotocol/server` kết hợp `zod/v4` (CẤM dùng legacy v1 `@modelcontextprotocol/sdk`).
  - Mọi tool phải đăng ký bằng `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`.
  - **`stdio` discipline:** Chỉ ghi JSON-RPC frames hợp lệ ra `stdout`. Mọi log, debug, diagnostic BẮT BUỘC dùng `console.error` / `process.stderr.write` (`stderr`).
  - **Streamable HTTP security:** Chỉ bind `127.0.0.1` và kiểm tra chặt header `Origin` (trả HTTP `403` nếu origin không hợp lệ / mismatch).
  - **Error frame protocol:** Với lỗi runtime dự kiến (file không tồn tại, validate sai), trả về `{ isError: true, content: [{ type: 'text', text: '...' }] }` trong JSON-RPC response, KHÔNG crash/kill process.
- **2.2 (Bounded ToolLoopAgent & QA MCP Loop):**
  - `ToolLoopAgent` BẮT BUỘC có giới hạn vòng lặp: `stopWhen: isStepCount(20)`.
  - Mọi hành động ghi/sửa file BẮT BUỘC có cổng Human-in-the-Loop: `toolApproval: { applyPatch: 'user-approval' }`.
  - Tích hợp `@google/genai` SDK hỗ trợ kết nối remote Streamable HTTP MCP.
  - Cấu hình rõ `@playwright/mcp` (`browser_snapshot` lấy accessibility tree) và `chrome-devtools-mcp` (đo LCP, INP, network waterfall, console errors).

## Local Environment Safety
- CHỈ tạo `.env.example`, tuyệt đối không hardcode `GEMINI_API_KEY`.
- `agent-qa/` BẮT BUỘC có chế độ `--mock` / offline fallback tự động khi thiếu `GEMINI_API_KEY` để vẫn chạy thử trọn vẹn vòng lặp kiểm tra, `stopWhen: isStepCount(20)` và Human-in-the-Loop `applyPatch` prompt mà không crash.
