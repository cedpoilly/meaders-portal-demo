import { getRouterParam } from 'h3'
import { retryErpExport } from '~~/server/services/erp/erp-export-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  return {
    exportJob: await retryErpExport(getRouterParam(event, 'id') || '')
  }
})
