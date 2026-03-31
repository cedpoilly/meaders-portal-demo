import { getRouterParam } from 'h3'
import { cancelOrderForAdmin } from '~~/server/services/orders/order-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const orderId = getRouterParam(event, 'id') || ''

  return {
    order: await cancelOrderForAdmin(orderId)
  }
})
