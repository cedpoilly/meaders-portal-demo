import { readBody } from 'h3'
import { z } from 'zod'
import { loginWithMock } from '~~/server/services/auth/app-auth-service'

const mockLoginSchema = z.object({
  email: z.email()
})

export default defineEventHandler(async (event) => {
  if (process.env.NODE_ENV === 'production') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Mock auth disabled'
    })
  }

  const body = mockLoginSchema.parse(await readBody(event))
  return loginWithMock(event, body.email)
})
