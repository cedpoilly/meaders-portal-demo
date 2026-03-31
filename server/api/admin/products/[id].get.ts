import { getRouterParam } from 'h3'
import { getAdminProduct } from '~~/server/services/catalog/product-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = getRouterParam(event, 'id') || ''
  const product = await getAdminProduct(productId)

  return { product }
})
