import { getAdminProductLookups } from '~~/server/services/catalog/product-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return getAdminProductLookups()
})
