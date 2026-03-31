import { getRouterParam } from 'h3'
import { deleteFarm } from '~~/server/services/admin/farm-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  return {
    farm: await deleteFarm(getRouterParam(event, 'id') || '')
  }
})
