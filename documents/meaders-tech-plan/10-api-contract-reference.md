# API Contract Reference

## Purpose

This document defines the concrete request and response shape for the phase 1 HTTP API. It should be used when implementing Nitro route handlers, shared schemas, and frontend composables.

## Common Rules

- All write endpoints validate request bodies with `Zod`.
- Customer endpoints require an authenticated session scoped to a client.
- Admin endpoints require an `internal_admin` session.
- List endpoints return `{ items, pagination }`.
- Error responses return `{ code, message, details? }`.

## Auth

### POST /api/auth/login

Request:

```json
{
  "email": "buyer@client.com",
  "password": "secret123"
}
```

Response:

```json
{
  "user": {
    "id": "usr_1",
    "clientId": "cli_1",
    "role": "customer_user",
    "email": "buyer@client.com",
    "fullName": "Jane Doe"
  },
  "expiresAt": "2026-04-02T10:00:00.000Z"
}
```

Validation:

- email required
- password required
- normalize email to lowercase before lookup

### POST /api/auth/logout

Response:

```json
{}
```

Implementation note:

- return `204 No Content` in the final implementation if preferred

### GET /api/auth/me

Response:

```json
{
  "user": {
    "id": "usr_1",
    "clientId": "cli_1",
    "role": "customer_user",
    "email": "buyer@client.com",
    "fullName": "Jane Doe"
  },
  "expiresAt": "2026-04-02T10:00:00.000Z"
}
```

### POST /api/dev/auth/mock-login

Request:

```json
{
  "email": "admin@meaders.local"
}
```

Rules:

- non-production only
- disabled when `AUTH_PROVIDER` is not `mock`

## Catalog

### GET /api/categories

Response:

```json
{
  "items": [
    {
      "id": "cat_1",
      "name": "Layers",
      "slug": "layers",
      "illustrationPath": "/images/categories/layers.png"
    }
  ]
}
```

### GET /api/products

Query:

- `search`
- `categorySlug`
- `page`
- `pageSize`

Response:

```json
{
  "items": [
    {
      "id": "prd_1",
      "sku": "FD-001",
      "name": "Layer Feed Premium",
      "description": "Balanced feed for laying hens.",
      "categoryName": "Layers",
      "categorySlug": "layers",
      "variants": [
        {
          "id": "var_1",
          "formName": "Pellets",
          "deliveryTypeName": "Bags",
          "price": 850.0,
          "currency": "MUR"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 42
  }
}
```

Rules:

- only active products and active variants are returned
- if a product has no active variants, it should not be shown

## Cart

### GET /api/cart

Response:

```json
{
  "id": "cart_1",
  "items": [
    {
      "id": "item_1",
      "productVariantId": "var_1",
      "productName": "Layer Feed Premium",
      "formName": "Pellets",
      "deliveryTypeName": "Bags",
      "quantity": 2.5,
      "unitPrice": 850.0,
      "lineTotal": 2125.0
    }
  ],
  "totals": {
    "subtotal": 2125.0,
    "total": 2125.0
  }
}
```

### POST /api/cart/items

Request:

```json
{
  "productVariantId": "var_1",
  "quantity": 2.5
}
```

Response:

```json
{
  "item": {
    "id": "item_1",
    "productVariantId": "var_1",
    "quantity": 2.5
  },
  "totals": {
    "subtotal": 2125.0,
    "total": 2125.0
  }
}
```

Validation:

- `quantity > 0`
- variant must exist and be active

### PATCH /api/cart/items/:id

Request:

```json
{
  "quantity": 3
}
```

### DELETE /api/cart/items/:id

Response:

```json
{
  "totals": {
    "subtotal": 0,
    "total": 0
  }
}
```

## Checkout And Orders

### POST /api/checkout

Request:

```json
{
  "farmId": "farm_3",
  "requestedDeliveryDate": "2026-04-02",
  "requestedDeliveryTime": "14:00:00",
  "deliveryNote": "North silo",
  "idempotencyKey": "c8d5d9e4-1d5b-4a89-a31e-a8a8106b0dad"
}
```

Response:

```json
{
  "orderId": "ord_1",
  "orderNumber": "MDR-000123",
  "status": "awaiting_payment",
  "payment": {
    "provider": "mips",
    "status": "pending",
    "redirectUrl": "https://mips.example/checkout/123"
  }
}
```

Validation:

- cart must not be empty
- `farmId` must belong to authenticated client
- delivery date must not be in the past
- totals are recalculated on the server

### GET /api/orders

Response:

```json
{
  "items": [
    {
      "id": "ord_1",
      "orderNumber": "MDR-000123",
      "createdAt": "2026-03-31T08:30:00.000Z",
      "total": 2125.0,
      "status": "submitted",
      "paymentStatus": "paid",
      "erpStatus": "pending"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 10
  }
}
```

### GET /api/orders/:id

Response:

```json
{
  "id": "ord_1",
  "orderNumber": "MDR-000123",
  "delivery": {
    "requestedDeliveryDate": "2026-04-02",
    "requestedDeliveryTime": "14:00:00",
    "farmName": "North Farm",
    "deliveryPlace": "North Farm",
    "deliveryAddress": "Riviere du Rempart"
  },
  "items": [
    {
      "id": "oi_1",
      "productName": "Layer Feed Premium",
      "formName": "Pellets",
      "deliveryTypeName": "Bags",
      "quantity": 2.5,
      "unitPrice": 850.0,
      "lineTotal": 2125.0
    }
  ],
  "totals": {
    "subtotal": 2125.0,
    "total": 2125.0
  },
  "paymentStatus": "paid",
  "erpStatus": "pending"
}
```

### GET /api/orders/:id/payment-status

Response:

```json
{
  "orderId": "ord_1",
  "paymentStatus": "paid",
  "erpStatus": "pending"
}
```

## Payments

### POST /api/payments/mips/callback

Request:

- provider-defined gateway payload

Response:

```json
{
  "ok": true
}
```

Rules:

- verify signature if provided by MIPS
- map provider reference to payment attempt
- update order payment status idempotently

## Admin Orders

### GET /api/admin/orders

Query:

- `search`
- `status`
- `paymentStatus`
- `erpStatus`
- `clientId`
- `dateFrom`
- `dateTo`
- `page`
- `pageSize`
- `sortBy`
- `sortDir`

Response:

```json
{
  "items": [
    {
      "id": "ord_1",
      "orderNumber": "MDR-000123",
      "clientId": "cli_1",
      "clientName": "Acme Farms Ltd",
      "farmName": "North Farm",
      "createdAt": "2026-03-31T08:30:00.000Z",
      "requestedDeliveryDate": "2026-04-02",
      "requestedDeliveryTime": "14:00:00",
      "total": 2125.0,
      "currency": "MUR",
      "status": "submitted",
      "paymentStatus": "paid",
      "erpStatus": "failed",
      "createdByName": "Jane Doe"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 10
  }
}
```

### PATCH /api/admin/orders/:id

Request:

```json
{
  "requestedDeliveryDate": "2026-04-03",
  "requestedDeliveryTime": "15:30:00",
  "deliveryNote": "Use side gate"
}
```

Rules:

- reject updates when `erpStatus = exported`

### DELETE /api/admin/orders/:id

Request:

```json
{
  "reason": "Customer called to cancel"
}
```

Rules:

- implement as soft delete or cancel
- log the admin action

### POST /api/admin/orders/:id/retry-erp-export

Response:

```json
{
  "exportJob": {
    "id": "exp_9",
    "orderId": "ord_1",
    "status": "pending"
  }
}
```

Rules:

- only allowed when the latest export failed

## Admin Products

### GET /api/admin/products

Response shape:

```json
{
  "items": [
    {
      "id": "prd_1",
      "sku": "FD-001",
      "name": "Layer Feed Premium",
      "categoryId": "cat_1",
      "categoryName": "Layers",
      "variantsCount": 2,
      "minPrice": 850.0,
      "maxPrice": 900.0,
      "isActive": true,
      "updatedAt": "2026-03-31T08:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 5
  }
}
```

### POST /api/admin/products

Request:

```json
{
  "sku": "FD-001",
  "name": "Layer Feed Premium",
  "description": "Balanced feed for laying hens.",
  "baseUnit": "kg",
  "categoryId": "cat_1",
  "variants": [
    {
      "formId": "form_1",
      "deliveryTypeId": "dtype_1",
      "erpCode": "ERP-001",
      "price": 850.0,
      "isActive": true
    }
  ]
}
```

### PATCH /api/admin/products/:id

Request:

- same shape as create, usually partial or full replacement depending on implementation choice

Implementation guidance:

- prefer full product update with explicit variant payload over many tiny nested endpoints

## Admin Supporting Data

Admin endpoints for categories, farms, clients, and users should follow the same shape:

- list endpoint with optional filters and pagination where useful
- create endpoint returning the created record
- update endpoint returning the updated record
- delete or deactivate endpoint returning the new state
