import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateFarm } from '~~/server/services/admin/farm-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const farmSchema = z.object({
  clientId: z.uuid(),
  name: z.string().trim().min(1).max(120),
  addressText: z.string().trim().min(1).max(512),
  contactName: z.string().trim().max(120).optional().nullable(),
  contactPhone: z.string().trim().max(64).optional().nullable(),
  erpCode: z.string().trim().max(64).optional().nullable(),
  isActive: z.boolean()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = farmSchema.parse(await readBody(event))
  const farm = await updateFarm(getRouterParam(event, 'id') || '', {
    clientId: body.clientId,
    name: body.name,
    addressText: body.addressText,
    contactName: body.contactName || undefined,
    contactPhone: body.contactPhone || undefined,
    erpCode: body.erpCode || undefined,
    isActive: body.isActive
  })

  return { farm }
})
