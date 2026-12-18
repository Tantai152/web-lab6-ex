# AGENTS.md — Lab 6 Exercise 3 (AAIF standard)

Repository: `web-lab6-ex` — Exercise 3: Skills Readiness Dashboard + CI verification pipeline.
Standard: Linux Foundation AAIF (AI Agent Interaction Framework).

## 1. Setup

```bash
cd client
npm install
npm run dev        # http://127.0.0.1:5173
npm run typecheck  # tsc --noEmit
npm run lint       # eslint (flat config)
npm run test       # vitest run
npm run test:e2e   # playwright test
npm run build      # vite build
```

Environment: Node 20+, npm 11+. No backend, no MongoDB required — the app runs 100% offline via `localStorage`. Do NOT create `.env`; only `.env.example` may exist.

## 2. Code style

- TypeScript `strict: true` everywhere; `noEmit` for typecheck.
- React 19: `createRoot` from `react-dom/client`; never nest children in void tags (`<input>`, `img`, `<track>`); never pass `src=""` (use `src={url || undefined}`).
- WCAG 2.2 AA: every checkbox/input has `<label htmlFor={id}>` paired with `useId()`, or proper wrapping label; semantic `<button type="button">`.
- Imports use ESM (`type: module`), relative paths without extension in TS source.
- One change at a time; verify with `typecheck` + `test` after each change.

## 3. Boundary restrictions

- `client/` must work fully offline — no `fetch()` to a backend; persist UI state only in `localStorage`.
- No legacy `@modelcontextprotocol/sdk`; no `gridfs-stream`, `multer-gridfs-storage`, or Mongoose 5 callbacks anywhere.
- No real secrets committed; `.env` is gitignored.
- Playwright E2E runs headless in CI; do not add `waitForTimeout` sleeps — use `waitFor` / `expect(...).toBeVisible()`.

## 4. Test commands

| Gate | Command |
|------|---------|
| TypeScript | `cd client && npm run typecheck` |
| Lint | `cd client && npm run lint` |
| Unit tests | `cd client && npm run test` |
| E2E | `cd client && npm run test:e2e` |
| Build | `cd client && npm run build` |

## 5. PR guidelines

- Every PR must pass all 4 CI gates (`.github/workflows/ci.yml`).
- Accessibility changes require a manual check of label/checkbox pairing.
- `localStorage` behavior must be covered by at least one Vitest test.
- Keep diffs atomic — one logical change per commit.
