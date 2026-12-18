# Project Rules — Lab 6 Exercise 3 (ex-3: 3.1 + 3.2)

## Tech Stack & Versions
- Root Governance: `AGENTS.md` (chuẩn Linux Foundation AAIF) + `client/AGENTS.md` (minh họa monorepo scoping override).
- CI Pipeline: `.github/workflows/ci.yml` chạy đủ 4 quality gates: `tsc --noEmit`, ESLint, Vitest, Playwright E2E.
- Demo App (`client/`): React 19, TypeScript (`strict: true`), Vite 5 (`"^5.4.0"`), **`"@vitejs/plugin-react": "^4.3.0"`** (BẮT BUỘC khóa bản 4.3.0), `vitest`, `@testing-library/react`, `@playwright/test`.

## Strict Code Contracts (Exercise 3.1 & 3.2)
- **3.1 (AGENTS.md Standard & Verification CI Gates):**
  - `AGENTS.md` ở root mô tả environment setup, test commands, code style, boundary restrictions và PR guidelines.
  - Có `client/AGENTS.md` thể hiện rõ nguyên tắc kế thừa monorepo (file gần sub-package ưu tiên cao hơn root).
  - GitHub Actions workflow `.github/workflows/ci.yml` BẮT BUỘC chạy 4 bước tuần tự:
    1. `tsc --noEmit` (zero type errors)
    2. `eslint` (formatting & security boundaries)
    3. `vitest run` (unit & bug-reproduction tests)
    4. `playwright test` (E2E headless browser verification)
- **3.2 (2026 Job-Winning Skills Matrix):**
  - Tài liệu `SKILLS_MATRIX_2026.md` ghi nhận dữ liệu thị trường (Stanford Aug 2026: -19% entry-level hiring; Stack Overflow 2026: 69.3% gặp code AI sai nhưng nhìn hợp lý) và 6 kỹ năng phân biệt ứng viên (TS Strict + Zod, React 19/Vite/Next 16, PostgreSQL + Auth/Security, CI/CD & Observability, AI Verification, MCP & WCAG 2.2 AA).
  - Giao diện `client/` hiển thị trực quan checklist tự đánh giá 6 kỹ năng 2026 (lưu state qua `localStorage`, hoạt động hoàn toàn offline không cần backend/MongoDB).

## React 19 & Local Environment Safety
- KHÔNG lồng children vào void tags (`<input>`, `<img>`, `<track>`), KHÔNG truyền `src=""`.
- KHÔNG hardcode secret; chỉ dùng `.env.example`.
