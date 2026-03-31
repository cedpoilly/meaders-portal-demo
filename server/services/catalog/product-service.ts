import { and, asc, eq, inArray } from 'drizzle-orm'
import type {
  AdminProductDetail,
  AdminProductListItem,
  AdminProductLookups,
  AdminProductUpsertInput,
  CatalogLookupItem,
  ProductCard
} from '~~/shared/catalog/types'
import {
  categories,
  deliveryTypes,
  productForms,
  products,
  productVariants
} from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

type ProductRow = Awaited<ReturnType<typeof listProductRows>>[number]

async function listProductRows(whereClause?: ReturnType<typeof eq> | ReturnType<typeof and>) {
  return useDb()
    .select({
      productId: products.id,
      sku: products.sku,
      name: products.name,
      description: products.description,
      baseUnit: products.baseUnit,
      productErpCode: products.erpCode,
      productIsActive: products.isActive,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
      variantId: productVariants.id,
      variantErpCode: productVariants.erpCode,
      currency: productVariants.currency,
      price: productVariants.price,
      variantIsActive: productVariants.isActive,
      formId: productForms.id,
      formName: productForms.name,
      deliveryTypeId: deliveryTypes.id,
      deliveryTypeName: deliveryTypes.name
    })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .innerJoin(productVariants, eq(productVariants.productId, products.id))
    .innerJoin(productForms, eq(productForms.id, productVariants.formId))
    .innerJoin(deliveryTypes, eq(deliveryTypes.id, productVariants.deliveryTypeId))
    .where(whereClause)
    .orderBy(
      asc(categories.sortOrder),
      asc(categories.name),
      asc(products.name),
      asc(productForms.name),
      asc(deliveryTypes.name)
    )
}

function aggregateProductRows(rows: ProductRow[]) {
  const productsById = new Map<string, AdminProductDetail>()

  for (const row of rows) {
    const existing = productsById.get(row.productId)

    if (!existing) {
      productsById.set(row.productId, {
        id: row.productId,
        sku: row.sku,
        name: row.name,
        description: row.description || '',
        categoryId: row.categoryId,
        categoryName: row.categoryName,
        baseUnit: row.baseUnit,
        erpCode: row.productErpCode || undefined,
        isActive: row.productIsActive,
        variants: [{
          id: row.variantId,
          formId: row.formId,
          formName: row.formName,
          deliveryTypeId: row.deliveryTypeId,
          deliveryTypeName: row.deliveryTypeName,
          erpCode: row.variantErpCode || undefined,
          currency: row.currency,
          price: Number(row.price),
          isActive: row.variantIsActive
        }]
      })
      continue
    }

    existing.variants.push({
      id: row.variantId,
      formId: row.formId,
      formName: row.formName,
      deliveryTypeId: row.deliveryTypeId,
      deliveryTypeName: row.deliveryTypeName,
      erpCode: row.variantErpCode || undefined,
      currency: row.currency,
      price: Number(row.price),
      isActive: row.variantIsActive
    })
  }

  return Array.from(productsById.values())
}

function paginateItems<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export async function listProducts(options?: {
  search?: string
  categorySlug?: string
  page?: number
  pageSize?: number
}): Promise<{ items: ProductCard[]; total: number }> {
  const rows = await listProductRows(and(
    eq(categories.isActive, true),
    eq(products.isActive, true),
    eq(productVariants.isActive, true)
  ))

  const searchTerm = options?.search?.trim().toLowerCase()
  const categorySlug = options?.categorySlug?.trim()
  const page = options?.page || 1
  const pageSize = options?.pageSize || 20

  const items = aggregateProductRows(rows).map(product => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    categoryName: product.categoryName,
    categorySlug: rows.find(row => row.productId === product.id)?.categorySlug || '',
    variants: product.variants.map(variant => ({
      id: variant.id,
      formId: variant.formId,
      formName: variant.formName,
      deliveryTypeId: variant.deliveryTypeId,
      deliveryTypeName: variant.deliveryTypeName,
      erpCode: variant.erpCode,
      currency: variant.currency,
      price: variant.price,
      isActive: variant.isActive
    })),
    isActive: product.isActive
  })).filter((product) => {
    const matchesCategory = !categorySlug || product.categorySlug === categorySlug
    const matchesSearch = !searchTerm
      || product.name.toLowerCase().includes(searchTerm)
      || product.sku.toLowerCase().includes(searchTerm)

    return matchesCategory && matchesSearch
  })

  return {
    items: paginateItems(items, page, pageSize),
    total: items.length
  }
}

export async function listAdminProducts(options?: {
  search?: string
  page?: number
  pageSize?: number
}): Promise<{ items: AdminProductListItem[]; total: number }> {
  const rows = await listProductRows()
  const searchTerm = options?.search?.trim().toLowerCase()
  const page = options?.page || 1
  const pageSize = options?.pageSize || 20

  const items = aggregateProductRows(rows).map(product => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    categoryName: product.categoryName,
    baseUnit: product.baseUnit,
    erpCode: product.erpCode,
    variantsCount: product.variants.length,
    minPrice: Math.min(...product.variants.map(variant => variant.price)),
    isActive: product.isActive
  })).filter((product) => {
    return !searchTerm
      || product.name.toLowerCase().includes(searchTerm)
      || product.sku.toLowerCase().includes(searchTerm)
  })

  return {
    items: paginateItems(items, page, pageSize),
    total: items.length
  }
}

export async function getAdminProduct(id: string): Promise<AdminProductDetail | null> {
  const rows = await listProductRows(eq(products.id, id))
  return aggregateProductRows(rows)[0] || null
}

async function listLookupRows(): Promise<AdminProductLookups> {
  const [categoryRows, formRows, deliveryTypeRows] = await Promise.all([
    useDb()
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    useDb()
      .select()
      .from(productForms)
      .where(eq(productForms.isActive, true))
      .orderBy(asc(productForms.name)),
    useDb()
      .select()
      .from(deliveryTypes)
      .where(eq(deliveryTypes.isActive, true))
      .orderBy(asc(deliveryTypes.name))
  ])

  const toLookupItems = <T extends { id: string, name: string, code: string }>(rows: T[]): CatalogLookupItem[] => {
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      code: row.code
    }))
  }

  return {
    categories: categoryRows.map(category => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      illustrationPath: category.illustrationPath || undefined
    })),
    productForms: toLookupItems(formRows),
    deliveryTypes: toLookupItems(deliveryTypeRows)
  }
}

export async function getAdminProductLookups() {
  return listLookupRows()
}

function normalizeOptionalText(value: string | undefined) {
  return value?.trim() ? value.trim() : null
}

function mapCatalogWriteError(caughtError: unknown): never {
  const postgresError = caughtError as { code?: string, constraint_name?: string, constraint?: string, detail?: string }

  if (postgresError?.code === '23505') {
    throw createError({
      statusCode: 409,
      statusMessage: postgresError.detail || 'A product with the same unique value already exists.'
    })
  }

  throw caughtError
}

export async function createAdminProduct(payload: AdminProductUpsertInput) {
  const now = new Date()

  try {
    const productId = await useDb().transaction(async (tx) => {
      const [createdProduct] = await tx
        .insert(products)
        .values({
          categoryId: payload.categoryId,
          sku: payload.sku.trim(),
          name: payload.name.trim(),
          description: normalizeOptionalText(payload.description),
          baseUnit: payload.baseUnit.trim(),
          erpCode: normalizeOptionalText(payload.erpCode),
          isActive: payload.isActive,
          updatedAt: now
        })
        .returning({ id: products.id })

      if (!createdProduct) {
        throw new Error('Product could not be created.')
      }

      await tx.insert(productVariants).values(payload.variants.map(variant => ({
        productId: createdProduct.id,
        formId: variant.formId,
        deliveryTypeId: variant.deliveryTypeId,
        erpCode: normalizeOptionalText(variant.erpCode),
        currency: variant.currency.trim() || 'MUR',
        price: variant.price.toFixed(2),
        isActive: variant.isActive,
        updatedAt: now
      })))

      return createdProduct.id
    })

    return getAdminProduct(productId)
  }
  catch (caughtError) {
    mapCatalogWriteError(caughtError)
  }
}

export async function updateAdminProduct(id: string, payload: AdminProductUpsertInput) {
  const now = new Date()

  try {
    await useDb().transaction(async (tx) => {
      const [existingProduct] = await tx
        .select({ id: products.id })
        .from(products)
        .where(eq(products.id, id))
        .limit(1)

      if (!existingProduct) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Product not found.'
        })
      }

      await tx
        .update(products)
        .set({
          categoryId: payload.categoryId,
          sku: payload.sku.trim(),
          name: payload.name.trim(),
          description: normalizeOptionalText(payload.description),
          baseUnit: payload.baseUnit.trim(),
          erpCode: normalizeOptionalText(payload.erpCode),
          isActive: payload.isActive,
          updatedAt: now
        })
        .where(eq(products.id, id))

      const existingVariants = await tx
        .select({ id: productVariants.id })
        .from(productVariants)
        .where(eq(productVariants.productId, id))

      const existingVariantIds = new Set(existingVariants.map(variant => variant.id))
      const retainedVariantIds: string[] = []

      for (const variant of payload.variants) {
        if (variant.id && existingVariantIds.has(variant.id)) {
          retainedVariantIds.push(variant.id)
          await tx
            .update(productVariants)
            .set({
              formId: variant.formId,
              deliveryTypeId: variant.deliveryTypeId,
              erpCode: normalizeOptionalText(variant.erpCode),
              currency: variant.currency.trim() || 'MUR',
              price: variant.price.toFixed(2),
              isActive: variant.isActive,
              updatedAt: now
            })
            .where(eq(productVariants.id, variant.id))
          continue
        }

        const [createdVariant] = await tx
          .insert(productVariants)
          .values({
            productId: id,
            formId: variant.formId,
            deliveryTypeId: variant.deliveryTypeId,
            erpCode: normalizeOptionalText(variant.erpCode),
            currency: variant.currency.trim() || 'MUR',
            price: variant.price.toFixed(2),
            isActive: variant.isActive,
            updatedAt: now
          })
          .returning({ id: productVariants.id })

        if (!createdVariant) {
          throw new Error('Variant could not be created.')
        }

        retainedVariantIds.push(createdVariant.id)
      }

      const variantIdsToDeactivate = existingVariants
        .map(variant => variant.id)
        .filter(variantId => !retainedVariantIds.includes(variantId))

      if (variantIdsToDeactivate.length) {
        await tx
          .update(productVariants)
          .set({
            isActive: false,
            updatedAt: now
          })
          .where(inArray(productVariants.id, variantIdsToDeactivate))
      }
    })

    return getAdminProduct(id)
  }
  catch (caughtError) {
    mapCatalogWriteError(caughtError)
  }
}
