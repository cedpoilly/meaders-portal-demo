import { getRouterParam } from 'h3'
import { getOrderForUser } from '~~/server/services/orders/order-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  const orderId = getRouterParam(event, 'id') || ''
  const user = await requireUser(event)
  const order = await getOrderForUser(user, orderId)

  return {
    orderId,
    paymentStatus: order?.paymentStatus || 'pending',
    erpStatus: order?.erpStatus || 'pending'
  }
})
