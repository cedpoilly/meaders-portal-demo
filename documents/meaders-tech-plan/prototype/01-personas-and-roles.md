# Personas And Roles

## Purpose

These are the primary prototype personas. They keep the first design cycle focused on the actual users of the portal instead of hypothetical roles.

## Customer User

Profile:

- works for a client company
- already knows the product domain
- wants to place orders quickly
- often works from a phone or tablet in the field

Primary goals:

- find the right product category quickly
- choose the right form and delivery type without second-guessing
- place an order in as few steps as possible
- confirm whether the order and payment went through

Primary frustrations to avoid:

- too many screens
- unclear difference between product, form, and delivery type
- weak feedback after payment

## Internal Admin

Profile:

- works for Meaders operations or sales support
- monitors incoming orders
- resolves exceptions and customer requests
- manages catalog and client data

Primary goals:

- see order state at a glance
- identify payment or ERP export failures quickly
- update orders safely when allowed
- manage products without navigating a complex back office

Primary frustrations to avoid:

- fragmented order state
- hidden failure conditions
- over-generic admin screens

## Phase 1 Role Model

Use only these roles in the prototype:

- `customer_user`
- `internal_admin`

Do not design for:

- public visitors
- customer-side admin
- configurable permission tiers

Those can be added later if required, but they should not complicate the first prototype cycle.
