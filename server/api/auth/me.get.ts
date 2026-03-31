import { getCurrentAuthState } from '~~/server/services/auth/app-auth-service'

export default defineEventHandler(async (event) => {
  const authState = await getCurrentAuthState(event)

  if (!authState) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthenticated'
    })
  }

  return authState
})
