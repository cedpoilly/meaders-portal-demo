import { boolean, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { clients } from './core'

export const userRole = pgEnum('user_role', ['customer_user', 'internal_admin'])
export const authProvider = pgEnum('auth_provider', ['local', 'mock', 'supabase'])

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  role: userRole('role').notNull(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  usersEmailUnique: uniqueIndex('users_email_unique').on(table.email),
  usersClientIdIdx: index('users_client_id_idx').on(table.clientId),
  usersRoleIdx: index('users_role_idx').on(table.role)
}))

export const authIdentities = pgTable('auth_identities', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: authProvider('provider').notNull(),
  providerUserId: text('provider_user_id').notNull(),
  email: text('email').notNull(),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  authIdentityProviderUserUnique: uniqueIndex('auth_identities_provider_user_unique').on(table.provider, table.providerUserId),
  authIdentityUserProviderUnique: uniqueIndex('auth_identities_user_provider_unique').on(table.userId, table.provider),
  authIdentityUserIdx: index('auth_identities_user_id_idx').on(table.userId)
}))

export const localCredentials = pgTable('local_credentials', {
  userId: uuid('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  passwordHash: text('password_hash').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
})

export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  sessionsTokenHashUnique: uniqueIndex('sessions_token_hash_unique').on(table.tokenHash),
  sessionsUserIdIdx: index('sessions_user_id_idx').on(table.userId),
  sessionsExpiresAtIdx: index('sessions_expires_at_idx').on(table.expiresAt)
}))

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  passwordResetTokenUnique: uniqueIndex('password_reset_tokens_token_hash_unique').on(table.tokenHash),
  passwordResetUserIdIdx: index('password_reset_tokens_user_id_idx').on(table.userId)
}))
