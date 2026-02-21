# Product Backlog & Specification Document

## 1. Problem Statement
The current CRM system for 12,000 clients across Accounting, Consulting, Auditing, and Tax is fragmented and relies on manual workflows. This results in duplicate client records, lack of unified engagement history, manual intake processes, and slow cross-departmental reporting. A modern, containerized, and unified CRM is required to provide a single source of truth and scale with the business.

## 2. Scope
### In Scope (MVP)
*   **Infrastructure**: Docker-based architecture (Docker Desktop), PostgreSQL with persistent volumes, stateless app container.
*   **Core Functionality**: Unified client record, multi-service associations, engagement tracking per service line, notes, and document metadata.
*   **Security**: Role-Based Access Control (RBAC), audit logging, encryption at rest (volume level), and encryption in transit (TLS).
*   **Capabilities**: Full-text search (< 2s), basic reporting dashboard, API-first architecture.

### Out of Scope
*   Billing integration and time tracking.
*   Automated tax workflows.
*   Advanced analytics engine.
*   Direct file storage (internal document storage).
*   Field-level encryption for Tax IDs.

## 3. Functional Requirements
*From [requirements_document.md](requirements_document.md)*
1.  **FR-1**: Create, Edit, and Archive client records.
2.  **FR-2**: Associate a client with one or more lines of service (Accounting, Consulting, Auditing, Tax).
3.  **FR-3**: Track engagements per line of service.
4.  **FR-4**: Store notes and document references (metadata only for MVP).
5.  **FR-5**: Unified client record across all service lines to prevent duplication.
6.  **FR-6**: Role-based access control (RBAC) to restrict visibility of engagements between departments.
7.  **FR-7**: Full-text search for client history and tags.
8.  **FR-8**: Basic reporting dashboard including active clients by service, engagement pipeline, and manual revenue potential.
9.  **FR-9**: Audit logging of all record changes.
10. **FR-10**: API-first architecture for the backend.
11. **FR-11**: MCP server for AI interaction.
12. **FR-12**: Langflow-based insights workflow for security and business analysis.

## 4. Non-Functional Requirements
*From [requirements_document.md](requirements_document.md)*
1.  **NFR-1**: Must run locally using Docker Desktop and Docker Compose.
2.  **NFR-2**: PostgreSQL backend using named persistent volumes.
3.  **NFR-3**: Stateless application container architecture.
4.  **NFR-4**: Search performance: Results in < 2 seconds.
5.  **NFR-5**: Page load performance: < 3 seconds.
6.  **NFR-6**: Scalability: Support 12,000 clients, 100k+ records, designed for 5x growth.
7.  **NFR-7**: Security: TLS termination and host-level volume encryption.
8.  **NFR-8**: Configuration: Environment variables for all secrets/ports.
9.  **NFR-9**: Tech Stack: Node.js (TypeScript) API backend with Prisma ORM, React frontend, and Langflow.

## 5. Data Entities
*   **Client**: Name, contact info, unified unique identifier.
*   **LineOfService**: Accounting, Consulting, Auditing, Tax.
*   **Engagement**: Link to Client and LineOfService, status, dates.
*   **User/Role**: Staff members and their departmental permissions.
*   **Note**: Text content, timestamp, author, linked to Client/Engagement.
*   **DocumentMetadata**: Reference name, link/URI, upload date, linked to Client/Engagement.
*   **AuditLog**: Table for tracking changes to the above entities.

## 6. Acceptance Criteria (Sample)
### Feature: Client Creation
*   **Given** an authenticated user with "Editor" permissions
*   **When** they submit a new client record with valid data
*   **Then** the record is saved to the Postgres database
*   **And** an audit log entry is generated for the creation event.

### Feature: Search Performance
*   **Given** a database populated with 12,000 client records
*   **When** a user performs a full-text search for a specific tag
*   **Then** results must be returned to the UI in less than 2 seconds.

## 7. Definition of Ready Gaps
*   **Deployment Target**: Final production environment (Azure/AWS/K8s) is TBD.
*   **Document Metadata Schema**: Specific fields for metadata (beyond basic URI) need definition.
*   **Workflow Mapping**: Specific steps for "Engagement Tracking" (statuses, transitions) need detail.
*   **UI/UX**: Wireframes for the reporting dashboard are missing.

## 8. Product Backlog (MVP)

### Epic: Foundation & Infrastructure
*   **Feature: Containerized Environment**
    *   **PBI-1**: Create Docker Compose configuration with Node.js API and PostgreSQL.
    *   **PBI-2**: Implement persistent volume mapping for PostgreSQL.
    *   **PBI-3**: Setup environment variable configuration for DB credentials and networking.
*   **Feature: API Core**
    *   **PBI-4**: Scaffold Node.js (TypeScript) API project with stateless architecture.
    *   **PBI-5**: Initialize Prisma schema and implement initial database migration for core entities.

### Epic: Unified Client Management
*   **Feature: Core Client CRUD**
    *   **PBI-6**: API and UI for Creating, Editing, and Archiving Clients (FR-1, FR-5).
    *   **PBI-7**: Multi-service association logic for Clients (FR-2).
*   **Feature: AI Integration**
    *   **PBI-8**: Develop an MCP (Model Context Protocol) server to expose Client and Engagement data to AI agents (FR-11).
*   **Feature: Search Service**
    *   **PBI-9**: Implement Full-Text Search in PostgreSQL for Clients and Tags (FR-7).

### Epic: Service Engagement Tracking
*   **Feature: Engagement Management**
    *   **PBI-10**: Implement Engagement tracking API and UI per Service Line (FR-3).
    *   **PBI-11**: Implement Note-taking and Document Metadata storage (FR-4).

### Epic: Security & Governance
*   **Feature: Access Control**
    *   **PBI-12**: Implement RBAC logic to restrict visibility between departments (FR-6).
*   **Feature: Compliance & Auditing**
    *   **PBI-13**: Implement automated Audit Logging for all record changes (FR-9).
    *   **PBI-14**: Configure TLS termination and Volume Encryption (NFR-7).
    *   **PBI-15**: Implement Langflow-based security auditing workflow to identify anomalous record changes in Audit Logs (FR-12).

### Epic: Insights & Reporting
*   **Feature: Operations Dashboard**
    *   **PBI-16**: Build basic Dashboard UI for "Active Clients by Service" and "Engagement Pipeline" (FR-8).
    *   **PBI-17**: Integrate Langflow-based insights workflow for automated trend analysis and revenue potential forecasting (FR-12).
