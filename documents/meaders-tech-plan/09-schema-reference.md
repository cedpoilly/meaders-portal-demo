# Schema Reference

## Scope

This document defines the target phase 1 PostgreSQL schema at the table and column level. It is the implementation reference for Drizzle schema authoring and migration review.

## Conventions

- Primary keys use `uuid`.
- Timestamps use `timestamptz`.
- Money fields use `numeric(12,2)`.
- Quantity fields use `numeric(12,3)`.
- Emails should be normalized to lowercase in application code.
- Deactivation is preferred over destructive deletes for operational records.

## Enums

### user_role

- `customer_user`
- `internal_admin`

### auth_provider

- `local`
- `mock`
- `supabase`

### order_status

- `awaiting_payment`
- `submitted`
- `cancelled`
- `deleted`

### payment_status

- `pending`
- `paid`
- `failed`
- `cancelled`

### payment_attempt_status

- `pending`
- `succeeded`
- `failed`
- `cancelled`

### payment_provider

- `mock`
- `mips`

### erp_status

- `pending`
- `exported`
- `failed`

### erp_action

- `create`
- `update`
- `cancel`

### erp_export_status

- `pending`
- `processing`
- `exported`
- `failed`

## Core Tables

### clients

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `name` | `text` | required |
| `erp_code` | `text` | nullable, unique |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- unique `erp_code` when present

### users

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `client_id` | `uuid` | nullable, foreign key to `clients.id` |
| `role` | `user_role` | required |
| `email` | `text` | required, unique |
| `full_name` | `text` | required |
| `phone` | `text` | nullable |
| `is_active` | `boolean` | default `true` |
| `last_login_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Application rules:

- `customer_user` must have `client_id`
- `internal_admin` should not be bound to a client in phase 1

### farms

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `client_id` | `uuid` | foreign key to `clients.id` |
| `name` | `text` | required |
| `erp_code` | `text` | nullable, unique |
| `address_text` | `text` | required |
| `contact_name` | `text` | nullable |
| `contact_phone` | `text` | nullable |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- `farms(client_id)`

## Auth Tables

### auth_identities

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `user_id` | `uuid` | foreign key to `users.id` |
| `provider` | `auth_provider` | required |
| `provider_user_id` | `text` | required |
| `email` | `text` | required |
| `email_verified` | `boolean` | default `false` |
| `created_at` | `timestamptz` | default `now()` |

Constraints:

- unique `(provider, provider_user_id)`
- unique `(user_id, provider)`

### local_credentials

| Column | Type | Notes |
| --- | --- | --- |
| `user_id` | `uuid` | primary key, foreign key to `users.id` |
| `password_hash` | `text` | required |
| `updated_at` | `timestamptz` | default `now()` |

### sessions

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `user_id` | `uuid` | foreign key to `users.id` |
| `token_hash` | `text` | required, unique |
| `expires_at` | `timestamptz` | required |
| `revoked_at` | `timestamptz` | nullable |
| `ip` | `inet` | nullable |
| `user_agent` | `text` | nullable |
| `created_at` | `timestamptz` | default `now()` |

### password_reset_tokens

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `user_id` | `uuid` | foreign key to `users.id` |
| `token_hash` | `text` | required, unique |
| `expires_at` | `timestamptz` | required |
| `used_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |

## Catalog Tables

### categories

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `name` | `text` | required |
| `slug` | `text` | required, unique |
| `sort_order` | `integer` | default `0` |
| `illustration_path` | `text` | nullable |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

### products

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `category_id` | `uuid` | foreign key to `categories.id` |
| `sku` | `text` | required, unique |
| `name` | `text` | required |
| `description` | `text` | nullable |
| `base_unit` | `text` | required |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- `products(category_id, is_active)`

### product_forms

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `code` | `text` | required, unique |
| `name` | `text` | required |
| `is_active` | `boolean` | default `true` |

### delivery_types

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `code` | `text` | required, unique |
| `name` | `text` | required |
| `is_active` | `boolean` | default `true` |

### product_variants

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `product_id` | `uuid` | foreign key to `products.id` |
| `form_id` | `uuid` | foreign key to `product_forms.id` |
| `delivery_type_id` | `uuid` | foreign key to `delivery_types.id` |
| `erp_code` | `text` | nullable, unique |
| `price` | `numeric(12,2)` | required |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Constraints:

- unique `(product_id, form_id, delivery_type_id)`
- non-negative `price`

Indexes:

- `product_variants(product_id, is_active)`

## Ordering Tables

### carts

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `user_id` | `uuid` | foreign key to `users.id`, unique |
| `client_id` | `uuid` | foreign key to `clients.id` |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

### cart_items

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `cart_id` | `uuid` | foreign key to `carts.id` |
| `product_variant_id` | `uuid` | foreign key to `product_variants.id` |
| `quantity` | `numeric(12,3)` | required, positive |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Constraints:

- unique `(cart_id, product_variant_id)`

### orders

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `order_number` | `text` | required, unique |
| `client_id` | `uuid` | foreign key to `clients.id` |
| `created_by_user_id` | `uuid` | foreign key to `users.id` |
| `status` | `order_status` | required |
| `payment_status` | `payment_status` | required |
| `erp_status` | `erp_status` | required |
| `currency` | `text` | default `MUR` |
| `subtotal` | `numeric(12,2)` | required |
| `total` | `numeric(12,2)` | required |
| `requested_delivery_date` | `date` | required |
| `requested_delivery_time` | `time` | required |
| `farm_id` | `uuid` | foreign key to `farms.id` |
| `delivery_place_snapshot` | `text` | required |
| `delivery_address_snapshot` | `text` | required |
| `delivery_note` | `text` | nullable |
| `submitted_at` | `timestamptz` | nullable |
| `deleted_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- `orders(client_id, created_at desc)`
- `orders(status, created_at desc)`
- `orders(erp_status, created_at desc)`

### order_items

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `order_id` | `uuid` | foreign key to `orders.id` |
| `product_variant_id` | `uuid` | foreign key to `product_variants.id` |
| `product_name_snapshot` | `text` | required |
| `sku_snapshot` | `text` | required |
| `form_name_snapshot` | `text` | required |
| `delivery_type_name_snapshot` | `text` | required |
| `erp_code_snapshot` | `text` | nullable |
| `unit_price` | `numeric(12,2)` | required |
| `quantity` | `numeric(12,3)` | required, positive |
| `line_total` | `numeric(12,2)` | required |

Indexes:

- `order_items(order_id)`

## Operations Tables

### payment_attempts

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `order_id` | `uuid` | foreign key to `orders.id` |
| `provider` | `payment_provider` | required |
| `status` | `payment_attempt_status` | required |
| `amount` | `numeric(12,2)` | required |
| `idempotency_key` | `text` | required |
| `provider_reference` | `text` | nullable, unique |
| `provider_payload` | `jsonb` | required |
| `completed_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- `payment_attempts(order_id, created_at desc)`

### erp_exports

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `order_id` | `uuid` | foreign key to `orders.id` |
| `action` | `erp_action` | required |
| `status` | `erp_export_status` | required |
| `payload_json` | `jsonb` | required |
| `file_name` | `text` | nullable |
| `attempt_count` | `integer` | default `0` |
| `last_error` | `text` | nullable |
| `exported_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | default `now()` |

Indexes:

- `erp_exports(status, created_at)`

### audit_logs

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key |
| `actor_user_id` | `uuid` | nullable, foreign key to `users.id` |
| `entity_type` | `text` | required |
| `entity_id` | `uuid` | required |
| `action` | `text` | required |
| `meta_json` | `jsonb` | required |
| `created_at` | `timestamptz` | default `now()` |

Indexes:

- `audit_logs(entity_type, entity_id, created_at desc)`

## Derived Rules

- cart totals are derived, not stored
- order totals are stored snapshots
- export payloads should be generated from order snapshots, then persisted on the export job
- customer-facing reads must always join back through `client_id`
