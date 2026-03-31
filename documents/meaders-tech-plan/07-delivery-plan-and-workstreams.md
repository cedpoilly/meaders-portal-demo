# Delivery Plan And Workstreams

## Planning Principle

Do not organize the implementation as one long linear sequence for every contributor. Instead, group work by bounded domains with clear dependencies. This fits parallel development and also makes the project easier to delegate to AI agents.

## Workstream A: Foundation

Outcome:

- the application boots locally with the core stack and shared conventions in place

Scope:

- Nuxt 4 setup
- Nuxt UI setup
- Drizzle setup
- Docker and local Postgres
- seed script
- shared error and response helpers
- shared table, filter, pagination, and status components

Dependencies:

- none

## Workstream B: Auth And Access

Outcome:

- users can log in through local auth or mock auth and protected routes work

Scope:

- auth tables
- session service
- local provider
- mock provider
- auth endpoints
- login page
- route middleware

Dependencies:

- Workstream A

## Workstream C: Catalog And Product Admin

Outcome:

- admins can manage catalog data and customers can browse products by category

Scope:

- category, product, form, delivery type, and variant schema
- catalog APIs
- admin product and category APIs
- customer catalog page
- admin product and category pages

Dependencies:

- Workstream A
- Workstream B for protected pages

## Workstream D: Client Farm And User Admin

Outcome:

- admins can manage the core B2B account structure

Scope:

- client, farm, and user admin APIs
- client, farm, and user admin pages
- validation rules for client ownership and active flags

Dependencies:

- Workstream A
- Workstream B

## Workstream E: Cart And Customer Order Entry

Outcome:

- customers can build a cart and move into checkout

Scope:

- cart schema
- cart APIs
- cart composable
- catalog add-to-cart actions
- cart page
- delivery form

Dependencies:

- Workstream B
- Workstream C
- Workstream D for farm selection

## Workstream F: Checkout And Customer Orders

Outcome:

- customers can submit an order and review its history

Scope:

- orders schema
- checkout transaction
- customer order APIs
- checkout page
- customer orders list and detail

Dependencies:

- Workstream E

## Workstream G: Payment Integration

Outcome:

- paid and failed payment flows behave correctly and predictably

Scope:

- payment attempt schema
- mock payment service
- MIPS service
- payment callback handler
- payment status endpoint
- payment return UX

Dependencies:

- Workstream F

## Workstream H: ERP Export

Outcome:

- paid orders generate ERP export jobs and the worker writes bridge files safely

Scope:

- ERP export schema
- export worker
- ERP payload builder
- file writing logic
- admin retry action
- ERP status UI

Dependencies:

- Workstream F
- Workstream G for paid-order trigger

## Workstream I: Admin Orders

Outcome:

- admins can monitor orders and perform allowed operational actions

Scope:

- admin orders list API
- admin order detail API
- update and delete rules
- admin orders list and detail pages

Dependencies:

- Workstream F
- Workstream G
- Workstream H

## Workstream J: Quality And Release

Outcome:

- the application is safe to review in staging and ready for production hardening

Scope:

- integration tests
- end-to-end flows
- audit logging
- CI pipeline
- environment documentation
- deployment scripts

Dependencies:

- all functional workstreams

## Suggested Team Split

Three-engineer split:

- Engineer 1: backend and data owner
- Engineer 2: customer experience owner
- Engineer 3: admin, tests, and delivery owner

Suggested grouping:

- Engineer 1: B, C backend, E backend, F backend, G backend, H
- Engineer 2: C frontend, E frontend, F frontend, G frontend
- Engineer 3: D, I, J, and shared UI support in A

## Agent-Friendly Delegation Rules

Use bounded tasks with:

- one clear outcome
- narrow file ownership
- explicit dependencies
- explicit acceptance criteria

Good examples:

- build cart APIs
- build admin products list page
- implement MIPS callback handler
- implement ERP export worker

Bad examples:

- build the whole customer portal
- implement all admin features
- finish checkout end to end
