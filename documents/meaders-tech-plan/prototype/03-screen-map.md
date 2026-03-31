# Screen Map

## Purpose

This map defines the first prototype surface. It is the route and screen inventory to use before detailed implementation starts.

## Customer Screens

- `/login`
- `/catalog`
- `/cart`
- `/checkout`
- `/orders`
- `/orders/[id]`

## Admin Screens

- `/admin/orders`
- `/admin/orders/[id]`
- `/admin/products`
- `/admin/products/new`
- `/admin/products/[id]`

## Navigation Shape

### Customer

```text
Login
  -> Catalog
     -> Cart
        -> Checkout
           -> Payment Result / Order Confirmation
              -> Order History
                 -> Order Detail
```

### Admin

```text
Admin Orders List
  -> Admin Order Detail

Admin Products List
  -> Admin Product Create/Edit
```

## Notes

- Keep customer navigation shallow and task-focused.
- The prototype does not need a large admin dashboard landing page.
- Order history and order detail should feel like a continuation of the order flow, not a separate reporting section.
