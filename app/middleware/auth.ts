export default defineNuxtRouteMiddleware(async () => {
  const { user, initialized, refresh } = useAuth()

  if (!initialized.value) {
    await refresh()
  }

  if (!user.value) {
    return navigateTo('/login')
  }
})
