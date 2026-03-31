# Prototype Package

## Purpose

This package defines the fastest useful path to a prototype that is both reviewable and reusable. The goal is not to produce polished design assets. The goal is to lock the workflow, remove UX ambiguity, and then build a coded prototype that becomes the base of the real application.

## Recommended Approach

Use a workflow-first prototype process:

1. define users, tasks, and state rules
2. sketch low-fidelity wireframes for key screens
3. review and iterate quickly
4. build a coded prototype in the real Nuxt app with mocked integrations
5. replace mocks with real services once the workflow is accepted

This avoids the two common failures:

- too much design work before any real interaction exists
- too much implementation before the user flow is validated

## Prototype Objectives

The prototype should prove that:

- customers can place an order with minimal confusion
- product variant selection is easy to understand
- checkout collects the right delivery information
- payment and post-payment states are understandable
- admins can monitor order state quickly
- admins can manage products with minimal friction

## Documents In This Package

- [Prototype Index](./prototype/README.md)
- [Personas And Roles](./prototype/01-personas-and-roles.md)
- [Core User Stories](./prototype/02-core-user-stories.md)
- [Screen Map](./prototype/03-screen-map.md)
- [Prototype Scope](./prototype/04-prototype-scope.md)
- [Coded Prototype Implementation Order](./prototype/05-coded-prototype-implementation-order.md)

Wireframe briefs:

- [01 Login](./prototype/wireframes/01-login.md)
- [02 Customer Catalog](./prototype/wireframes/02-customer-catalog.md)
- [03 Cart](./prototype/wireframes/03-cart.md)
- [04 Checkout](./prototype/wireframes/04-checkout.md)
- [05 Order Confirmation And Payment Result](./prototype/wireframes/05-order-confirmation-and-payment-result.md)
- [06 Customer Order History And Detail](./prototype/wireframes/06-customer-order-history-and-detail.md)
- [07 Admin Orders List And Detail](./prototype/wireframes/07-admin-orders-list-and-detail.md)
- [08 Admin Product Management](./prototype/wireframes/08-admin-product-management.md)

## What Should Be Real In The Prototype

Make these parts real early:

- route structure
- page composition
- form fields
- validation messages
- status labels and badges
- cart summary behavior
- list filtering patterns

These are UX-defining and expensive to redesign later.

## What Can Stay Mocked Initially

Mock these first if needed:

- auth verification
- catalog persistence
- cart persistence
- payment provider
- ERP export worker
- audit logging

The prototype should still use realistic seeded data and the real page structure.

## Exit Criteria

The prototype is ready to move into production implementation when a reviewer can:

- log in as a customer
- browse categories and products
- choose variants and add items to the cart
- fill delivery details
- go through a mock payment flow
- see confirmation and order history
- log in as an admin
- review order state and basic product management screens

## Review Cadence

Keep the prototype loop short:

- day 1 to 2: stories, screen map, first wireframe pass
- day 3: review and revise
- day 4 onward: coded prototype in the real app

Do not spend multiple weeks on static design before building the coded flow.
