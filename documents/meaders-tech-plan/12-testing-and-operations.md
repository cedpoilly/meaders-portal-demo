# Testing And Operations

## Purpose

This document defines the minimum quality, runtime, and deployment expectations for the phase 1 system.

## Testing Strategy

Use three layers:

- unit tests
- integration tests
- end-to-end tests

## Unit Tests

Focus on isolated business logic:

- auth session helpers
- price and total calculation
- checkout validation
- order state transition rules
- payment callback mapping
- ERP file builder formatting

## Integration Tests

Focus on server behavior with a real or realistic test database:

- login, logout, and `me`
- customer catalog read endpoints
- cart mutations
- checkout transaction
- payment callback idempotency
- admin order filters
- ERP retry action

## End-To-End Tests

Focus on the highest-risk flows:

- customer logs in, browses catalog, adds to cart, checks out
- failed payment flow
- admin product management
- admin reviews a failed ERP export and retries it

## Seed Data

The local environment and test environment should include:

- one internal admin
- one customer user
- one client
- one or more farms
- multiple categories and products
- at least one failed ERP export scenario
- at least one order in each key state

## Logging

Use structured logs with these common fields when available:

- `requestId`
- `userId`
- `clientId`
- `orderId`
- `paymentAttemptId`
- `erpExportId`

Key events to log:

- login success and failure
- order creation
- payment callback receipt
- ERP export success and failure
- admin update, delete, and retry actions

## Audit Logs

Audit logs should capture:

- actor user
- entity type
- entity id
- action
- metadata relevant to the action

Minimum admin actions to audit:

- product create and update
- product deactivate
- farm update
- user update
- order update
- order cancel or delete
- ERP export retry

## Docker And Local Runtime

Use at least these services locally:

- `web`
- `worker`
- `postgres`

The worker should use the same image or codebase as the web app, with a different start command.

## Environment Variables

Minimum variables:

- `DATABASE_URL`
- `AUTH_PROVIDER`
- `SESSION_SECRET`
- `SESSION_TTL_HOURS`
- `MOCK_AUTH_ENABLED`
- `PAYMENT_PROVIDER`
- `MIPS_*` provider settings
- `ERP_EXPORT_ENABLED`
- `ERP_EXPORT_DIRECTORY`
- `APP_BASE_URL`

Keep secrets out of source control. Use environment-specific values for staging and production.

## CI Expectations

Every pull request should run:

- install
- lint
- typecheck
- unit tests
- integration tests

End-to-end tests can run in a heavier workflow if runtime cost becomes an issue, but the customer order flow should still be covered before release.

## Release Process

Minimum deployment flow:

1. build image
2. run migrations
3. deploy web service
4. deploy worker service
5. run smoke checks

Smoke checks should cover:

- app boots
- login works
- product list loads
- checkout endpoint responds
- worker can connect to database

## Backup And Recovery

At minimum, production operations should define:

- database backup schedule
- ERP export file retention policy
- procedure for replaying failed export jobs

## Operational Guardrails

- payment callback must be idempotent
- ERP export must write files atomically
- exported orders should not be silently editable
- failed external integrations must remain visible to admin users
