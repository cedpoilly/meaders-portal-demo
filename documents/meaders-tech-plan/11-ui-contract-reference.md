# UI Contract Reference

## Purpose

This document defines the shared UI building blocks and the first domain-specific screen contracts. It should keep the UI layer reusable where that helps and explicit where business rules matter.

## Shared UI Components

### AppPageHeader

Purpose:

- consistent page title and action area

Props:

```ts
type HeaderAction = {
  label: string
  icon?: string
  color?: 'primary' | 'neutral' | 'error' | 'warning' | 'success'
  variant?: 'solid' | 'soft' | 'outline' | 'ghost'
  to?: string
  disabled?: boolean
  loading?: boolean
}
```

- `title: string`
- `subtitle?: string`
- `actions?: HeaderAction[]`

Events:

- `action(index: number)`

### AppTable

Purpose:

- thin wrapper around `UTable` with loading, empty state, row actions, and sortable columns

Props:

```ts
type TableColumn<T> = {
  key: keyof T | string
  label: string
  sortable?: boolean
}

type RowAction<T> = {
  key: string
  label: string
  icon?: string
  color?: 'primary' | 'neutral' | 'error' | 'warning'
  disabled?: (row: T) => boolean
  hidden?: (row: T) => boolean
}
```

- `columns`
- `rows`
- `loading?`
- `emptyTitle?`
- `emptyDescription?`
- `rowKey?`
- `rowActions?`

Events:

- `rowClick(row)`
- `rowAction({ action, row })`
- `sortChange({ column, direction })`

### AppFilterBar

Purpose:

- shared shell for list filtering

Field model:

```ts
type FilterField =
  | { type: 'search'; key: string; placeholder?: string }
  | { type: 'select'; key: string; label?: string; options: { label: string; value: string }[] }
  | { type: 'date'; key: string; label?: string }
  | { type: 'daterange'; keyFrom: string; keyTo: string; label?: string }
```

Props:

- `modelValue`
- `fields`
- `loading?`

Events:

- `update:modelValue(value)`
- `apply(value)`
- `reset()`

### AppPagination

Props:

- `page`
- `pageSize`
- `total`

Events:

- `change(page)`

### AppStatusBadge

Props:

- `kind: 'order' | 'payment' | 'erp' | 'generic'`
- `value: string`

Purpose:

- centralize status labels and colors for order, payment, and ERP state

### AppConfirmDialog

Props:

- `open`
- `title`
- `description?`
- `confirmLabel?`
- `cancelLabel?`
- `confirmColor?`
- `loading?`

Events:

- `update:open(value)`
- `confirm()`
- `cancel()`

### AppFormSection

Purpose:

- consistent grouping of form fields

Props:

- `title?`
- `description?`

### Field Wrappers

Use a consistent family of thin wrappers around Nuxt UI input components:

- `AppField`
- `AppSelectField`
- `AppDateField`
- `AppTimeField`
- `AppTextareaField`
- `AppMoney`
- `AppQuantity`

## Domain Screen Contracts

## Admin Orders List

Route:

- `/admin/orders`

Filters:

```ts
type OrderListFilters = {
  search: string
  status: '' | 'awaiting_payment' | 'submitted' | 'cancelled' | 'deleted'
  paymentStatus: '' | 'pending' | 'paid' | 'failed' | 'cancelled'
  erpStatus: '' | 'pending' | 'exported' | 'failed'
  clientId: string
  dateFrom: string
  dateTo: string
}
```

Row model:

```ts
type OrderListRow = {
  id: string
  orderNumber: string
  clientId: string
  clientName: string
  farmName: string
  createdAt: string
  requestedDeliveryDate: string
  requestedDeliveryTime: string
  total: number
  currency: string
  status: 'awaiting_payment' | 'submitted' | 'cancelled' | 'deleted'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled'
  erpStatus: 'pending' | 'exported' | 'failed'
  createdByName: string
}
```

Row actions:

- `view`
- `edit` only when not exported and not deleted
- `delete` only when not exported and not deleted
- `retryErpExport` only when ERP export failed

## Admin Products List

Route:

- `/admin/products`

Filters:

```ts
type ProductListFilters = {
  search: string
  categoryId: string
  isActive: '' | 'true' | 'false'
}
```

Row model:

```ts
type ProductListRow = {
  id: string
  sku: string
  name: string
  categoryId: string
  categoryName: string
  variantsCount: number
  minPrice: number
  maxPrice: number
  isActive: boolean
  updatedAt: string
}
```

Row actions:

- `edit`
- `activate`
- `deactivate`

## Customer Catalog

Route:

- `/catalog`

Filters:

```ts
type CatalogFilters = {
  search: string
  categorySlug: string
  page: number
  pageSize: number
}
```

Card model:

```ts
type CatalogProductCardModel = {
  id: string
  sku: string
  name: string
  description: string | null
  categoryName: string
  categorySlug: string
  variants: {
    id: string
    formName: string
    deliveryTypeName: string
    price: number
    currency: string
  }[]
}
```

Actions:

- select variant
- set quantity
- add to cart

## Non-Goals

Do not build:

- a generic CRUD page engine
- schema-driven form generation
- a highly dynamic data grid
- one component that tries to handle every entity in the admin

Keep the shared layer small and presentational. Keep business behavior in domain components.
