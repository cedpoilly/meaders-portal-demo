import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { completeMockPayment } from '~~/server/services/payments/mock-payment-service'
import { requireUser } from '~~/server/utils/auth/require-user'

const mockPaymentSchema = z.object({
  outcome: z.enum(['paid', 'failed'])
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const orderId = getRouterParam(event, 'id') || ''
  const body = mockPaymentSchema.parse(await readBody(event))

  return completeMockPayment(user, orderId, body.outcome)
})
