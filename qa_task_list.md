# QA Lead Report — Task List

> **Generated:** February 15, 2026
> **Status:** Post-audit task tracker with agent-ready prompts
> **Workspace:** `adrians-ai-workshop`

---

## 🔴 P0 — Critical / Blocking

### [X] 1. White Screen — Frontend Type Export Bug

**Severity:** 🔴 Critical — App does not render
**Files:** `frontend/src/types/index.ts`, `frontend/src/services/api.ts`, `frontend/src/pages/ClientList.tsx`, `frontend/src/pages/ClientForm.tsx`
**Root Cause:** `verbatimModuleSyntax: true` in `tsconfig.app.json` requires `export type` / `import type` for type-only declarations. Vite/Rollup erases `interface` exports at compile time, so runtime modules had no export named `Client`.
**Status:** ✅ RESOLVED

---

### [X] 2. Frontend Sends No Auth Headers — Every API Call Returns 401

**Severity:** 🔴 Critical — No frontend feature can reach the backend
**Files:** `frontend/src/services/api.ts`
**Problem:** The axios instance never attaches the `x-user-id` header required by `src/middleware/auth.middleware.ts`. Every API request is rejected with 401.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **frontend engineer** working on a React + TypeScript + Vite application located in `adrians-ai-workshop/frontend/`.
>
> The backend API requires an `x-user-id` header on every request (validated by `src/middleware/auth.middleware.ts`). Currently the frontend axios client in `frontend/src/services/api.ts` sends no auth headers at all, so every request returns 401.
>
> **Task:**
> 1. Add an axios request interceptor to `frontend/src/services/api.ts` that attaches an `x-user-id` header to every outgoing request.
> 2. For now, store the user ID in localStorage under the key `userId`. Default to a hardcoded dev UUID if none is set (e.g. `"00000000-0000-0000-0000-000000000001"`).
> 3. Create a minimal `frontend/src/services/auth.ts` module that exports `getCurrentUserId()` and `setCurrentUserId(id: string)` utility functions backed by localStorage.
> 4. Ensure all type-only imports use `import type` (the project has `verbatimModuleSyntax: true`).
> 5. Do NOT introduce JWT or a full login page — just wire the header so the app can talk to the backend during development.

---

### [X] 3. Engagement Route Ordering Bug — `/client/:clientId` Is Unreachable

**Severity:** 🔴 Critical — Engagement-by-client lookup is broken
**Files:** `src/routes/engagement.routes.ts`
**Problem:** `GET /:id` is registered before `GET /client/:clientId`. Express matches `/:id` first with `id = "client"`, returning 500/404. The `/client/:clientId` route never fires.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend Node.js engineer** working on an Express 5 + TypeScript API in `adrians-ai-workshop/src/`.
>
> In `src/routes/engagement.routes.ts`, there is a route ordering bug. The route `GET /:id` is defined on line 9 BEFORE `GET /client/:clientId` on line 10. Express evaluates routes top-down, so a request to `/engagements/client/some-uuid` matches `/:id` with `id = "client"` and the `/client/:clientId` route is unreachable.
>
> **Task:**
> 1. In `src/routes/engagement.routes.ts`, move the `router.get('/client/:clientId', ...)` route ABOVE `router.get('/:id', ...)`.
> 2. As a general rule, ensure all fixed-prefix routes (like `/client/:clientId`) come before parameterized catch-all routes (like `/:id`).
> 3. Verify no other route files have this same ordering issue (check `note.routes.ts`, `document.routes.ts`, `client.routes.ts`).

---

### [X] 4. RBAC Bypass — `getAllEngagements()` Has No Department Filter

**Severity:** 🔴 Critical — STAFF users see all departments' engagements (violates FR-6)
**Files:** `src/services/engagement.service.ts`, `src/controllers/engagement.controller.ts`
**Problem:** The `getEngagements` controller calls `engagementService.getAllEngagements()` which runs an unfiltered `findMany`. STAFF users should only see engagements for their own `lineOfServiceId`.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend security engineer** working on an Express + Prisma + TypeScript API in `adrians-ai-workshop/src/`.
>
> The RBAC middleware in `src/middleware/rbac.middleware.ts` gates STAFF users who lack a `lineOfServiceId`, but it does NOT filter query results. The `EngagementService.getAllEngagements()` method returns all engagements with no department scoping.
>
> **Task:**
> 1. Modify `src/services/engagement.service.ts` → `getAllEngagements()` to accept an optional `lineOfServiceId?: string` parameter. When provided, add a `where: { lineOfServiceId }` filter to the Prisma query.
> 2. Modify `src/controllers/engagement.controller.ts` → `getEngagements()` to read `req.user.lineOfServiceId` from the `AuthRequest` and pass it to the service. ADMIN/MANAGER should pass `undefined` (see all). STAFF should pass their `lineOfServiceId`.
> 3. Apply the same pattern to `getEngagementsByClientId()` — STAFF should only see engagements for their department even when viewing a specific client.
> 4. Import `AuthRequest` from `../middleware/auth.middleware` and cast `req` appropriately.

---

### [X] 5. No RBAC on Notes or Documents — Any User Can Access Any Record

**Severity:** 🔴 Critical — Violates FR-6
**Files:** `src/controllers/note.controller.ts`, `src/controllers/document.controller.ts`, `src/services/note.service.ts`, `src/services/document.service.ts`
**Problem:** Note and Document controllers/services perform zero department-level filtering. A STAFF user in Accounting can read, edit, and delete notes belonging to Auditing engagements.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend security engineer** working on an Express + Prisma + TypeScript API in `adrians-ai-workshop/src/`.
>
> Notes and Documents are linked to Engagements, which are linked to a `lineOfServiceId`. Currently, the note and document controllers/services perform NO RBAC filtering — any authenticated user can CRUD any note or document.
>
> **Task:**
> 1. In `src/services/note.service.ts`, modify the query methods (`getNotesForClient`, `getNotesForEngagement`) to accept an optional `lineOfServiceId` filter. When provided, join through Engagement to filter by department: `where: { engagement: { lineOfServiceId } }`.
> 2. For `updateNote` and `deleteNote`, add an ownership or department check before allowing the mutation. Return a 403-equivalent error if the note belongs to a different department.
> 3. Apply the same RBAC filtering pattern to `src/services/document.service.ts` — `getDocumentsForClient`, `getDocumentsForEngagement`, and `deleteDocumentMetadata`.
> 4. Update the corresponding controllers (`note.controller.ts`, `document.controller.ts`) to read `req.user` from `AuthRequest` and pass `lineOfServiceId` for STAFF users, or `undefined` for ADMIN/MANAGER.
> 5. Ensure the `AuthRequest` type is imported from `../middleware/auth.middleware`.

---

## 🟠 P1 — High Priority

### [X] 6. Missing API Endpoints — Frontend Calls Routes That Don't Exist

**Severity:** 🟠 High — Multiple frontend services will 404
**Files:** `src/routes/note.routes.ts`, `src/routes/document.routes.ts`, `src/routes/index.ts`
**Problem:** The frontend `api.ts` calls `GET /notes`, `GET /documents`, and `GET /lines-of-service`, but none of these routes exist in the backend.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend Node.js engineer** working on an Express + Prisma + TypeScript API in `adrians-ai-workshop/src/`.
>
> The frontend expects these API endpoints but they don't exist:
> - `GET /api/notes?clientId=X&engagementId=Y` — returns filtered notes
> - `GET /api/documents?clientId=X&engagementId=Y` — returns filtered documents
> - `GET /api/lines-of-service` — returns all LineOfService records
>
> **Task:**
> 1. In `src/routes/note.routes.ts`, add a `GET /` route that reads optional `clientId` and `engagementId` query params and returns matching notes. If neither param is provided, return all notes (respecting RBAC).
> 2. In `src/routes/document.routes.ts`, add a `GET /` route with the same pattern.
> 3. Create a new `src/controllers/lineOfService.controller.ts` and `src/services/lineOfService.service.ts` that queries `prisma.lineOfService.findMany()`.
> 4. Create `src/routes/lineOfService.routes.ts` with a `GET /` route.
> 5. Mount the new route in `src/routes/index.ts` as `router.use('/lines-of-service', lineOfServiceRoutes)`.
> 6. Follow existing patterns for controller/service structure and error handling.

---

### [X] 7. Dashboard Uses Hardcoded Data — No Real API Integration

**Severity:** 🟠 High — FR-8 acceptance criteria not met
**Files:** `frontend/src/pages/Dashboard.tsx`, `frontend/src/services/api.ts`
**Problem:** The Dashboard component renders hardcoded arrays (`clientsByServiceData`, `engagementPipelineData`) and static summary cards ("1,234 clients", "$245k revenue"). No API call is made.

**Agent Prompt:**
> You are a **full-stack engineer** working on a React frontend (`adrians-ai-workshop/frontend/`) and an Express + Prisma backend (`adrians-ai-workshop/src/`).
>
> The Dashboard page at `frontend/src/pages/Dashboard.tsx` currently renders hardcoded chart data and static summary statistics. It needs to pull real data from the API.
>
> **Task (Backend):**
> 1. Create `src/controllers/dashboard.controller.ts` and `src/services/dashboard.service.ts`.
> 2. The service should query:
>    - **Active Clients by Service:** `SELECT los.name, COUNT(DISTINCT e."clientId") FROM "Engagement" e JOIN "LineOfService" los ON e."lineOfServiceId" = los.id WHERE e.status != 'ARCHIVED' GROUP BY los.name`
>    - **Engagement Pipeline:** `SELECT status, COUNT(*) FROM "Engagement" GROUP BY status`
>    - **Summary stats:** total clients count, active engagements count, pending documents count.
> 3. Create `src/routes/dashboard.routes.ts` with `GET /` returning the aggregated data.
> 4. Mount in `src/routes/index.ts` as `router.use('/dashboard', dashboardRoutes)`.
>
> **Task (Frontend):**
> 5. In `frontend/src/services/api.ts`, add a `dashboardService.getStats()` method calling `GET /api/dashboard`.
> 6. Rewrite `frontend/src/pages/Dashboard.tsx` to use `useEffect` + `useState` to fetch real data on mount and pass it to the Recharts components.
> 7. Add a loading skeleton and error state.
> 8. Use `import type` for any type-only imports (`verbatimModuleSyntax` is enabled).

---

### [X] 8. Client Delete Button Not Wired

**Severity:** 🔴 High — FR-1 requires Archive functionality from UI
**Files:** `frontend/src/pages/ClientList.tsx`
**Problem:** The trash icon button in the client list has no `onClick` handler. Clicking it does nothing.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **frontend engineer** working on a React + TypeScript application in `adrians-ai-workshop/frontend/`.
>
> In `frontend/src/pages/ClientList.tsx`, the `<Trash2>` button in each client row has no `onClick` handler — it renders but does nothing.
>
> **Task:**
> 1. Add an `onClick` handler to the delete button that calls `clientService.deleteClient(client.id)`.
> 2. Add a confirmation dialog before deletion (use `window.confirm()` for simplicity).
> 3. After successful deletion, refresh the client list by calling `loadClients()` again.
> 4. Add basic error handling — show an alert or inline error if the delete fails.
> 5. Optionally rename the action to "Archive" since the backend actually soft-deletes (sets `isArchived: true`).

---

## 🟡 P2 — Medium Priority

### [X] 9. No Real Authentication — Header-Based Auth Is Spoofable

**Severity:** 🟡 Medium (acceptable for MVP dev, not for production)
**Files:** `src/middleware/auth.middleware.ts`, `src/config/config.ts`, `package.json`
**Problem:** Auth relies on trusting the `x-user-id` header value. `JWT_SECRET` is configured but `jsonwebtoken` isn't installed and no token verification exists. `SECURITY.md` describes JWT auth that doesn't exist.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend security engineer** working on an Express + Prisma + TypeScript API in `adrians-ai-workshop/src/`.
>
> The current auth middleware at `src/middleware/auth.middleware.ts` trusts a raw `x-user-id` header — no JWT verification, no password hashing, no login endpoint. `JWT_SECRET` is defined in `src/config/config.ts` but unused. `jsonwebtoken` is not in `package.json`.
>
> **Task:**
> 1. Install `jsonwebtoken` and `@types/jsonwebtoken` as dependencies.
> 2. Create `src/controllers/auth.controller.ts` with `POST /login` (accepts username + password, returns a JWT) and `POST /register` (creates a user with bcrypt-hashed password).
> 3. Install `bcryptjs` and `@types/bcryptjs`.
> 4. Rewrite `src/middleware/auth.middleware.ts` to verify a `Bearer` token from the `Authorization` header using `jwt.verify()` with `config.JWT_SECRET`.
> 5. Create `src/routes/auth.routes.ts` and mount it in `src/routes/index.ts` BEFORE the `authMiddleware` — login/register must be public.
> 6. Keep the `x-user-id` header as a fallback for development only (behind a `NODE_ENV === 'development'` check).
> 7. Update `docs/SECURITY.md` to reflect the actual implementation.

---

### [X] 10. Engagement / Notes / Documents UI Pages Are Placeholders

**Severity:** 🟡 Medium — PBI-10, PBI-11 partially unmet
**Files:** `frontend/src/App.tsx`, `frontend/src/pages/`
**Problem:** The Engagements route renders `<div>Coming Soon</div>`. No Notes or Documents pages exist.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **frontend engineer** working on a React + TypeScript + Tailwind application in `adrians-ai-workshop/frontend/`.
>
> The app routes for Engagements and Documents show "Coming Soon" placeholders. Notes has no page at all. The backend API already supports CRUD for engagements, notes, and document metadata.
>
> **Task:**
> 1. Create `frontend/src/pages/EngagementList.tsx` — a table view similar to `ClientList.tsx`. Show columns: Client Name, Service Line, Status, Start Date, Owner. Fetch data from `engagementService.getEngagements()` in `api.ts`.
> 2. Create `frontend/src/pages/NoteList.tsx` — show notes grouped by client or engagement. Use `noteService.getNotes()`.
> 3. Create `frontend/src/pages/DocumentList.tsx` — show document metadata in a table. Use `documentService.getDocuments()`.
> 4. Update `frontend/src/App.tsx` to import these components and replace the placeholder routes.
> 5. Add these new pages to the Layout navigation (the sidebar already has the links).
> 6. Add types for Note and DocumentMetadata to `frontend/src/types/index.ts` using `export type` syntax.
> 7. Use `import type` for all type-only imports. The project has `verbatimModuleSyntax: true`.
> 8. Follow the existing UI patterns: Tailwind utility classes, `lucide-react` icons, loading/empty states.

---

### [X] 11. No Database Seed Script — No LineOfService Records or Test Users

**Severity:** 🟡 Medium — App is empty on first run
**Files:** `prisma/seed.ts` (created), `package.json`
**Problem:** The 4 required LineOfService records (Accounting, Consulting, Auditing, Tax) are never created. No test users exist, so the auth middleware always 401s.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend Node.js engineer** working on a Prisma + PostgreSQL project in `adrians-ai-workshop/`.
>
> There is no seed script. On a fresh database, the app has zero LineOfService records and zero Users, making it impossible to use.
>
> **Task:**
> 1. Create `prisma/seed.ts` using Prisma Client.
> 2. Seed the 4 required LineOfService records: Accounting, Consulting, Auditing, Tax (use `upsert` to make it idempotent).
> 3. Seed at least 3 test users:
>    - An ADMIN user (all departments)
>    - A MANAGER user (Consulting department)
>    - A STAFF user (Accounting department)
>    Use bcrypt to hash a default password like `"password123"`.
> 4. Seed 5–10 sample clients with varied data.
> 5. Seed a few sample engagements linking clients to service lines.
> 6. Add `"prisma": { "seed": "tsx prisma/seed.ts" }` to `package.json`.
> 7. Ensure the script is idempotent (safe to run multiple times).

---

### [X] 12. Docker App Container Is a No-Op Placeholder

**Severity:** 🟡 Medium — PBI-1 not fully met
**Files:** `docker-compose.yml`
**Problem:** The `app` service runs `tail -f /dev/null` instead of the actual Node.js API.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **DevOps engineer** working on a Docker Compose stack in `adrians-ai-workshop/`.
>
> The `app` service in `docker-compose.yml` runs a placeholder command (`tail -f /dev/null`) instead of the actual API server.
>
> **Task:**
> 1. Create a `Dockerfile` in the project root that:
>    - Uses `node:20-alpine` as base
>    - Copies `package.json` and `package-lock.json`, runs `npm ci`
>    - Copies the rest of the source
>    - Runs `npx prisma generate`
>    - Exposes port 3000
>    - CMD: `npm run dev` (or `npm start` for production)
> 2. Update the `app` service in `docker-compose.yml` to:
>    - Use `build: .` instead of `image: node:20-alpine`
>    - Remove the placeholder `command`
>    - Add a proper `ports: ["3000:3000"]` mapping
>    - Add a `healthcheck` that curls `/health`
> 3. Add a `depends_on` condition so `app` waits for `db` to be healthy.
> 4. Ensure `DATABASE_URL` env var is correctly passed.

---

### [X] 13. Input Validation Missing on All API Endpoints

**Severity:** 🟡 Medium — Security and data integrity risk
**Files:** All controllers in `src/controllers/`
**Problem:** No request body validation exists. Malformed payloads pass straight to Prisma, which may throw unhandled errors or insert bad data.
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend Node.js engineer** working on an Express + TypeScript API in `adrians-ai-workshop/src/`. Zod is already installed.
>
> No API endpoint validates its request body. Malformed or malicious payloads pass directly to Prisma.
>
> **Task:**
> 1. Create `src/validators/client.validator.ts` with Zod schemas for `createClient` and `updateClient` request bodies. Required fields: `name` (string, min 1). Optional: `email` (string, email format), `taxId` (string), `phone` (string), `isArchived` (boolean).
> 2. Create `src/validators/engagement.validator.ts` — required: `clientId` (uuid), `lineOfServiceId` (uuid). Optional: `status` (enum of OPEN|IN_PROGRESS|COMPLETED|ARCHIVED), `startDate`, `endDate`.
> 3. Create `src/validators/note.validator.ts` — required: `content` (string, min 1), `authorId` (uuid). Optional: `clientId`, `engagementId`.
> 4. Create `src/validators/document.validator.ts` — required: `name` (string), `uri` (string, url format). Optional: `clientId`, `engagementId`.
> 5. Create a reusable validation middleware `src/middleware/validate.ts` that takes a Zod schema and returns Express middleware that parses `req.body`, returning 400 with Zod error details on failure.
> 6. Apply the validation middleware to each POST/PUT route in the route files.

---

## 🟢 P3 — Low Priority / Hardening

### [X] 14. Open CORS — No Origin Restrictions

**Severity:** 🟢 Low (acceptable for dev, not production)
**Files:** `src/index.ts`
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend security engineer** working on `adrians-ai-workshop/src/index.ts`.
>
> `cors()` is called with no options, allowing requests from any origin.
>
> **Task:**
> 1. Configure CORS to only allow the frontend origin: `http://localhost:5173` (Vite dev server) and the production domain if configured via env var `CORS_ORIGIN`.
> 2. Add the `CORS_ORIGIN` env var to `src/config/config.ts` with a sensible default.

---

### [X] 15. Nginx Missing Security Headers & Rate Limiting

**Severity:** 🟢 Low
**Files:** `nginx/nginx.conf`
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **DevOps / infrastructure engineer** working on `adrians-ai-workshop/nginx/nginx.conf`.
>
> The Nginx config has TLS 1.2/1.3 but is missing several security hardening measures.
>
> **Task:**
> 1. Add `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`
> 2. Add `client_max_body_size 10m;` to prevent large payload attacks.
> 3. Add a basic rate limit zone: `limit_req_zone $binary_remote_addr zone=api:10m rate=30r/s;` and apply it to the API location block.
> 4. Add `add_header X-Content-Type-Options nosniff;` and `add_header X-Frame-Options DENY;`.

---

### [X] 16. Audit Log Errors Swallowed Silently

**Severity:** 🟢 Low
**Files:** `src/models/prisma.ts`
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend Node.js engineer** working on `adrians-ai-workshop/src/models/prisma.ts`.
>
> The Prisma client extension that writes audit logs catches errors with an empty `.catch(() => {})`, making audit failures completely invisible.
>
> **Task:**
> 1. Replace the empty catch with `console.error('Audit log write failed:', error)` so failures are at least logged to stdout/stderr.
> 2. Optionally, add a counter or metric for audit failures if a monitoring system is available.

---

### [X] 17. Dead Code — `AuditLogService.logAction()` Never Called

**Severity:** 🟢 Low
**Files:** `src/services/auditLog.service.ts`

**Agent Prompt:**
> You are a **backend engineer** reviewing `adrians-ai-workshop/src/services/auditLog.service.ts`.
>
> The `AuditLogService.logAction()` method exists but is never called by any controller or service — all audit logging is handled by the Prisma `$extends` middleware in `src/models/prisma.ts`.
>
> **Task:**
> 1. Remove the `logAction()` method from `auditLog.service.ts` since it's dead code, OR
> 2. Add a comment documenting that audit logging is handled via the Prisma extension and this method is available for manual/explicit logging if needed.

---

### [X] 18. No Test Suite

**Severity:** 🟢 Low (for MVP, but blocks CI/CD)
**Files:** `package.json`
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **backend QA engineer** working on an Express + Prisma + TypeScript API in `adrians-ai-workshop/`.
>
> `npm test` returns `"Error: no test specified"`. There are zero tests.
>
> **Task:**
> 1. Install `vitest` as a dev dependency.
> 2. Create `src/__tests__/client.service.test.ts` with unit tests for `ClientService` — test create, get, update, archive. Mock Prisma using `vitest.mock()`.
> 3. Create `src/__tests__/engagement.service.test.ts` with tests for engagement CRUD + RBAC filtering.
> 4. Create `src/__tests__/routes.integration.test.ts` using `supertest` to test the main API routes end-to-end against a test database.
> 5. Update `package.json` `"test"` script to `"vitest run"`.
> 6. Add a `vitest.config.ts` with TypeScript support.

---

### [X] 19. Bundle Size Warning — 650KB JS Chunk

**Severity:** 🟢 Low
**Files:** `frontend/vite.config.ts`
**Status:** ✅ RESOLVED

**Agent Prompt:**
> You are a **frontend performance engineer** working on `adrians-ai-workshop/frontend/`.
>
> `vite build` produces a single 650KB JS chunk, triggering a size warning. Recharts is the primary contributor.
>
> **Task:**
> 1. Add `build.rollupOptions.output.manualChunks` to `frontend/vite.config.ts` to split vendor libraries (react, react-dom, recharts, axios) into separate chunks.
> 2. Consider lazy-loading the Dashboard page (which imports Recharts) using `React.lazy()` and `Suspense`.

---

## Non-Functional Requirements — Verification Status

| NFR | Requirement | Verified? | Notes |
|-----|-------------|-----------|-------|
| [ ] NFR-4 | Search results < 2 seconds | ❌ | No load test exists. No 12K-record dataset to test against. |
| [ ] NFR-5 | Page load < 3 seconds | ❌ | Not measured. 650KB bundle may fail on slow connections. |
| [ ] NFR-6 | Support 12K clients / 100K+ records / 5x growth | ❌ | No load testing or capacity planning performed. |
| [ ] NFR-7 | TLS termination + volume encryption | ⚠️ Partial | Nginx TLS config exists. No certs in repo. Volume encryption is host-level. |
| [ ] NFR-8 | Env vars for all secrets/ports | ⚠️ Partial | Mostly done. `LANGFLOW_API_KEY` falls back to `undefined`. `JWT_SECRET` is dead config. |
| [X] NFR-9 | Tech stack: Node.js TS + Prisma + React + Langflow | ✅ | Compliant. |

---

## Definition of Ready Gaps (from backlog_items.md §7)

| Gap | Status | Notes |
|-----|--------|-------|
| [ ] Deployment Target (Azure/AWS/K8s) | TBD | No decision made. Docker Compose is the only target. |
| [ ] Document Metadata Schema — fields beyond URI | TBD | Schema has `name` + `uri` only. May need `mimeType`, `fileSize`, `uploadedBy`. |
| [ ] Workflow Mapping — engagement status transitions | TBD | Enum values exist (`OPEN`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`) but no state machine or transition rules. |
| [ ] UI/UX Wireframes for Dashboard | TBD | No wireframes. Dashboard was built ad-hoc with hardcoded data. |

---

## Summary Scorecard

| Category | Total | Done | Remaining |
|----------|-------|------|-----------|
| 🔴 P0 Critical | 5 | 5 | 0 |
| 🟠 P1 High | 3 | 3 | 0 |
| 🟡 P2 Medium | 5 | 5 | 0 |
| 🟢 P3 Low | 6 | 6 | 0 |
| **Total** | **19** | **19** | **0** |
