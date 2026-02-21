# AdrianCRM Backend API

This is the backend for the AdrianCRM platform, built with Express, Prisma, and TypeScript.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   Copy `.env.example` to `.env` and update the database connection string.

3. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

### Running the Application

1. Start the development server:
   ```bash
   npm run dev
   ```

2. The API will be available at `http://localhost:3000`.

## Testing

The project uses [Vitest](https://vitest.dev/) for unit and integration testing.

### Running Tests

To run the full test suite:
```bash
npm test
```

### Test Structure

- `src/__tests__/client.service.test.ts`: Unit tests for ClientService (mocked Prisma).
- `src/__tests__/engagement.service.test.ts`: Unit tests for EngagementService (mocked Prisma + RBAC).
- `src/__tests__/routes.integration.test.ts`: Integration tests for API routes using Supertest.

### Writing Tests

1. Place test files in `src/__tests__/`.
2. Use `vi.mock()` to mock external dependencies like Prisma or middleware.
3. Run `npm test` to verify changes.
