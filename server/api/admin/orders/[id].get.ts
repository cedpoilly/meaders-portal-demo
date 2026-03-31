import { getRouterParam } from 'h3'
import { getOrderForAdmin } from '~~/server/services/orders/order-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return { order: await getOrderForAdmin(getRouterParam(event, 'id') || '') }
})
