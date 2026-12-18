# Skills Matrix 2026 — Lab 6 Exercise 3.2

Job-winning skills for frontend engineers in 2026, with market context and the
interactive dashboard in `client/` (Skills Readiness Tracker).

## Market data (August 2026)

| Source | Statistic | Signal |
|--------|-----------|--------|
| Stanford Hiring Analysis | **-19%** entry-level hiring (ages 22–25) | Junior roles are shrinking; raw "I know React" is not enough |
| Stack Overflow Developer Survey 2026 | **69.3%** encounter plausible-but-incorrect AI-generated code | AI fluency ≠ code correctness; verification is the differentiator |
| Tech-lead trust survey | **48%** of tech leads trust AI PRs only when backed by automated tests | Tests, types, and CI gates are the trust layer for AI-assisted code |

## 6 differentiators

1. **Strict Typing & Runtime Schemas** — TypeScript `strict: true` + Zod runtime validation. Types catch mistakes at compile time; schemas catch them at the wire.
2. **Modern Component Architectures** — React 19 (`createRoot`, no void-tag children, `src={url || undefined}`), Vite 5 build tooling.
3. **Robust Backend & Security** — PostgreSQL, OAuth 2.1, XSS/CSRF guardrails (this lab's `client/` is offline-only; backend security patterns documented for extension).
4. **Automated CI/CD & Observability** — Vitest unit tests, Playwright E2E, GitHub Actions 4-gate CI (`tsc --noEmit` → `eslint` → `vitest run` → `playwright test`), Sentry/OpenTelemetry traces.
5. **AI Verification Discipline** — Never ship AI-generated code without a failing test first; every AI PR must be backed by automated tests.
6. **MCP Tooling & Accessibility** — Model Context Protocol servers (v2 split SDK), WCAG 2.2 AA / EAA conformance: `<label htmlFor>` + `useId()`, semantic buttons, keyboard navigation.

## Local verification

```bash
cd client
npm run typecheck   # gate 1
npm run lint        # gate 2
npm run test        # gate 3 (vitest)
npm run test:e2e    # gate 4 (playwright)
npm run build       # production build
```
