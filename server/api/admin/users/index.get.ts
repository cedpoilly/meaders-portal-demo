import { listUsers } from '~~/server/services/admin/user-service'
import { buildPagination } from '~~/server/utils/http/pagination'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const items = await listUsers()

  return {
    items,
    pagination: buildPagination(1, items.length || 20, items.length)
  }
})
