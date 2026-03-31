import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateOrderForAdmin } from '~~/server/services/orders/order-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const updateOrderSchema = z.object({
  requestedDeliveryDate: z.string().min(1).optional(),
  requestedDeliveryTime: z.string().min(1).optional(),
  deliveryNote: z.string().nullable().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const orderId = getRouterParam(event, 'id') || ''
  const body = updateOrderSchema.parse(await readBody(event))

  return {
    order: await updateOrderForAdmin(orderId, body)
  }
})
