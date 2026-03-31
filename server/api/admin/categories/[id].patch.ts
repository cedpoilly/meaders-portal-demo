import { getRouterParam, readBody } from 'h3'
import { z } from 'zod'
import { updateAdminCategory } from '~~/server/services/catalog/category-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const categorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120),
  sortOrder: z.coerce.number().int().min(0).max(999),
  illustrationPath: z.string().trim().max(512).optional().nullable(),
  isActive: z.boolean()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = categorySchema.parse(await readBody(event))
  const category = await updateAdminCategory(getRouterParam(event, 'id') || '', {
    name: body.name,
    slug: body.slug,
    sortOrder: body.sortOrder,
    illustrationPath: body.illustrationPath || undefined,
    isActive: body.isActive
  })

  return { category }
})
