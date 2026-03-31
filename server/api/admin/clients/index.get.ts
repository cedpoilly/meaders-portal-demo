import { listClients } from '~~/server/services/admin/client-service'
import { buildPagination } from '~~/server/utils/http/pagination'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const items = await listClients()

  return {
    items,
    pagination: buildPagination(1, items.length || 20, items.length)
  }
})
