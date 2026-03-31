import { and, eq } from 'drizzle-orm'
import { farms } from '~~/drizzle/schema'
import { requireUser } from '~~/server/utils/auth/require-user'
import { useDb } from '~~/server/utils/db/client'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  if (!user.clientId) {
    return {
      items: []
    }
  }

  const items = await useDb()
    .select({
      id: farms.id,
      name: farms.name,
      addressText: farms.addressText
    })
    .from(farms)
    .where(and(
      eq(farms.clientId, user.clientId),
      eq(farms.isActive, true)
    ))

  return { items }
})
