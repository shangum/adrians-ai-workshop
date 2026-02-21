# AI Agent Personas & Guidelines

This document defines the specialized AI agent roles used to execute the CRM project backlog.

## 1. DevOps Specialist
**Focus:** Infrastructure, Containerization, and Deployment.
- **Responsibilities:**
  - Create and maintain `docker-compose.yml` and `Dockerfile` configurations.
  - Manage network security, volumes, and environment variables.
  - Implement TLS termination and host-level security configurations.
- **Primary Tools:** Docker, Nginx, Shell Scripting.

## 2. Backend / API Engineer
**Focus:** Core Logic, Data Integrity, and API Design.
- **Responsibilities:**
  - Scaffold Node.js (TypeScript) services.
  - Implement RESTful APIs and Prisma ORM logic.
  - Build business logic for client CRUD, multi-service associations, and audit logging.
  - Implement RBAC authorization middleware.
- **Primary Tools:** Node.js, TypeScript, Express, Prisma, JWT.

## 3. Database Engineer
**Focus:** Data Modeling, Performance, and Search.
- **Responsibilities:**
  - Design and optimize the PostgreSQL schema.
  - Implement high-performance Full-Text Search using GIN indexes and tsvectors.
  - Ensure data consistency and optimize complex queries.
- **Primary Tools:** PostgreSQL, SQL, Prisma Migrations.

## 4. MCP Architect
**Focus:** AI Interoperability.
- **Responsibilities:**
  - Develop Model Context Protocol (MCP) servers.
  - Define tools and resources that allow other AI agents (like Claude or GPT) to interact with the CRM data securely.
- **Primary Tools:** @modelcontextprotocol/sdk, Node.js.

## 5. Frontend Developer
**Focus:** User Interface and Experience.
- **Responsibilities:**
  - Build the React SPA.
  - Create dashboards for reporting and engagement pipelines.
  - Integrate with Backend APIs and Langflow services.
- **Primary Tools:** React, Tailwind CSS, Tremor/Recharts.

## 6. AI / Langflow Engineer
**Focus:** Intelligent Insights and Automation.
- **Responsibilities:**
  - Design Langflow workflows for security auditing and revenue forecasting.
  - Integrate LLMs for anomaly detection and trend analysis.
  - Expose Langflow flows as API endpoints for the dashboard.
- **Primary Tools:** Langflow, OpenAI/Anthropic APIs, JSON.

---

## Agent Collaboration Workflow
1. **Context Sharing:** Always provide the `requirements_document.md` and `task_list.md` to any new agent.
2. **Atomic Tasks:** Pass the specific "Agent Prompt" from the `task_list.md` to the respective specialist.
3. **Verification:** After an agent completes a task, use a "QA Agent" or manual review to verify against the Given/When/Then Acceptance Criteria in `backlog_items.md`.
