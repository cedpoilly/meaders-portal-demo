import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { orders } from './orders'

export const paymentProvider = pgEnum('payment_provider', ['mock', 'mips'])
export const paymentAttemptStatus = pgEnum('payment_attempt_status', ['pending', 'succeeded', 'failed', 'cancelled'])
export const erpAction = pgEnum('erp_action', ['create', 'update', 'cancel'])
export const erpExportStatus = pgEnum('erp_export_status', ['pending', 'processing', 'exported', 'failed'])

export const paymentAttempts = pgTable('payment_attempts', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  provider: paymentProvider('provider').notNull(),
  status: paymentAttemptStatus('status').notNull(),
  idempotencyKey: text('idempotency_key').notNull(),
  providerReference: text('provider_reference'),
  providerPayload: jsonb('provider_payload').notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  paymentAttemptsOrderIdIdx: index('payment_attempts_order_id_idx').on(table.orderId),
  paymentAttemptsIdempotencyUnique: uniqueIndex('payment_attempts_idempotency_key_unique').on(table.idempotencyKey),
  paymentAttemptsProviderReferenceUnique: uniqueIndex('payment_attempts_provider_reference_unique').on(table.providerReference)
}))

export const erpExports = pgTable('erp_exports', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  action: erpAction('action').notNull(),
  status: erpExportStatus('status').notNull(),
  payloadJson: jsonb('payload_json').notNull(),
  fileName: text('file_name'),
  attemptCount: integer('attempt_count').notNull().default(0),
  lastError: text('last_error'),
  exportedAt: timestamp('exported_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  erpExportsOrderIdIdx: index('erp_exports_order_id_idx').on(table.orderId),
  erpExportsStatusIdx: index('erp_exports_status_idx').on(table.status)
}))
