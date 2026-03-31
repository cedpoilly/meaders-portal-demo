# Coded Prototype Implementation Order

## Purpose

This order keeps the prototype useful as early as possible while minimizing rework.

## Phase 1: Shell And Access

- scaffold Nuxt 4 app shell
- add customer and admin layouts
- add route middleware stubs
- build login screen
- add mock auth and seeded users

Outcome:

- reviewers can switch between customer and admin paths

## Phase 2: Customer Ordering Flow

- build customer catalog page
- build product card and variant selector
- build cart page
- build checkout page
- add mock order submission and mock payment result

Outcome:

- a customer can complete the main ordering journey end to end

## Phase 3: Customer History And States

- build order confirmation screen
- build order history page
- build order detail page
- add paid, failed, pending, and ERP-pending sample states

Outcome:

- reviewers can evaluate post-checkout clarity

## Phase 4: Admin Operations Prototype

- build admin orders list
- build admin order detail
- build admin products list
- build admin product form

Outcome:

- reviewers can evaluate core admin workflow

## Phase 5: Hardening The Prototype

- replace obvious mock logic with real page-level validation
- normalize component patterns
- add realistic empty, loading, and error states
- prepare the prototype for implementation handoff

Outcome:

- the prototype becomes the UI baseline for production implementation

## Rules

- do not wait for perfect visuals before moving to coded screens
- do not wire real external integrations before the flow is approved
- keep seeded states rich enough to simulate real operational cases
