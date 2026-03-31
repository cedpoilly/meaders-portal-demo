import { buildPagination } from '~~/server/utils/http/pagination'
import { requireAdmin } from '~~/server/utils/auth/require-user'
import { listAdminFarms } from '~~/server/services/admin/farm-service'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const items = await listAdminFarms()

  return {
    items,
    pagination: buildPagination(1, items.length || 20, items.length)
  }
})
