# client/AGENTS.md — Frontend Package Override (Monorepo Hierarchy)

Package: `client/` — React 19 + Vite 5 frontend for the 2026 Skills Readiness Dashboard.

## Monorepo scoping

This file overrides `AGENTS.md` at the repository root **for this sub-package only** (monorepo hierarchical override: the file nearest the sub-package takes precedence). Root rules still apply unless overridden here.

## Setup (frontend)

```bash
cd client
npm install
npm run dev        # http://127.0.0.1:5173 (Vite)
npm run typecheck  # tsc --noEmit (strict)
npm run lint       # eslint flat config
npm run test       # vitest run
npm run test:e2e   # playwright test
npm run build      # vite build
```

## Code style (frontend overrides)

- React 19: `createRoot` from `react-dom/client`; no children in void tags; `src={url || undefined}` never `src=""`.
- Checklist: `<input type="checkbox" id={id} />` + `<label htmlFor={id}>...</label>` with `useId()` for stable IDs.
- Styling: plain CSS in `src/index.css` (no Tailwind, no CSS modules) — keep design tokens in one place.
- Data lives in `src/data/skills2026.ts`; UI composes in `src/App.tsx`.

## Test scope (frontend)

- Unit: `client/src/App.test.tsx` (Vitest + jsdom) — render, toggle readiness %, `localStorage` persistence.
- E2E: `client/e2e/skills.spec.ts` (Playwright) — heading, toggle flow, readiness progress bar.
