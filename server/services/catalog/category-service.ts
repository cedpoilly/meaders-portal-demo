import { asc, eq } from 'drizzle-orm'
import type { AdminCategoryListItem } from '~~/shared/admin/types'
import type { Category } from '~~/shared/catalog/types'
import { categories, products, productVariants } from '~~/drizzle/schema'
import { useDb } from '~~/server/utils/db/client'

export async function listCategories(): Promise<Category[]> {
  const rows = await useDb()
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name))

  return rows.map(category => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    illustrationPath: category.illustrationPath || undefined
  }))
}

export async function listAdminCategories(): Promise<AdminCategoryListItem[]> {
  const [categoryRows, productRows, variantRows] = await Promise.all([
    useDb()
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    useDb()
      .select({
        id: products.id,
        categoryId: products.categoryId
      })
      .from(products),
    useDb()
      .select({
        id: productVariants.id,
        productId: productVariants.productId
      })
      .from(productVariants)
  ])

  const productsByCategoryId = new Map<string, Set<string>>()
  const variantsByProductId = new Map<string, number>()

  for (const variant of variantRows) {
    variantsByProductId.set(variant.productId, (variantsByProductId.get(variant.productId) || 0) + 1)
  }

  for (const product of productRows) {
    const categoryProducts = productsByCategoryId.get(product.categoryId) || new Set<string>()
    categoryProducts.add(product.id)
    productsByCategoryId.set(product.categoryId, categoryProducts)
  }

  return categoryRows.map((category) => {
    const categoryProducts = Array.from(productsByCategoryId.get(category.id) || [])

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      productCount: categoryProducts.length,
      variantCount: categoryProducts.reduce((total, productId) => total + (variantsByProductId.get(productId) || 0), 0)
    }
  })
}

function normalizeOptionalText(value: string | undefined) {
  return value?.trim() ? value.trim() : null
}

function mapCategoryWriteError(caughtError: unknown): never {
  const postgresError = caughtError as { code?: string, detail?: string }

  if (postgresError?.code === '23505') {
    throw createError({
      statusCode: 409,
      statusMessage: postgresError.detail || 'A category with the same unique value already exists.'
    })
  }

  throw caughtError
}

export async function createAdminCategory(payload: {
  name: string
  slug: string
  sortOrder: number
  illustrationPath?: string
  isActive: boolean
}) {
  try {
    const [category] = await useDb()
      .insert(categories)
      .values({
        name: payload.name.trim(),
        slug: payload.slug.trim(),
        sortOrder: payload.sortOrder,
        illustrationPath: normalizeOptionalText(payload.illustrationPath),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .returning()

    return category || null
  }
  catch (caughtError) {
    mapCategoryWriteError(caughtError)
  }
}

export async function updateAdminCategory(id: string, payload: {
  name: string
  slug: string
  sortOrder: number
  illustrationPath?: string
  isActive: boolean
}) {
  try {
    const [category] = await useDb()
      .update(categories)
      .set({
        name: payload.name.trim(),
        slug: payload.slug.trim(),
        sortOrder: payload.sortOrder,
        illustrationPath: normalizeOptionalText(payload.illustrationPath),
        isActive: payload.isActive,
        updatedAt: new Date()
      })
      .where(eq(categories.id, id))
      .returning()

    if (!category) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Category not found.'
      })
    }

    return category
  }
  catch (caughtError) {
    mapCategoryWriteError(caughtError)
  }
}

export async function deleteAdminCategory(id: string) {
  const [category] = await useDb()
    .update(categories)
    .set({
      isActive: false,
      updatedAt: new Date()
    })
    .where(eq(categories.id, id))
    .returning()

  if (!category) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Category not found.'
    })
  }

  return category
}
