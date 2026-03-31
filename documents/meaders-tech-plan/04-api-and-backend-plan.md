# API And Backend Plan

## Backend Principles

- Keep route handlers thin.
- Validate requests at the edge with `Zod`.
- Put business logic in service modules.
- Return explicit errors. Do not fail silently.
- Recalculate all pricing and totals on the server.

## Route Groups

### Auth

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/dev/auth/mock-login`

### Customer Catalog

- `GET /api/categories`
- `GET /api/products`

### Cart

- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:id`
- `DELETE /api/cart/items/:id`
- `DELETE /api/cart`

### Checkout And Orders

- `POST /api/checkout`
- `GET /api/orders`
- `GET /api/orders/:id`
- `GET /api/orders/:id/payment-status`

### Payment

- `POST /api/payments/mips/callback`

### Admin

- `GET /api/admin/orders`
- `GET /api/admin/orders/:id`
- `PATCH /api/admin/orders/:id`
- `DELETE /api/admin/orders/:id`
- `POST /api/admin/orders/:id/retry-erp-export`
- `GET/POST/PATCH/DELETE /api/admin/products`
- `GET/POST/PATCH/DELETE /api/admin/categories`
- `GET/POST/PATCH/DELETE /api/admin/farms`
- `GET/POST/PATCH /api/admin/clients`
- `GET/POST/PATCH /api/admin/users`

## Service Layout

Use domain services under `server/services/`:

- `auth`
- `catalog`
- `cart`
- `checkout`
- `orders`
- `payments`
- `erp`
- `admin`

Each route handler should:

1. parse request
2. validate request
3. load auth context
4. call one service method
5. map domain errors to HTTP responses

## Error Model

Use a small explicit error model:

- `UNAUTHENTICATED`
- `FORBIDDEN`
- `NOT_FOUND`
- `VALIDATION_ERROR`
- `CONFLICT`
- `STATE_ERROR`
- `EXTERNAL_PROVIDER_ERROR`
- `INTERNAL_ERROR`

Return:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Farm does not belong to the authenticated client."
}
```

## Pagination And Filtering

Admin list endpoints should support:

- `page`
- `pageSize`
- `sortBy`
- `sortDir`

Then add domain-specific filters on top:

- orders: search, client, statuses, dates
- products: search, category, active flag
- users: client, active flag

Keep list query state URL-driven on the frontend.

## Transaction Boundaries

Use database transactions for:

- checkout
- payment callback state changes
- admin order updates that touch multiple records

Do not wrap simple reads or isolated writes in unnecessary transactions.

## Background Work

The ERP export worker should not run inside the request lifecycle. Requests should only create or retry export jobs. The worker should own:

- row locking
- file generation
- retry accounting
- export status updates

## Logging

Minimum structured logging fields:

- `requestId`
- `userId`
- `clientId`
- `orderId`
- `paymentAttemptId`
- `erpExportId`

Use audit logs for admin mutations and critical operational state changes.
