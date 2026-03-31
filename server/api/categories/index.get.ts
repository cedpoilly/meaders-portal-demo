import { listCategories } from '~~/server/services/catalog/category-service'
import { requireUser } from '~~/server/utils/auth/require-user'

export default defineEventHandler(async (event) => {
  await requireUser(event)

  return {
    items: await listCategories()
  }
})
