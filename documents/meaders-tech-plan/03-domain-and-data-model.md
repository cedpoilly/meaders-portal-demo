# Domain And Data Model

## Domain Model

The portal is B2B. A company places orders through one or more users. Delivery goes to a farm or delivery location linked to that company.

Core entities:

- `Client`
- `User`
- `Farm`
- `Category`
- `Product`
- `ProductForm`
- `DeliveryType`
- `ProductVariant`
- `Cart`
- `Order`
- `OrderItem`
- `PaymentAttempt`
- `ERPExport`

## Modeling Decisions

### Product Variants

Sellable items should be modeled as `product_variants`, not plain products. A variant represents the combination of:

- product
- form
- delivery type

Cart items and order items point to variants. This keeps multi-product ordering clean and avoids scattering form and delivery type logic across unrelated tables.

### Order Snapshots

Orders should store snapshots for:

- product name
- SKU
- form name
- delivery type name
- ERP code
- delivery place and address

This prevents history and ERP exports from changing after catalog or farm updates.

### Delivery Data

Phase 1 delivery data should live on the order header:

- requested delivery date
- requested delivery time
- farm
- delivery place snapshot
- delivery address snapshot
- delivery note

## Table Summary

### Clients And Users

- `clients`
- `users`
- `farms`

### Catalog

- `categories`
- `products`
- `product_forms`
- `delivery_types`
- `product_variants`

### Ordering

- `carts`
- `cart_items`
- `orders`
- `order_items`

### Operations

- `payment_attempts`
- `erp_exports`
- `audit_logs`

## Enums

Use enums for technical state only:

- `user_role`
- `order_status`
- `payment_status`
- `payment_attempt_status`
- `payment_provider`
- `erp_status`
- `erp_action`
- `erp_export_status`

Do not use enums for `product_forms` or `delivery_types`. Those should stay in lookup tables because they are business-managed values.

## Constraints

Use these minimum constraints:

- unique `users.email`
- unique `categories.slug`
- unique `products.sku`
- unique `product_variants(product_id, form_id, delivery_type_id)`
- unique `cart_items(cart_id, product_variant_id)`
- unique `orders.order_number`
- unique `payment_attempts.provider_reference` when present
- positive `quantity`
- non-negative `price`

Application rules should also enforce:

- customer users must have a client
- internal admins must not be scoped by client
- farms used at checkout must belong to the authenticated user’s client

## Indexing Strategy

Index for actual query paths:

- `farms(client_id)`
- `products(category_id, is_active)`
- `product_variants(product_id, is_active)`
- `orders(client_id, created_at desc)`
- `orders(status, created_at desc)`
- `orders(erp_status, created_at desc)`
- `payment_attempts(order_id, created_at desc)`
- `erp_exports(status, created_at)`
- `audit_logs(entity_type, entity_id, created_at desc)`

## Soft Delete Strategy

Use soft-delete or deactivation for:

- orders
- products
- categories if needed
- farms
- users

This preserves traceability and avoids breaking references from existing orders.

## Future Expansion Points

The schema should leave room for later additions without changing phase 1 behavior:

- client-specific pricing
- preferred products
- order amendment exports
- ERP read-back
- customer-side admin role
