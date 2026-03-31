# Order Payment And ERP Flow

## Core Flow

The portal should treat order placement as a controlled sequence:

1. user builds a cart
2. user enters delivery details
3. system creates an order in `awaiting_payment`
4. system initiates payment
5. payment callback updates payment state
6. successful payment enqueues ERP export
7. worker writes the ERP file

This separates user-facing speed from external-system reliability.

## Checkout Transaction

Checkout should run in one database transaction:

1. load cart and cart items
2. validate cart is not empty
3. validate farm ownership
4. load product variants and current prices
5. recalculate totals
6. insert `orders`
7. insert `order_items`
8. insert `payment_attempts`
9. clear cart

If any step fails, the order should not be partially created.

## Order State Model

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

### erp_status

- `pending`
- `exported`
- `failed`

## Payment Handling

MIPS is external. The portal should still track:

- payment attempt creation
- payment provider reference
- raw callback payload
- final portal-side payment state

Rules:

- browser return is not the source of truth
- server callback is the source of truth
- callback processing must be idempotent
- duplicate callbacks must be harmless

## Payment Retry

If payment fails, the portal can either:

- create a new payment attempt for the same order
- or create a new order if business requires it

For phase 1, reusing the existing order with a new payment attempt is simpler unless MIPS imposes a different requirement.

## ERP Export Queue

Use `erp_exports` as the queue table.

Request lifecycle:

- checkout and payment handlers create export jobs
- admin retry action creates or resets export jobs
- the worker performs export execution

## Worker Rules

The worker should:

- poll pending or failed jobs
- lock one job
- build payload from order snapshots
- write the file atomically
- update success or failure status

It must not:

- query mutable product text for export display fields
- treat file write success as full ERP acceptance

## Admin State Rules

For phase 1, keep the admin rules conservative:

- allow update or cancel before ERP export
- block normal edits after `erp_status = exported`
- allow retry only when ERP export failed

This avoids portal and ERP data drifting apart.

## Failure Cases To Handle

### Duplicate Checkout Submission

Mitigation:

- require an idempotency key
- prevent duplicate order creation for the same in-flight request

### Paid Callback Without Browser Return

Mitigation:

- update the order from the callback alone
- let the order status screen poll or refresh independently

### Export Failure After Successful Payment

Mitigation:

- keep the order submitted
- mark ERP export failed
- surface retry controls to admin

### Catalog Changes After Order Creation

Mitigation:

- always export from order snapshot fields

## Contract To Lock Early

Confirm the ERP bridge specification before implementation starts:

- filename pattern
- destination path
- file encoding
- field order
- decimal format
- date and time format
- header and item line structure
