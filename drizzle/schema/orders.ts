import { check, date, index, numeric, pgEnum, pgTable, text, time, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import { users } from './auth'
import { clients, farms } from './core'
import { productVariants } from './catalog'

export const orderStatus = pgEnum('order_status', ['awaiting_payment', 'submitted', 'cancelled', 'deleted'])
export const paymentStatus = pgEnum('payment_status', ['pending', 'paid', 'failed', 'cancelled'])
export const erpStatus = pgEnum('erp_status', ['pending', 'exported', 'failed'])

export const carts = pgTable('carts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  cartsUserIdUnique: uniqueIndex('carts_user_id_unique').on(table.userId),
  cartsClientIdIdx: index('carts_client_id_idx').on(table.clientId)
}))

export const cartItems = pgTable('cart_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  cartId: uuid('cart_id').notNull().references(() => carts.id, { onDelete: 'cascade' }),
  productVariantId: uuid('product_variant_id').notNull().references(() => productVariants.id, { onDelete: 'restrict' }),
  quantity: numeric('quantity', { precision: 12, scale: 3 }).notNull(),
  productNameSnapshot: text('product_name_snapshot').notNull(),
  skuSnapshot: text('sku_snapshot').notNull(),
  formNameSnapshot: text('form_name_snapshot').notNull(),
  deliveryTypeNameSnapshot: text('delivery_type_name_snapshot').notNull(),
  unitPriceSnapshot: numeric('unit_price_snapshot', { precision: 12, scale: 2 }).notNull(),
  currencySnapshot: text('currency_snapshot').notNull().default('MUR'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  cartItemsCartVariantUnique: uniqueIndex('cart_items_cart_variant_unique').on(table.cartId, table.productVariantId),
  cartItemsCartIdIdx: index('cart_items_cart_id_idx').on(table.cartId),
  cartItemsProductVariantIdIdx: index('cart_items_product_variant_id_idx').on(table.productVariantId),
  cartItemsQuantityPositive: check('cart_items_quantity_positive', sql`${table.quantity} > 0`),
  cartItemsUnitPricePositive: check('cart_items_unit_price_positive', sql`${table.unitPriceSnapshot} > 0`)
}))

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderNumber: text('order_number').notNull(),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'restrict' }),
  createdByUserId: uuid('created_by_user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  status: orderStatus('status').notNull().default('awaiting_payment'),
  paymentStatus: paymentStatus('payment_status').notNull().default('pending'),
  erpStatus: erpStatus('erp_status').notNull().default('pending'),
  currency: text('currency').notNull().default('MUR'),
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull(),
  total: numeric('total', { precision: 12, scale: 2 }).notNull(),
  requestedDeliveryDate: date('requested_delivery_date').notNull(),
  requestedDeliveryTime: time('requested_delivery_time').notNull(),
  farmId: uuid('farm_id').notNull().references(() => farms.id, { onDelete: 'restrict' }),
  deliveryPlaceSnapshot: text('delivery_place_snapshot').notNull(),
  deliveryAddressSnapshot: text('delivery_address_snapshot').notNull(),
  deliveryNote: text('delivery_note'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  ordersNumberUnique: uniqueIndex('orders_order_number_unique').on(table.orderNumber),
  ordersClientIdIdx: index('orders_client_id_idx').on(table.clientId),
  ordersStatusIdx: index('orders_status_idx').on(table.status),
  ordersPaymentStatusIdx: index('orders_payment_status_idx').on(table.paymentStatus),
  ordersErpStatusIdx: index('orders_erp_status_idx').on(table.erpStatus),
  ordersTotalPositive: check('orders_total_positive', sql`${table.total} >= 0`),
  ordersSubtotalPositive: check('orders_subtotal_positive', sql`${table.subtotal} >= 0`)
}))

export const orderItems = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productVariantId: uuid('product_variant_id').notNull().references(() => productVariants.id, { onDelete: 'restrict' }),
  productNameSnapshot: text('product_name_snapshot').notNull(),
  skuSnapshot: text('sku_snapshot').notNull(),
  formNameSnapshot: text('form_name_snapshot').notNull(),
  deliveryTypeNameSnapshot: text('delivery_type_name_snapshot').notNull(),
  unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull(),
  quantity: numeric('quantity', { precision: 12, scale: 3 }).notNull(),
  lineTotal: numeric('line_total', { precision: 12, scale: 2 }).notNull()
}, table => ({
  orderItemsOrderIdIdx: index('order_items_order_id_idx').on(table.orderId),
  orderItemsOrderVariantUnique: uniqueIndex('order_items_order_variant_unique').on(table.orderId, table.productVariantId),
  orderItemsQuantityPositive: check('order_items_quantity_positive', sql`${table.quantity} > 0`),
  orderItemsUnitPricePositive: check('order_items_unit_price_positive', sql`${table.unitPrice} > 0`),
  orderItemsLineTotalPositive: check('order_items_line_total_positive', sql`${table.lineTotal} >= 0`)
}))
