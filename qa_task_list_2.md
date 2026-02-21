# QA Lead Report — Task List (Round 2)

> **Generated:** February 15, 2026
> **Status:** Post-audit task tracker with agent-ready prompts
> **Workspace:** `adrians-ai-workshop`
> **Context:** Issues discovered after all Round 1 QA tasks were marked resolved. The app is non-functional — clients and engagements routes return `net::ERR_EMPTY_RESPONSE` or `500 Authentication error`.

---

## 🔴 P0 — Critical / Blocking

### [x] 1. Stale Compiled `.js` / `.d.ts` Files Override TypeScript Source — Server Loads Wrong Code

**Severity:** 🔴 Critical — Root cause of `net::ERR_EMPTY_RESPONSE` and `500 Authentication error` on all API routes
**Files:** All `src/**/*.js`, `src/**/*.d.ts`, `src/**/*.js.map`, `src/**/*.d.ts.map` files
**Root Cause:** Previous `tsc` builds left compiled `.js`, `.d.ts`, `.js.map`, and `.d.ts.map` files in the `src/` directory alongside the `.ts` source files. With `"module": "nodenext"` in `tsconfig.json`, Node.js module resolution prefers `index.js` over `index.ts` when both exist in the same directory. Confirmed via `require.resolve('./src/routes')` which returns `src/routes/index.js` (the stale compiled version) instead of `src/routes/index.ts`.

The stale `src/routes/index.js` is missing critical routes added in Round 1 (`auth.routes`, `dashboard.routes`, `lineOfService.routes`) and applies `authMiddleware` before auth routes (no public login/register). The stale `src/middleware/auth.middleware.js` uses the old pre-JWT auth logic that returns `500 "Authentication error"` on any database error, instead of the updated version with JWT support and dev-mode fallback.

**Evidence:**
- `require.resolve('./src/routes')` → `src/routes/index.js` (stale, missing 3 route modules)
- `require.resolve('./src/middleware/auth.middleware')` → `src/middleware/auth.middleware.ts` (correct, but loaded FROM the stale index.js via CommonJS `require`)
- Health endpoint responds 200 OK (loaded from `app.ts` directly)
- `GET /api/clients` with valid user ID returns `500 {"error":"Authentication error"}` (from stale `.js` middleware)
- 23 stale `.js` files + 23 stale `.d.ts` files in `src/`
- 9 stale `.js` files in `frontend/src/`

**Agent Prompt:**
> You are a **DevOps / build engineer** working on a TypeScript project in `adrians-ai-workshop/`.
>
> Previous `tsc` builds left compiled `.js`, `.d.ts`, `.js.map`, and `.d.ts.map` files inside `src/` alongside the `.ts` source files. With `"module": "nodenext"` in `tsconfig.json`, Node.js resolves `index.js` before `index.ts`, so the runtime loads stale compiled code instead of the current TypeScript source. This causes the server to use outdated route definitions and middleware, breaking all API endpoints.
>
> **Task:**
> 1. Delete ALL `.js`, `.js.map`, `.d.ts`, and `.d.ts.map` files from `src/` recursively. These are stale build artifacts that should not co-exist with source `.ts` files. Be careful NOT to delete any files in `node_modules/` or `prisma/`.
>    - Backend: `adrians-ai-workshop/src/**/*.js`, `src/**/*.js.map`, `src/**/*.d.ts`, `src/**/*.d.ts.map`
>    - Frontend: `adrians-ai-workshop/frontend/src/**/*.js`, `frontend/src/**/*.d.ts` (but NOT `frontend/vite.config.js` or `frontend/vite.config.d.ts` if they are intentional)
>    - Root: `adrians-ai-workshop/prisma.config.js`, `adrians-ai-workshop/prisma.config.d.ts` (check if these are stale too)
> 2. Update `tsconfig.json` to set `"outDir": "./dist"` and `"rootDir": "./src"` so future `tsc` builds output to `dist/` instead of in-place. Uncomment the existing commented-out lines for these settings.
> 3. Add a `.gitignore` entry (or verify one exists) for `dist/`, `*.js.map`, and compiled output patterns in `src/`.
> 4. Verify the `"start"` script in `package.json` points to `node dist/index.js` (it already does — just confirm).
> 5. After cleanup, verify the server starts correctly with `npx tsx src/index.ts` and `GET /api/clients` returns data (not 500).

---

### [x] 2. Frontend Default User ID Does Not Match Any Seeded User — All API Calls Return 401

**Severity:** 🔴 Critical — Even after fixing Issue #1, the frontend cannot authenticate
**Files:** `frontend/src/services/auth.ts`, `prisma/seed.ts`
**Root Cause:** The frontend `auth.ts` defaults to `x-user-id: "00000000-0000-0000-0000-000000000001"`, but the database seed script uses Prisma's auto-generated UUIDs. No user with that ID exists, so the auth middleware returns `401 Unauthorized: User not found`.

**Evidence:**
- `frontend/src/services/auth.ts` line 2: `const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'`
- Database query shows admin user ID is `ebb4d6f6-0808-4bb7-9960-a292c7ed0ed7` (auto-generated)
- Testing with the correct admin UUID returns valid data

**Agent Prompt:**
> You are a **full-stack engineer** working on `adrians-ai-workshop/`.
>
> The frontend auth service at `frontend/src/services/auth.ts` sends a hardcoded default `x-user-id` of `"00000000-0000-0000-0000-000000000001"`, but the database seed script at `prisma/seed.ts` uses Prisma's auto-generated UUIDs. No user with that hardcoded ID exists, so every frontend API call returns 401.
>
> **Task — Choose ONE of these approaches:**
>
> **Option A (Recommended — Fix the seed to use deterministic IDs):**
> 1. In `prisma/seed.ts`, assign fixed UUIDs to the seeded users so the IDs are predictable:
>    - Admin user: `id: "00000000-0000-0000-0000-000000000001"`
>    - Manager user: `id: "00000000-0000-0000-0000-000000000002"`
>    - Staff user: `id: "00000000-0000-0000-0000-000000000003"`
> 2. Update the Prisma `upsert` calls to include the `id` field in the `create` block.
> 3. After modifying the seed, re-run `npx prisma db seed` to update the database.
> 4. Verify the frontend default user ID `"00000000-0000-0000-0000-000000000001"` now matches the admin user.
>
> **Option B (Fix the frontend to discover the user ID):**
> 1. Add a `GET /api/auth/me` endpoint that returns the current user based on a known dev credential.
> 2. On app load, call this endpoint and store the returned user ID in localStorage.
> 3. Update `frontend/src/services/auth.ts` to use the discovered ID.
>
> Option A is simpler and keeps the dev workflow straightforward.

---

### [x] 3. Tailwind CSS Not Integrated with Vite — All Styling Is Broken

**Severity:** 🔴 Critical — The entire UI renders without any CSS styling
**Files:** `frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/index.css`
**Root Cause:** The project uses Tailwind CSS v4 (`"tailwindcss": "^4.1.18"`), which requires the `@tailwindcss/vite` plugin to be installed and registered in `vite.config.ts`. Currently, neither `@tailwindcss/vite` nor `@tailwindcss/postcss` is installed or configured. The `@import "tailwindcss"` directive in `index.css` is the correct Tailwind v4 syntax, but without the Vite plugin, it is never processed. All Tailwind utility classes (`bg-gray-50`, `flex`, `p-6`, `rounded-lg`, `shadow-sm`, etc.) used throughout every component are completely ignored.

**Evidence:**
- `frontend/package.json`: `tailwindcss` is listed but `@tailwindcss/vite` is NOT
- `frontend/vite.config.ts`: Only `@vitejs/plugin-react` is registered, no Tailwind plugin
- `frontend/src/index.css`: Uses `@import "tailwindcss"` (correct v4 syntax, but unprocessed)
- No `postcss.config.js` or `postcss.config.ts` exists
- All components use Tailwind utility classes exclusively for styling (Layout, Dashboard, ClientList, EngagementList, etc.)
- The screenshot shows unstyled/minimal HTML without any Tailwind styling applied

**Agent Prompt:**
> You are a **frontend engineer** working on a React + Vite + Tailwind CSS v4 application in `adrians-ai-workshop/frontend/`.
>
> Tailwind CSS v4 is installed (`"tailwindcss": "^4.1.18"`) and the CSS file uses `@import "tailwindcss"` (correct v4 syntax), but the **Tailwind Vite plugin is not installed or configured**. This means none of the Tailwind utility classes used throughout the app are being processed, resulting in a completely unstyled UI.
>
> **Task:**
> 1. Install `@tailwindcss/vite` as a dev dependency:
>    ```
>    cd frontend && npm install -D @tailwindcss/vite
>    ```
> 2. Update `frontend/vite.config.ts` to add the Tailwind Vite plugin:
>    ```typescript
>    import { defineConfig } from 'vite'
>    import react from '@vitejs/plugin-react'
>    import tailwindcss from '@tailwindcss/vite'
>
>    export default defineConfig({
>      plugins: [
>        tailwindcss(),
>        react(),
>      ],
>      build: {
>        rollupOptions: {
>          output: {
>            manualChunks: {
>              vendor: ['react', 'react-dom'],
>              recharts: ['recharts'],
>              axios: ['axios']
>            }
>          }
>        }
>      }
>    })
>    ```
> 3. Verify `frontend/src/index.css` still contains `@import "tailwindcss";` (it should — this is correct for v4).
> 4. Restart the Vite dev server and confirm the UI renders with proper Tailwind styling (sidebar, cards, tables, buttons, etc.).
> 5. No changes are needed to `autoprefixer` or `postcss` packages — the `@tailwindcss/vite` plugin handles everything for v4.

---

## 🟡 P2 — Medium Priority

### [x] 4. Frontend Title Says "frontend" Instead of App Name

**Severity:** 🟡 Medium — Poor user experience
**Files:** `frontend/index.html`
**Problem:** The `<title>` tag in `index.html` is set to `"frontend"` (the Vite default) instead of the application name.

**Agent Prompt:**
> You are a **frontend engineer** working on `adrians-ai-workshop/frontend/`.
>
> The `<title>` tag in `frontend/index.html` is set to `"frontend"` (Vite default).
>
> **Task:**
> 1. Change the `<title>` in `frontend/index.html` from `"frontend"` to `"AdrianCRM"` (matching the branding in the sidebar Layout component).
> 2. Optionally update the favicon from the default `vite.svg` to something more appropriate.

---

### [x] 5. Stale Root-Level `package.json` Contains Misplaced Dependencies

**Severity:** 🟡 Medium — Confusing project structure, potential dependency conflicts
**Files:** `package.json` (root, at `c:\Users\IpMonJi\Documents\Code\AI-Code-Workshop\adrian-ai-workshop\package.json`)
**Problem:** The root `package.json` (one directory above `adrians-ai-workshop/`) contains dependencies (`jsonwebtoken`, `bcryptjs`, `axios`, `supertest`, `vitest`, `vite-tsconfig-paths`) that should only exist in the `adrians-ai-workshop/package.json` or `frontend/package.json`. Node.js module resolution can hoist and find packages from parent `node_modules/`, masking missing dependencies in the actual project. This means the project may work locally but fail in CI/CD or Docker builds where the parent directory doesn't exist.

**Agent Prompt:**
> You are a **DevOps engineer** reviewing the project structure at `c:\Users\IpMonJi\Documents\Code\AI-Code-Workshop\adrian-ai-workshop\`.
>
> The root `package.json` at the workspace root contains dependencies (`jsonwebtoken`, `bcryptjs`, `axios`, `supertest`, `vitest`) that should be in `adrians-ai-workshop/package.json` instead. Node.js resolves these from the parent `node_modules/`, masking missing deps in the actual project.
>
> **Task:**
> 1. Check `adrians-ai-workshop/package.json` and ensure it lists ALL dependencies that `src/` code actually imports:
>    - `jsonwebtoken` — imported in `src/middleware/auth.middleware.ts` and `src/controllers/auth.controller.ts` but NOT listed in `adrians-ai-workshop/package.json`
>    - `bcryptjs` — imported in `src/controllers/auth.controller.ts` but NOT listed (only `bcrypt` is listed)
>    - Verify `@types/jsonwebtoken` and `@types/bcryptjs` are in devDependencies
> 2. Add the missing dependencies to `adrians-ai-workshop/package.json`.
> 3. Decide whether `bcrypt` or `bcryptjs` should be used consistently:
>    - `prisma/seed.ts` imports `bcrypt` (native, requires node-gyp build)
>    - `src/controllers/auth.controller.ts` imports `bcryptjs` (pure JS, no native build)
>    - Recommendation: Use `bcryptjs` everywhere for portability (no native compilation needed)
>    - If choosing `bcryptjs`, update `prisma/seed.ts` to import from `bcryptjs` instead of `bcrypt`
> 4. Run `npm install` in `adrians-ai-workshop/` to install the newly added dependencies.
> 5. Optionally, remove or minimize the root `package.json` to prevent confusion.

---

## 🟢 P3 — Low Priority / Hardening

### [x] 6. TypeScript `outDir` Not Configured — `tsc` Builds Pollute Source Directory

**Severity:** 🟢 Low — Build hygiene (partially addressed by Task #1)
**Files:** `tsconfig.json`
**Problem:** The `rootDir` and `outDir` compiler options are commented out in `tsconfig.json`. Running `tsc` compiles `.ts` files in-place, creating `.js` and `.d.ts` files next to the source. This is what caused the stale files in Task #1. Without fixing the tsconfig, any future `tsc` run will recreate the problem.

**Agent Prompt:**
> You are a **backend engineer** working on `adrians-ai-workshop/tsconfig.json`.
>
> The `rootDir` and `outDir` options are commented out. This means `tsc` compiles files in-place, creating `.js` files next to `.ts` files.
>
> **Task:**
> 1. Uncomment and set `"rootDir": "./src"` and `"outDir": "./dist"` in `tsconfig.json`.
> 2. Add `dist/` to `.gitignore`.
> 3. Verify `npm run build` (`tsc`) outputs to `dist/` and `npm start` (`node dist/index.js`) works correctly.
> 4. Add a `clean` script to `package.json`: `"clean": "rimraf dist"` (install `rimraf` as a dev dependency, or use `rm -rf dist` if on Unix).

---

### [x] 7. Seed Script Uses `bcrypt` (Native) While Auth Controller Uses `bcryptjs` (Pure JS) — Inconsistency

**Severity:** 🟢 Low — Works but confusing and fragile
**Files:** `prisma/seed.ts`, `src/controllers/auth.controller.ts`, `package.json`
**Problem:** `prisma/seed.ts` imports `bcrypt` (native C++ addon, requires `node-gyp`), while `src/controllers/auth.controller.ts` imports `bcryptjs` (pure JavaScript). Both hash passwords, but they use different libraries. If `bcrypt` native compilation fails (common on Windows or in Docker), the seed script breaks while the auth controller works fine.

**Agent Prompt:**
> You are a **backend engineer** working on `adrians-ai-workshop/`.
>
> `prisma/seed.ts` imports `bcrypt` (native) while `src/controllers/auth.controller.ts` imports `bcryptjs` (pure JS). Both are used for password hashing but they are different packages.
>
> **Task:**
> 1. Standardize on `bcryptjs` everywhere (it's pure JS, no native compilation needed).
> 2. In `prisma/seed.ts`, change `import bcrypt from 'bcrypt'` to `import bcrypt from 'bcryptjs'`.
> 3. In `package.json`, remove `bcrypt` and `@types/bcrypt` from dependencies/devDependencies if `bcryptjs` and `@types/bcryptjs` are already present.
> 4. Run `npm install` to update the lockfile.
> 5. Re-run `npx prisma db seed` to verify the seed still works.

---

## Summary Scorecard

| Category | Total | Done | Remaining |
|----------|-------|------|-----------|
| 🔴 P0 Critical | 3 | 3 | 0 |
| 🟡 P2 Medium | 2 | 2 | 0 |
| 🟢 P3 Low | 2 | 2 | 0 |
| **Total** | **7** | **7** | **0** |

---

## Fix Order (Recommended)

1. **Task #1** — Delete stale `.js`/`.d.ts` files (unblocks the entire backend)
2. **Task #3** — Install `@tailwindcss/vite` (unblocks all frontend styling)
3. **Task #2** — Fix seed user IDs to match frontend default (unblocks API calls from UI)
4. **Task #5** — Add missing deps to correct `package.json` (ensures CI/Docker builds work)
5. **Task #7** — Standardize bcrypt library (cleanup)
6. **Task #6** — Configure `outDir` in tsconfig (prevents recurrence of Task #1)
7. **Task #4** — Fix page title (cosmetic)
