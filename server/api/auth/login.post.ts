import { readBody } from 'h3'
import { z } from 'zod'
import { loginWithPassword } from '~~/server/services/auth/app-auth-service'

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
})

export default defineEventHandler(async (event) => {
  const body = loginSchema.parse(await readBody(event))
  return loginWithPassword(event, body.email, body.password)
})
