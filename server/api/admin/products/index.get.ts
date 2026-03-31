import { getQuery } from 'h3'
import { buildPagination, getSingleQueryValue, parsePositiveInt } from '~~/server/utils/http/pagination'
import { listAdminProducts } from '~~/server/services/catalog/product-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  const page = parsePositiveInt(getSingleQueryValue(query.page), 1, 100)
  const pageSize = parsePositiveInt(getSingleQueryValue(query.pageSize), 10, 50)
  const search = getSingleQueryValue(query.search)
  const { items, total } = await listAdminProducts({
    search,
    page,
    pageSize
  })

  return {
    items,
    pagination: buildPagination(page, pageSize, total)
  }
})
