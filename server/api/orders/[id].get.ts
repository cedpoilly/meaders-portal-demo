import { getRouterParam } from 'h3'
import { getOrderForUser } from '~~/server/services/orders/order-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  const orderId = getRouterParam(event, 'id') || ''
  const user = await requireUser(event)

  return getOrderForUser(user, orderId)
})
