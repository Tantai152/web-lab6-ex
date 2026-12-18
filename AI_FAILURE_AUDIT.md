# AI Failure Audit — Lab 6 `ex-2`

## Vulnerability 01: `console.log` Corrupting `stdio` JSON-RPC Stream
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Dùng `console.log("Server started")` trong MCP server chạy `stdio` transport.
- **Risk:** Chèn text thuần vào `stdout` làm hỏng JSON-RPC frame, khiến host LLM mất kết nối hoặc crash parser.
- **Detection Method:** Chạy server qua `stdio` và audit toàn bộ file trong `mcp-server/src/`.
- **Engineering Refactor:** Thay toàn bộ bằng logger ghi strictly vào `stderr` (`console.error` / `process.stderr.write`).

## Vulnerability 02: Unbounded Agent Loop & Unapproved Disk Writes
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Vòng lặp `while (hasToolCall)` không giới hạn số bước và tự động gọi `fs.writeFileSync` khi agent trả patch.
- **Risk:** Đốt sạch token do lặp vô hạn và có nguy cơ phá hỏng mã nguồn trên ổ đĩa.
- **Detection Method:** Review `agent-qa/src/agent.ts` kiểm tra giới hạn bước và cổng xác nhận người dùng.
- **Engineering Refactor:** Áp đặt `stopWhen: isStepCount(20)` và `toolApproval: { applyPatch: 'user-approval' }` trước mọi thao tác ghi file.
