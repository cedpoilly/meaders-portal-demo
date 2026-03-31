# System Architecture

## Goals

The system should make ordering easy for existing client companies while keeping operations reliable and simple. Phase 1 should optimize for clarity, traceability, and safe integration with the current ERP handoff process.

## Architectural Approach

Build a single `Nuxt 4` application with:

- SSR customer and admin UI
- Nitro API routes
- PostgreSQL as the system of record
- one worker process from the same codebase for ERP export

This is a modular monolith, not a microservice system. The monolith keeps deployment and debugging simple while still allowing clear boundaries inside the code.

## Runtime Components

### Web App

The main application serves:

- customer pages
- admin pages
- JSON APIs
- auth session handling

### Database

PostgreSQL stores:

- users and sessions
- catalog data
- carts
- orders and payment attempts
- ERP export jobs
- audit logs

### Worker

The worker polls pending ERP export jobs, renders files from order snapshots, and writes them to the ERP bridge location. It should run as a separate process from the web app so ERP delays do not affect request latency.

## Module Boundaries

### Auth

Owns:

- login and logout
- session creation and lookup
- access guards
- provider abstraction for local, mock, and later Supabase auth

### Catalog

Owns:

- categories
- products
- forms
- delivery types
- product variants

### Cart

Owns:

- persisted cart state
- cart item mutations
- cart totals

### Checkout

Owns:

- delivery validation
- order creation transaction
- pricing recalculation
- payment initiation

### Payments

Owns:

- MIPS request building
- callback verification
- payment attempt tracking

### Orders

Owns:

- customer order history
- customer order detail
- admin order reads and update rules

### ERP

Owns:

- export queue
- file rendering
- retry behavior
- export status tracking

### Admin

Owns:

- products
- categories
- farms
- clients
- users
- order operations allowed in phase 1

## Repository Shape

Use this structure:

```text
app/
server/
shared/
drizzle/
worker/
scripts/
tests/
```

High-level placement:

- `app/` for pages, components, composables, and middleware
- `server/api/` for route handlers
- `server/services/` for domain logic
- `shared/` for schemas and types shared between client and server
- `drizzle/` for schema and migrations
- `worker/` for ERP export polling

## Cross-Cutting Rules

- Keep route handlers thin.
- Put business rules in services.
- Validate all request inputs with `Zod`.
- Use database transactions for checkout and payment state updates.
- Use opaque cookie sessions, not client-managed tokens.
- Scope every customer query by `client_id`.
- Store order snapshots so history and ERP exports do not depend on mutable catalog records.

## Out Of Scope For Phase 1

- microservices
- public catalog
- ERP read-back
- reports and dashboards
- generalized RBAC
- headless CMS
- advanced inventory logic
