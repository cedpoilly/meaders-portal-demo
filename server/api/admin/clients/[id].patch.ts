import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateClient } from '~~/server/services/admin/client-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const clientSchema = z.object({
  name: z.string().trim().min(1).max(120),
  erpCode: z.string().trim().max(64).optional().nullable(),
  isActive: z.boolean()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = clientSchema.parse(await readBody(event))
  const client = await updateClient(getRouterParam(event, 'id') || '', {
    name: body.name,
    erpCode: body.erpCode || undefined,
    isActive: body.isActive
  })

  return { client }
})
