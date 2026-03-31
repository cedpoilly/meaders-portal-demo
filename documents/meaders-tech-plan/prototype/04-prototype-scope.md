# Prototype Scope

## Purpose

This document defines what the first coded prototype must include, what can be mocked, and what is intentionally deferred.

## In Scope

- login screen
- customer catalog browsing
- variant selection
- cart management
- checkout with delivery fields
- mock payment flow
- order confirmation and order history
- admin orders list and detail
- admin products list and basic create or edit flow
- mobile-friendly layout for customer ordering screens

## Real In Prototype

- route structure
- page components
- form layouts
- field validation
- status badges
- seeded product and order data
- realistic success and failure states

## Mocked In Prototype

- auth provider verification
- payment provider integration
- ERP file writing
- full persistence for all admin changes if that slows the first review cycle

## Out Of Scope

- polished visual design system
- final branding pass
- Supabase integration
- full MIPS integration
- real ERP bridge
- reporting and dashboards
- advanced role management

## Prototype Review Questions

- Can a customer place an order without confusion?
- Is the variant model understandable?
- Is delivery information collected in the right place and with the right labels?
- Are payment and confirmation states clear?
- Can admin users identify problematic orders quickly?
- Is product management simple enough for phase 1 operations?
