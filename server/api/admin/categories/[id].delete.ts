import { getRouterParam } from 'h3'
import { deleteAdminCategory } from '~~/server/services/catalog/category-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  return {
    category: await deleteAdminCategory(getRouterParam(event, 'id') || '')
  }
})
