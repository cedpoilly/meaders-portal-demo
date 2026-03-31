import { readBody } from 'h3'
import { z } from 'zod'
import { createCheckout } from '~~/server/services/checkout/checkout-service'
import { requireUser } from '~~/server/utils/auth/require-user'

const checkoutSchema = z.object({
  farmId: z.uuid(),
  requestedDeliveryDate: z.string().min(1),
  requestedDeliveryTime: z.string().min(1),
  deliveryNote: z.string().optional().nullable()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = checkoutSchema.parse(await readBody(event))
  return createCheckout(user, {
    farmId: body.farmId,
    requestedDeliveryDate: body.requestedDeliveryDate,
    requestedDeliveryTime: body.requestedDeliveryTime,
    deliveryNote: body.deliveryNote || undefined
  })
})
