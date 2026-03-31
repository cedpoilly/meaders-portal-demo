import { boolean, check, index, integer, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  illustrationPath: text('illustration_path'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  categoriesSlugUnique: uniqueIndex('categories_slug_unique').on(table.slug),
  categoriesIsActiveIdx: index('categories_is_active_idx').on(table.isActive),
  categoriesSortOrderIdx: index('categories_sort_order_idx').on(table.sortOrder)
}))

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  categoryId: uuid('category_id').notNull().references(() => categories.id, { onDelete: 'restrict' }),
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  baseUnit: text('base_unit').notNull(),
  erpCode: text('erp_code'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  productsSkuUnique: uniqueIndex('products_sku_unique').on(table.sku),
  productsErpCodeUnique: uniqueIndex('products_erp_code_unique').on(table.erpCode),
  productsCategoryIdIdx: index('products_category_id_idx').on(table.categoryId),
  productsIsActiveIdx: index('products_is_active_idx').on(table.isActive),
  productsBaseUnitNotBlank: check('products_base_unit_not_blank', sql`${table.baseUnit} <> ''`)
}))

export const productForms = pgTable('product_forms', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  isActive: boolean('is_active').notNull().default(true)
}, table => ({
  productFormsCodeUnique: uniqueIndex('product_forms_code_unique').on(table.code)
}))

export const deliveryTypes = pgTable('delivery_types', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  isActive: boolean('is_active').notNull().default(true)
}, table => ({
  deliveryTypesCodeUnique: uniqueIndex('delivery_types_code_unique').on(table.code)
}))

export const productVariants = pgTable('product_variants', {
  id: uuid('id').defaultRandom().primaryKey(),
  productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  formId: uuid('form_id').notNull().references(() => productForms.id, { onDelete: 'restrict' }),
  deliveryTypeId: uuid('delivery_type_id').notNull().references(() => deliveryTypes.id, { onDelete: 'restrict' }),
  erpCode: text('erp_code'),
  currency: text('currency').notNull().default('MUR'),
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, table => ({
  productVariantsProductFormDeliveryUnique: uniqueIndex('product_variants_product_form_delivery_unique').on(table.productId, table.formId, table.deliveryTypeId),
  productVariantsErpCodeUnique: uniqueIndex('product_variants_erp_code_unique').on(table.erpCode),
  productVariantsProductIdIdx: index('product_variants_product_id_idx').on(table.productId),
  productVariantsIsActiveIdx: index('product_variants_is_active_idx').on(table.isActive),
  productVariantsPricePositive: check('product_variants_price_positive', sql`${table.price} > 0`)
}))
