import { readBody } from 'h3'
import { z } from 'zod'
import { createUser } from '~~/server/services/admin/user-service'
import { requireAdmin } from '~~/server/utils/auth/require-user'

const userSchema = z.object({
  clientId: z.uuid().optional().nullable(),
  fullName: z.string().trim().min(1).max(120),
  email: z.email(),
  role: z.enum(['customer_user', 'internal_admin']),
  isActive: z.boolean(),
  password: z.string().min(8).max(128)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const parsed = userSchema.safeParse(await readBody(event))

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid user payload.'
    })
  }

  const body = parsed.data
  const user = await createUser({
    clientId: body.clientId,
    fullName: body.fullName,
    email: body.email,
    role: body.role,
    isActive: body.isActive,
    password: body.password
  })

  return { user }
})
