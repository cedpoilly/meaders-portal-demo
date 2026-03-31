import { logout } from '~~/server/services/auth/app-auth-service'

export default defineEventHandler(async (event) => {
  await logout(event)
  return {}
})
