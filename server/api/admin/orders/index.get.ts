import { getQuery } from 'h3'
import { buildPagination, getSingleQueryValue, parsePositiveInt } from '~~/server/utils/http/pagination'
import { listOrdersForAdminPage } from '~~/server/services/orders/order-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  const page = parsePositiveInt(getSingleQueryValue(query.page), 1, 100)
  const pageSize = parsePositiveInt(getSingleQueryValue(query.pageSize), 10, 50)
  const status = getSingleQueryValue(query.status)
  const erpStatus = getSingleQueryValue(query.erpStatus)
  const search = getSingleQueryValue(query.search)
  const { items, total } = await listOrdersForAdminPage({
    search,
    status: status as 'awaiting_payment' | 'submitted' | 'cancelled' | 'deleted' | undefined,
    erpStatus: erpStatus as 'pending' | 'exported' | 'failed' | undefined,
    page,
    pageSize
  })

  return {
    items,
    pagination: buildPagination(page, pageSize, total)
  }
})
