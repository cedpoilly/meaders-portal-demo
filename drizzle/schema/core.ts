import { boolean, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'

export const clients = pgTable('clients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  erpCode: text('erp_code'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  clientsErpCodeUnique: uniqueIndex('clients_erp_code_unique').on(table.erpCode),
  clientsNameUnique: uniqueIndex('clients_name_unique').on(table.name),
  clientsIsActiveIdx: index('clients_is_active_idx').on(table.isActive)
}))

export const farms = pgTable('farms', {
  id: uuid('id').defaultRandom().primaryKey(),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  addressText: text('address_text').notNull(),
  contactName: text('contact_name'),
  contactPhone: text('contact_phone'),
  erpCode: text('erp_code'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  farmsClientIdIdx: index('farms_client_id_idx').on(table.clientId),
  farmsErpCodeUnique: uniqueIndex('farms_erp_code_unique').on(table.erpCode),
  farmsClientNameUnique: uniqueIndex('farms_client_name_unique').on(table.clientId, table.name)
}))
