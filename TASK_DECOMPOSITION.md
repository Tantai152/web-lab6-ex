# Task Decomposition — Lab 6 `ex-3` (Exercise 3.1 + 3.2)

- [x] **Task 1 (3.1): Author Root `AGENTS.md` & Scoped `client/AGENTS.md`**
  Tạo `AGENTS.md` chuẩn AAIF ở root (setup, commands, code style, boundary rules, PR checklist) và `client/AGENTS.md` minh họa monorepo scoping override cho package frontend.
- [ ] **Task 2 (3.2): Create `SKILLS_MATRIX_2026.md` & Interactive Data Module**
  Tạo `SKILLS_MATRIX_2026.md` ở root tổng hợp dữ liệu Stanford Aug 2026 (-19%), Stack Overflow 2026 (69.3%), và 6 kỹ năng trọng tâm 2026.
- [ ] **Task 3 (3.1): Scaffold `client/` React 19 + Vite 5 + TS Strict + ESLint**
  Khởi tạo `client/package.json` (khóa `"@vitejs/plugin-react": "^4.3.0"`), `tsconfig.json` (`strict: true`), `vite.config.ts`, `eslint.config.js`, `index.html`, `src/main.tsx` (`createRoot`), `src/data/skills2026.ts`. Cài đặt dependencies trong `client/`.
- [ ] **Task 4 (3.2): Build 2026 Skills Readiness Tracker UI**
  Tạo `client/src/App.tsx` và `client/src/index.css` hiển thị 2 thẻ thống kê (Stanford -19%, Stack Overflow 69.3%), bảng/danh sách 6 kỹ năng 2026 có checkbox lưu `localStorage`, thanh % tiến độ, và đảm bảo chuẩn WCAG 2.2 AA (`<label>`, semantic `<button>`).
- [ ] **Task 5 (3.1): Add Vitest Unit Tests & Playwright E2E Suite**
  Cấu hình `client/vitest.config.ts` và viết `client/src/App.test.tsx` (test render, toggle kỹ năng cập nhật % và bug-reproduction edge case). Cấu hình `client/playwright.config.ts` và viết `client/e2e/skills.spec.ts` kiểm tra luồng người dùng cốt lõi.
- [ ] **Task 6 (3.1): Configure `.github/workflows/ci.yml` & Run Local Gates**
  Tạo `.github/workflows/ci.yml` chạy đủ 4 gates (`tsc --noEmit`, `eslint`, `vitest run`, `playwright test`). Chạy verify local (`typecheck`, `lint`, `test`, `build`) trong `client/` đảm bảo 0 lỗi.
