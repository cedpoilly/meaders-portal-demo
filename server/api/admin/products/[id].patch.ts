import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateAdminProduct } from '~~/server/services/catalog/product-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const variantSchema = z.object({
  id: z.uuid().optional(),
  formId: z.uuid(),
  deliveryTypeId: z.uuid(),
  erpCode: z.string().trim().max(64).optional().nullable(),
  currency: z.string().trim().min(1).max(8),
  price: z.coerce.number().positive(),
  isActive: z.boolean()
})

const productSchema = z.object({
  categoryId: z.uuid(),
  sku: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().nullable(),
  baseUnit: z.string().trim().min(1).max(32),
  erpCode: z.string().trim().max(64).optional().nullable(),
  isActive: z.boolean(),
  variants: z.array(variantSchema).min(1)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = getRouterParam(event, 'id') || ''
  const body = productSchema.parse(await readBody(event))
  const product = await updateAdminProduct(productId, {
    categoryId: body.categoryId,
    sku: body.sku,
    name: body.name,
    description: body.description || undefined,
    baseUnit: body.baseUnit,
    erpCode: body.erpCode || undefined,
    isActive: body.isActive,
    variants: body.variants.map(variant => ({
      id: variant.id,
      formId: variant.formId,
      deliveryTypeId: variant.deliveryTypeId,
      erpCode: variant.erpCode || undefined,
      currency: variant.currency,
      price: variant.price,
      isActive: variant.isActive
    }))
  })

  return { product }
})
