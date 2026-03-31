# Auth And Access

## Auth Strategy

Build auth in two layers:

- identity verification layer
- app session and authorization layer

The initial draft uses local email/password plus a mock auth provider for non-production environments. The application still owns users, roles, client membership, and authorization rules. This makes a later move to `Supabase` a provider swap instead of an app rewrite.

## Provider Model

Supported providers:

- `local`
- `mock`
- `supabase`

The active provider is selected through runtime configuration. The rest of the app should never import a provider-specific SDK directly.

## Core Tables

### users

Stores application users and authorization data:

- `client_id`
- `role`
- `email`
- `full_name`
- `is_active`

### auth_identities

Maps external identity providers to app users:

- `provider`
- `provider_user_id`
- `email`

### local_credentials

Stores password hashes for local auth only.

### sessions

Stores internal app sessions. The cookie holds a raw opaque token. The database stores only the hashed token.

### password_reset_tokens

Supports local reset flows if password reset is included in phase 1.

## Session Design

Use an opaque session cookie:

- cookie name: `meaders_session`
- cookie flags: `HttpOnly`, `SameSite=Lax`, `Secure` in production
- database value: `sha256(token)`

Session lifecycle:

1. user logs in
2. provider verifies credentials
3. app resolves the matching user
4. app creates a session row
5. app sets the secure cookie
6. protected requests load session plus user
7. logout revokes or deletes the session row

## Roles

Phase 1 uses two roles:

- `customer_user`
- `internal_admin`

Rules:

- `customer_user` must belong to a `client`
- `internal_admin` is not scoped to a client
- admin-only pages and endpoints require `internal_admin`

## Authorization Rules

Authorization stays in app code and database queries. Do not depend on provider claims for access control.

Customer rules:

- can view only their own client data
- can create orders for their client
- cannot edit submitted orders

Admin rules:

- can manage products, categories, farms, clients, and users
- can view all orders
- can update or cancel orders only under explicit state rules

## Nuxt Boundaries

### Frontend

Pages and composables should use only:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Server

Shared auth helpers should expose:

- `getSession(event)`
- `requireUser(event)`
- `requireAdmin(event)`

## Mock Auth

Mock auth should be available only in local or staging-like environments. It should:

- log in as seeded users
- create normal app sessions
- never be enabled in production

## Supabase Migration Path

When Supabase is approved:

1. implement the `supabase` provider
2. map Supabase identities into `auth_identities`
3. keep the same `users`, `sessions`, and authorization rules
4. keep the same frontend auth endpoints

This keeps migration cost low and limits the change to provider verification logic.

## Rules To Preserve

- do not make Supabase identity ids the primary ids of app users
- do not scatter auth logic across pages
- do not leak provider-specific behavior into domain services
- do not store raw session tokens in the database
