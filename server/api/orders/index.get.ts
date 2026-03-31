import { buildPagination } from '~~/server/utils/http/pagination'
import { listOrdersForUser } from '~~/server/services/orders/order-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const items = await listOrdersForUser(user)

  return {
    items,
    pagination: buildPagination(1, 20, items.length)
  }
})
