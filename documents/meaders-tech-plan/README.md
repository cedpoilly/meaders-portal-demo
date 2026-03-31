# Meaders Technical Plan

This folder groups the technical planning material for the Meaders customer ordering portal. It is meant to be reviewed by engineers and reused as implementation context for focused work packages.

## Scope Baseline

Phase 1 is a closed, login-only B2B ordering portal with:

- customer login
- product catalog by category
- persisted cart
- checkout with delivery details
- MIPS payment
- file-based ERP handoff
- admin order and product management

Phase 1 does not include ERP read-back, public browsing, reporting, or a generic e-commerce feature set.

## Decision Summary

- Framework: `Nuxt 4`
- UI layer: `Nuxt UI`
- Database: `PostgreSQL`
- ORM: `Drizzle`
- Architecture: modular monolith
- Auth for initial draft: local email/password plus mock auth
- Auth migration path: provider swap to `Supabase` later without rewriting app authorization
- Payment: `MIPS` as an external provider
- ERP integration: database-backed export queue writing files to the existing bridge

## Document Map

- [01 System Architecture](./01-system-architecture.md)
- [02 Auth And Access](./02-auth-and-access.md)
- [03 Domain And Data Model](./03-domain-and-data-model.md)
- [04 API And Backend Plan](./04-api-and-backend-plan.md)
- [05 Frontend And UI Plan](./05-frontend-and-ui-plan.md)
- [06 Order Payment And ERP Flow](./06-order-payment-and-erp-flow.md)
- [07 Delivery Plan And Workstreams](./07-delivery-plan-and-workstreams.md)
- [08 Repository Blueprint](./08-repository-blueprint.md)
- [09 Schema Reference](./09-schema-reference.md)
- [10 API Contract Reference](./10-api-contract-reference.md)
- [11 UI Contract Reference](./11-ui-contract-reference.md)
- [12 Testing And Operations](./12-testing-and-operations.md)
- [13 Prototype Package](./13-prototype-package.md)
- [Prototype Folder](./prototype/README.md)

## How To Use This Set

- Read `01` first for the overall system shape.
- Read `02` and `03` before building any server logic.
- Read `04` and `05` before starting endpoint or page work.
- Read `06` before implementing checkout, payment, or ERP export.
- Use `07` to split implementation into bounded work packages.
- Use `08` to scaffold the repository and module layout.
- Use `09`, `10`, and `11` as implementation references while building.
- Use `12` before setting up CI, staging, and release automation.
- Use `13` and the `prototype/` folder before committing to the first full UI build.
