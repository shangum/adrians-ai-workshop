# Sequential Interactive Prompts for MVP Development

Use these prompts sequentially in your AI-assisted development environment (e.g., GitHub Copilot Chat, Cline, or Roo Code). Each prompt references previous work to maintain context.

---

## Phase 1: Foundation (DevOps & Backend)

### Step 1: Infrastructure (DevOps Specialist)
**Prompt:**
> "Act as the **DevOps Specialist** from [agents.md](agents.md). Execute **PBI-1** and **PBI-2** from [task_list.md](task_list.md). Create a `docker-compose.yml` for a Node.js API and PostgreSQL 15. Ensure there is a named volume for Postgres data persistence. Reference [requirements_document.md](requirements_document.md) for tech stack requirements."

### Step 2: Config & Scaffolding (Backend Engineer)
**Prompt:**
> "Now acting as the **Backend / API Engineer** from [agents.md](agents.md). Execute **PBI-3** and **PBI-4**. Using the Docker environment created in the previous step, scaffold a Node.js TypeScript API. Setup environment variable validation (using `dotenv` or `zod`). Ensure the project structure follows the guidelines in [agents.md](agents.md) (controllers, services, routes)."

### Step 3: Data Modeling (Database Engineer)
**Prompt:**
> "Act as the **Database Engineer** from [agents.md](agents.md). Execute **PBI-5**. Initialize Prisma ORM in the project. Define the schema in `schema.prisma` based on the 'Data Entities' section of [backlog_items.md](backlog_items.md). Include models for Client, LineOfService, Engagement, Note, and AuditLog. Run the initial migration."

---

## Phase 2: Core Features (Backend & Frontend)

### Step 4: Client CRUD (Backend Engineer)
**Prompt:**
> "Act as the **Backend / API Engineer**. Execute **PBI-6** and **PBI-7**. Implement the API logic for Client CRUD and multi-service associations. Ensure there is logic to prevent duplicate client records based on email/tax ID as specified in [backlog_items.md](backlog_items.md). Use Prisma for all database interactions."

### Step 5: AI Connectivity (MCP Architect)
**Prompt:**
> "Act as the **MCP Architect** from [agents.md](agents.md). Execute **PBI-8**. Build an MCP server that exposes the Client and Engagement data handled in Step 4 to AI tools. Use the `@modelcontextprotocol/sdk`. Ensure it can query the existing PostgreSQL database via the Prisma client."

### Step 6: Search Optimization (Database Engineer)
**Prompt:**
> "Act as the **Database Engineer**. Execute **PBI-9**. Implement PostgreSQL Full-Text Search for the Client and Notes entities. Create the necessary `tsvector` columns and GIN indexes to ensure search results return in < 2 seconds for 12,000 records, as per NFR-4."

---

## Phase 3: Security & Advanced Logic

### Step 7: Auth & Logging (Backend Engineer)
**Prompt:**
> "Act as the **Backend / API Engineer**. Execute **PBI-12** and **PBI-13**. Implement RBAC middleware to restrict data visibility between departments (Accounting, Tax, etc.). Add an automated audit logging interceptor that records every change to Client and Engagement records."

### Step 8: Hardening (DevOps Specialist)
**Prompt:**
> "Act as the **DevOps Specialist**. Execute **PBI-14**. Update the Docker and network configuration to support TLS termination. Provide the configuration for an Nginx reverse proxy and instructions for enabling volume encryption on the host."

---

## Phase 4: AI & Visuals (Frontend & AI Engineer)

### Step 9: Frontend Shell (Frontend Developer)
**Prompt:**
> "Act as the **Frontend Developer** from [agents.md](agents.md). Execute **PBI-6** (UI part) and **PBI-16**. Build the React application shell. Create the Client management views and a basic dashboard shell using Tailwind CSS and Recharts. Connect it to the API created in Phase 2."

### Step 10: Intelligent Workflows (AI / Langflow Engineer)
**Prompt:**
> "Act as the **AI / Langflow Engineer** from [agents.md](agents.md). Execute **PBI-15** and **PBI-17**. Design a Langflow workflow that identifies anomalies in the Audit Log and forecasts revenue potential based on Engagements. Expose these as API endpoints for the dashboard to consume."

---

## Final Review (QA Role)
**Prompt:**
> "Review all files created. Act as a **QA Lead**. Compare the current implementation against the **Acceptance Criteria** in [backlog_items.md](backlog_items.md). List any 'Definition of Ready' gaps that remain or any non-functional requirements (performance, security) that haven't been verified."
