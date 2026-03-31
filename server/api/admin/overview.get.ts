import { getAdminOverview } from '~~/server/services/admin/overview-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  return {
    overview: await getAdminOverview()
  }
})
