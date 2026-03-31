# Frontend And UI Plan

## Frontend Principles

- Keep the UI task-driven.
- Optimize for fast order entry.
- Keep navigation shallow.
- Build mobile-first layouts.
- Use explicit domain components over generic page builders.

## Nuxt Structure

Use:

- `app/pages/` for routes
- `app/layouts/` for customer, admin, and auth shells
- `app/components/` for shared and domain UI
- `app/composables/` for data access and page logic
- `app/middleware/` for route protection

Enable Nuxt typed routes if the project setup supports them cleanly. They are helpful for admin and customer navigation safety, but they should remain an implementation convenience, not a core dependency.

## Main Route Areas

### Customer

- `/login`
- `/catalog`
- `/cart`
- `/checkout`
- `/orders`
- `/orders/[id]`

### Admin

- `/admin`
- `/admin/orders`
- `/admin/orders/[id]`
- `/admin/products`
- `/admin/products/new`
- `/admin/products/[id]`
- `/admin/categories`
- `/admin/farms`
- `/admin/clients`
- `/admin/users`

## Reusable UI Layer

Create a small shared component set around `Nuxt UI`:

- `AppPageHeader`
- `AppEmptyState`
- `AppStatusBadge`
- `AppTable`
- `AppPagination`
- `AppFilterBar`
- `AppConfirmDialog`
- `AppFormSection`
- field wrappers such as `AppField`, `AppSelectField`, `AppDateField`, and `AppTimeField`

These should be thin wrappers or compositions. Do not build a generic admin framework.

## Domain Components

Keep business components explicit:

- `OrderTable`
- `OrderItemsTable`
- `ProductForm`
- `VariantListEditor`
- `FarmForm`
- `ClientForm`
- `UserForm`
- `DeliveryForm`
- `CartSummary`
- `CheckoutReview`

These components should compose the shared UI layer instead of trying to be reusable across every domain.

## State Management

Use server data as the source of truth.

Preferred approach:

- `useFetch` and `$fetch` for server data
- composables for page-level coordination
- minimal client-only state for transient UI concerns

Do not add `Pinia` unless state complexity clearly justifies it.

## URL State

Keep these values in the URL:

- admin filters
- admin pagination
- admin sorting
- customer catalog search
- customer catalog category selection

Do not keep temporary cart input or modal state in the URL.

## Screen-Specific UI Guidance

### Customer Catalog

- use cards or compact list rows, not a table
- keep filters minimal
- make variant selection obvious
- keep add-to-cart interaction fast on mobile

### Cart

- show quantity, variant details, line total, and subtotal clearly
- keep summary visible without crowding mobile

### Checkout

- use one clear linear form
- show delivery details before payment handoff
- show order summary and total before redirecting to MIPS

### Admin Lists

- keep table filters URL-driven
- centralize status colors through `AppStatusBadge`
- use confirm dialogs for destructive actions

## Accessibility And Quality

- keep form labels explicit
- use semantic headings and table markup
- keep keyboard navigation intact
- surface validation errors clearly at field and form level
