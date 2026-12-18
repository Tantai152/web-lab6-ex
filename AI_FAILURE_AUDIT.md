# AI Failure Audit — Lab 6 `ex-3`

## Vulnerability 01: Skipping Automated Verification Gates ("Instability Tax")
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Để AI push/merge code trực tiếp mà không có `tsc --noEmit`, ESLint, Vitest hay Playwright E2E trong CI.
- **Risk:** Gặp lỗi runtime và hồi quy giao diện; theo Stack Overflow 2026 có 69.3% dev gặp code AI trông hợp lý nhưng sai.
- **Detection Method:** Kiểm tra `.github/workflows/ci.yml` và chạy thử 4 gates ở local.
- **Engineering Refactor:** Bắt buộc chạy đủ 4 automated quality gates trong GitHub Actions trước khi merge.

## Vulnerability 02: Monolithic Context Drift Without `AGENTS.md`
- **AI Prompt used:** (Cập nhật nếu gặp lỗi khi chạy Zed Agent)
- **AI Generated Code (Error):** Không có `AGENTS.md` ở root/sub-package nên agent tự ý cài gói deprecated hoặc phá vỡ quy chuẩn TS Strict.
- **Risk:** Tốn công sửa lại (Verification Tax) và phá vỡ boundary giữa các package.
- **Detection Method:** Audit cấu trúc repo xem có `AGENTS.md` phân cấp hay chưa.
- **Engineering Refactor:** Thiết lập root `AGENTS.md` chuẩn AAIF và `client/AGENTS.md` override cho frontend.
