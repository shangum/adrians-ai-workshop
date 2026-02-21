## Functional Requirements
*   **FR-1**: Create, Edit, and Archive client records.
*   **FR-2**: Associate a client with one or more lines of service (Accounting, Consulting, Auditing, Tax).
*   **FR-3**: Track engagements per line of service.
*   **FR-4**: Store notes and document references (metadata only for MVP).
*   **FR-5**: Unified client record across all service lines to prevent duplication.
*   **FR-6**: Role-based access control (RBAC) to restrict visibility of engagements between departments.
*   **FR-7**: Full-text search for client history and tags.
*   **FR-8**: Basic reporting dashboard including active clients by service, engagement pipeline, and manual revenue potential.
*   **FR-9**: Audit logging of all record changes.
*   **FR-10**: API-first architecture for the backend.
*   **FR-11**: Model Context Protocol (MCP) server to allow AI agents to query and interact with unified client records.
*   **FR-12**: End-to-end Langflow insights workflow for automated security auditing and business trend analysis.

## Non-Functional Requirements
*   **NFR-1**: Must run locally using Docker Desktop and Docker Compose.
*   **NFR-2**: PostgreSQL backend using named persistent volumes to ensure no data loss between restarts.
*   **NFR-3**: Stateless application container architecture.
*   **NFR-4**: Search performance: Results must return in < 2 seconds.
*   **NFR-5**: Page load performance: Pages must load in < 3 seconds.
*   **NFR-6**: Scalability: Support for 12,000 clients and 100,000+ engagement records, designed for 5x growth.
*   **NFR-7**: Security: Encryption at rest (volume level) and encryption in transit (TLS termination).
*   **NFR-8**: Configuration: Use environment variables for all credentials and port mappings (no hard-coding).
*   **NFR-9**: Tech Stack: Node.js (TypeScript) API backend with Prisma ORM, React frontend, and Langflow for advanced analytics.

## Open Questions
*   What is the specific production deployment target (TBD in Phase 2)?
*   What are the specific requirements for document metadata storage?
*   How will the "automated tax workflows" mentioned in out-of-scope be integrated in the future?
*   What is the specific UI/UX design (prototype needed to mitigate adoption risk)?

## Assumptions
*   **A-1**: .NET and TypeScript/React are the primary team strengths.
*   **A-2**: PostgreSQL full-text search is sufficient for initial search requirements.
*   **A-3**: Standard SQL aggregations are sufficient for reporting without a dedicated analytics engine.
*   **A-4**: Host-level volume encryption is sufficient for "encryption at rest" in the MVP.

## Out of Scope
*   Billing integration.
*   Time tracking.
*   Automated tax workflows.
*   Full analytics engine.
*   Direct file storage (internal storage for documents).
*   Field-level encryption for Tax IDs (eventual requirement, but not for MVP).
