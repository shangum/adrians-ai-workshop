# MVP Task List with Agent Prompts

## Epic: Foundation & Infrastructure
- [x] **PBI-1: Docker Compose Setup**
  - Create Docker Compose configuration for Node.js API and PostgreSQL.
  - > **Agent Prompt:** "Act as the DevOps Specialist. Create a `docker-compose.yml` file for a multi-container application. Include a `postgres:15-alpine` service and a placeholder `app` service for a Node.js backend. Configure a shared network and ensure the database container uses environment variables for the initial user and password."
- [x] **PBI-2: Database Persistence**
  - Implement persistent volume mapping for PostgreSQL to ensure data durability.
  - > **Agent Prompt:** "Act as the DevOps Specialist. Configure the Docker Compose file to use named volumes for PostgreSQL data persistence (`/var/lib/postgresql/data`). Verify that the volume is correctly defined in the top-level `volumes` key."
- [x] **PBI-3: Environment Configuration**
  - Setup environment variable management for database credentials, ports, and networking.
  - > **Agent Prompt:** "Act as the DevOps Specialist. Create a `.env.example` file containing all necessary environment variables for the project (DATABASE_URL, PORT, JWT_SECRET, etc.). Draft a `config.ts` utility using a library like `dotenv` or `zod` to validate these variables at runtime."
## Epic: API Scaffolding
- [x] **PBI-4: API Scaffolding**
  - Scaffold Node.js (TypeScript) API project following a stateless architecture.
  - > **Agent Prompt:** "Act as the Backend / API Engineer. Initialize a new Node.js project with TypeScript. Setup `express`, `ts-node-dev`, and essential middleware (CORS, Helmet). Structure the folders into `src/controllers`, `src/services`, `src/routes`, and `src/models`. Ensure the server is stateless by design."
- [x] **PBI-5: Prisma Schema & DB Migration**
  - Initialize Prisma schema and execute initial database migration for core entities.
  - > **Agent Prompt:** "Act as the Database Engineer. Setup Prisma ORM in the project. Define the initial `schema.prisma` with models for `Client`, `LineOfService`, `Engagement`, `User`, `Note`, and `AuditLog` based on the data entities in the backlog. Run the initial migration to create the tables in PostgreSQL."

## Epic: Unified Client Management
- [x] **PBI-6: Client CRUD (API & UI)**
  - Implement full CRUD operations for Clients (Create, Read, Update, Archive).
  - Ensure unified records to prevent duplication (FR-5).
  - > **Agent Prompt:** "Act as the Backend / API Engineer and Frontend Developer. Generate a set of RESTful API endpoints for Client management. Include a 'check for duplicates' logic in the Create Client service that verifies email or Tax ID uniqueness before insertion. Create a corresponding React component for listing and adding clients."
- [x] **PBI-7: Multi-service Association**
  - Implement logic to associate clients with multiple lines of service (Accounting, Consulting, etc.).
  - > **Agent Prompt:** "Act as the Backend / API Engineer. Update the Client model and API to support a many-to-many relationship with 'LineOfService'. Ensure that when updating a client, the user can toggle their active service lines (Accounting, Consulting, Auditing, Tax)."
- [x] **PBI-8: MCP Server Development**
  - Develop a Model Context Protocol (MCP) server to expose data to AI agents.
  - > **Agent Prompt:** "Act as the MCP Architect. Build an MCP server using the `@modelcontextprotocol/sdk`. Create tools that allow an AI agent to 'search_clients' and 'get_client_engagement_history' by querying the PostgreSQL database via Prisma."
- [x] **PBI-9: PostgreSQL Full-Text Search**
  - Implement full-text search capabilities for clients and tags with < 2s performance.
  - > **Agent Prompt:** "Act as the Database Engineer. Implement a high-performance search endpoint using PostgreSQL's `tsvector` and `tsquery`. Index the Client name, notes, and tags. Optimize the query to ensure sub-2-second response times for a dataset of 12,000 records."

## Epic: Service Engagement Tracking
- [x] **PBI-10: Engagement Management (API & UI)**
  - Implement tracking for engagements specific to each service line.
  - > **Agent Prompt:** "Act as the Backend / API Engineer and Frontend Developer. Create an Engagement service that links a Client to a LineOfService. Implement status tracking (e.g., Lead, Active, Completed, Cancelled). Ensure that each engagement record includes an owner (Staff User) and estimated revenue."
- [x] **PBI-11: Notes & Metadata Storage**
  - Implement storage and retrieval for client notes and document metadata.
  - > **Agent Prompt:** "Act as the Backend / API Engineer. Develop an API for adding rich-text notes and document metadata (file names, URIs, upload dates) to clients or individual engagements. Do not implement file storage; only store the reference metadata."

## Epic: Security & Governance
- [x] **PBI-12: Role-Based Access Control (RBAC)**
  - Implement RBAC logic to restrict visibility between departments.
  - > **Agent Prompt:** "Act as the Backend / API Engineer. Implement an authorization middleware that checks a user's department and role. Example: A 'Tax' staff member should only see engagements linked to the 'Tax' service line unless they have 'Manager' permissions."
- [x] **PBI-13: Automated Audit Logging**
  - Implement automated logging for all record changes.
  - > **Agent Prompt:** "Act as the Backend / API Engineer. Add a Prisma middleware or an interceptor to the service layer that automatically creates an `AuditLog` entry whenever a Client or Engagement is created, updated, or archived. Capture the User ID, action, and a 'delta' of the changed fields."
- [x] **PBI-14: Encryption & Security Hardening**
  - Configure TLS termination and host-level volume encryption.
  - > **Agent Prompt:** "Act as the DevOps Specialist. Provide a plan and configuration for securing the production environment. Include a Nginx reverse proxy configuration for TLS termination and instructions for enabling filesystem-level encryption on the Docker host for the database volume."
- [x] **PBI-15: AI-Driven Security Auditing**
  - Implement Langflow-based workflow to identify anomalous changes in audit logs.
  - > **Agent Prompt:** "Act as the AI / Langflow Engineer. Design a Langflow workflow that consumes the last 24 hours of Audit Logs. Use an LLM component to identify suspicious patterns, such as bulk client archiving or cross-department access attempts, and output a summary report."

## Epic: Insights & Reporting
- [x] **PBI-16: Basic Operations Dashboard**
  - Build UI for "Active Clients by Service" and "Engagement Pipeline".
  - > **Agent Prompt:** "Act as the Frontend Developer. Create a React dashboard using a library like Tremor or Recharts. Display a doughnut chart of clients per service line and a funnel visualization for the Engagement pipeline (Lead -> Active -> Completed)."
- [x] **PBI-17: Predictive Revenue Insights**
  - Integrate Langflow for trend analysis and revenue potential forecasting.
  - > **Agent Prompt:** "Act as the AI / Langflow Engineer. Integrate a Langflow API endpoint into the dashboard. Pass current engagement data to an AI workflow that calculates manual revenue potential based on historical engagement patterns and current status."
