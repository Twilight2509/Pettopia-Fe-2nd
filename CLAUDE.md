# Pettopia-Fe

Monorepo (pnpm workspace), 2 independent Next.js 16 (App Router) + React 19 + TS + Tailwind 4 apps. One `pnpm-lock.yaml` at the root.

| App | Dir | Port | Users |
|---|---|---|---|
| Customer | `pettopia-fe/` | 4001 | pet owners: pets, appointments, community, payment |
| Partner | `pettopia-clinic-fe/` | 4000 | Admin / Staff / Clinic / Vet / User(applicant) dashboards |

Backend (separate repo): `NEXT_PUBLIC_PETTOPIA_API_URL` (default `http://localhost:3000/api/v1`).
File map: see `docs/PROJECT_STRUCTURE.md` — read it only when you need to locate files.

## Token rules
- Ask which app if the task is ambiguous; work in ONE app dir only.
- Locate with grep/glob first; read only the needed range (offset/limit). Never read whole large pages (>400 lines) without need.
- Never read: `node_modules/`, `.next/`, `package-lock.json`, `database.json`, `public/`, images.
- No exploratory sweeps of the whole repo; no re-reading files already in context.
- Answers: short, code-first, no summaries of what was changed unless asked.
- Edits: minimal diffs via edit tool; don't rewrite whole files; no new comments/docs unless asked.

## Code conventions
- Path alias `@/*` -> `<app>/src/*`.
- API calls live in `src/services/<domain>/*Service.ts` (axios instance + Bearer token from `localStorage.authToken`). New code should call services, not axios/fetch directly (some legacy pages still do).
- Page structure: keep `page.tsx` thin (<300 lines); put page-local pieces in Next private folders next to it: `_components/`, `_hooks/use*.ts` (state + fetching), `_utils.ts`, `_types.ts`. Reusable cross-page components go in `src/components/<domain>/`.
- Large files (grep before reading): `fe/services/petcare/petService.ts`, `clinic-fe/services/partner/veterianrianService.ts`.
- Route guard: `src/proxy.ts` (Next 16 replacement of middleware), role read from cookie `userRole`.
- Shared UI: `import { Spinner, LoadingState, EmptyState, Modal } from '@/components/ui'` (+ `Pagination` in clinic-fe); `cn()` in `@/utils/cn`. Use these instead of hand-written spinners/overlays. Global `.animate-fadeIn/scaleIn/slideUp` in `globals.css` (no styled-jsx keyframes).
- clinic-fe role layouts (`admin|clinic|staff|user|vet/layout.tsx`) all wrap `components/layout/DashboardLayout.tsx`.
- Toasts: `src/contexts/ToastContext.tsx`. Pages are `'use client'` components under `src/app/**/page.tsx`.
- UI text is Vietnamese; keep files UTF-8 (PowerShell 5.1 `Get-Content` shows mojibake — use the read tool).
- Two apps duplicate some files (`proxy.ts`, `utils/jwt.ts`, `utils/cookieHelper.ts`, `ToastContext`, `Toast`, `NotificationBell`, auth forms). Change both only if the user asks.

## Commands (pnpm only — do not use npm/yarn)
- Root: `pnpm install` · `pnpm dev:fe` · `pnpm dev:clinic` · `pnpm build` · `pnpm typecheck`
- One app: `pnpm --filter pettopia-fe <script>` (or run `pnpm dev` inside the app dir)
- Add a dependency: `pnpm --filter <app> add <pkg>`
