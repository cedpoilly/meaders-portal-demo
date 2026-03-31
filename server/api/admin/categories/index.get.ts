import { buildPagination } from '~~/server/utils/http/pagination'
import { requireAdmin } from '~~/server/utils/auth/require-user'
import { listAdminCategories } from '~~/server/services/catalog/category-service'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const items = await listAdminCategories()

  return {
    items,
    pagination: buildPagination(1, items.length || 20, items.length)
  }
})
