import { getQuery } from 'h3'
import { buildPagination, getSingleQueryValue, parsePositiveInt } from '~~/server/utils/http/pagination'
import { listProducts } from '~~/server/services/catalog/product-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const page = parsePositiveInt(getSingleQueryValue(query.page), 1, 100)
  const pageSize = parsePositiveInt(getSingleQueryValue(query.pageSize), 12, 50)
  const search = getSingleQueryValue(query.search)
  const categorySlug = getSingleQueryValue(query.categorySlug)
  const { items, total } = await listProducts({
    search,
    categorySlug,
    page,
    pageSize
  })

  return {
    items,
    pagination: buildPagination(page, pageSize, total)
  }
})
