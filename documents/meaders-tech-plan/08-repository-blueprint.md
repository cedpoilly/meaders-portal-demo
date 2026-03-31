# Repository Blueprint

## Purpose

This document defines the target repository layout for the initial draft. It aims to keep the codebase easy to navigate, easy to split across contributors, and safe to evolve as the project grows.

## Top-Level Structure

```text
meaders-portal/
├─ app/
├─ server/
├─ shared/
├─ drizzle/
├─ worker/
├─ scripts/
├─ tests/
├─ public/
├─ Dockerfile
├─ docker-compose.yml
├─ nuxt.config.ts
├─ package.json
└─ tsconfig.json
```

## App Structure

```text
app/
├─ app.vue
├─ assets/
│  └─ css/main.css
├─ layouts/
│  ├─ default.vue
│  ├─ admin.vue
│  └─ auth.vue
├─ middleware/
│  ├─ auth.ts
│  ├─ admin.ts
│  └─ guest.ts
├─ pages/
│  ├─ login.vue
│  ├─ catalog/index.vue
│  ├─ cart.vue
│  ├─ checkout.vue
│  ├─ orders/index.vue
│  ├─ orders/[id].vue
│  ├─ admin/index.vue
│  ├─ admin/orders/index.vue
│  ├─ admin/orders/[id].vue
│  ├─ admin/products/index.vue
│  ├─ admin/products/new.vue
│  ├─ admin/products/[id].vue
│  ├─ admin/categories/index.vue
│  ├─ admin/farms/index.vue
│  ├─ admin/clients/index.vue
│  └─ admin/users/index.vue
├─ components/
│  ├─ ui/
│  ├─ auth/
│  ├─ catalog/
│  ├─ cart/
│  ├─ checkout/
│  ├─ orders/
│  └─ admin/
└─ composables/
   ├─ useAuth.ts
   ├─ useCatalog.ts
   ├─ useCart.ts
   ├─ useCheckout.ts
   ├─ useOrders.ts
   └─ useAdminOrders.ts
```

## Server Structure

```text
server/
├─ api/
│  ├─ auth/
│  ├─ dev/auth/
│  ├─ categories/
│  ├─ products/
│  ├─ cart/
│  ├─ checkout/
│  ├─ orders/
│  ├─ payments/
│  └─ admin/
├─ services/
│  ├─ auth/
│  ├─ catalog/
│  ├─ cart/
│  ├─ checkout/
│  ├─ orders/
│  ├─ payments/
│  ├─ erp/
│  └─ admin/
└─ utils/
   ├─ auth/
   ├─ db/
   ├─ errors/
   ├─ http/
   └─ logging/
```

## Shared Structure

`shared/` should only contain code safe to import from both client and server:

- `shared/auth/`
- `shared/catalog/`
- `shared/cart/`
- `shared/checkout/`
- `shared/orders/`
- `shared/common/`

Use it for:

- Zod schemas
- plain types
- constants
- DTO definitions

Do not put server-only helpers or environment-specific code under `shared/`.

## Database Structure

```text
drizzle/
├─ schema/
│  ├─ core.ts
│  ├─ auth.ts
│  ├─ catalog.ts
│  ├─ orders.ts
│  └─ operations.ts
└─ migrations/
```

Suggested split:

- `core.ts`: clients, farms
- `auth.ts`: users, identities, credentials, sessions
- `catalog.ts`: categories, products, forms, delivery types, variants
- `orders.ts`: carts, cart items, orders, order items
- `operations.ts`: payment attempts, ERP exports, audit logs

## Worker And Scripts

`worker/`

- `erp-export-worker.ts`

`scripts/`

- `seed.ts`
- `create-admin.ts`
- optional local utilities for resetting fixture data

Keep one responsibility per script. Do not turn `scripts/` into a second application.

## Tests

```text
tests/
├─ unit/
├─ integration/
└─ e2e/
```

Suggested focus:

- `unit/`: calculations, status rules, payload builders
- `integration/`: API handlers and service flows with a test database
- `e2e/`: critical user journeys

## Code Ownership Boundaries

Use these boundaries to reduce merge conflicts:

- backend-heavy work mostly touches `server/`, `drizzle/`, and `shared/`
- customer UI mostly touches `app/pages/catalog`, `app/pages/cart`, `app/pages/checkout`, `app/components/catalog`, `app/components/cart`, `app/components/checkout`
- admin UI mostly touches `app/pages/admin`, `app/components/admin`, and shared UI wrappers

## Coding Rules

- Keep route handlers thin.
- Prefer explicit service methods over generic helpers.
- Keep business rules in domain services, not in components.
- Use one service per domain area, not one service per table.
- Use shared schemas for request and response DTOs where it reduces duplication.
- Avoid creating a generic CRUD framework.
