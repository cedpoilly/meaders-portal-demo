export default defineNuxtRouteMiddleware(async () => {
  const { user, initialized, refresh } = useAuth()

  if (!initialized.value) {
    await refresh()
  }

  if (!user.value) {
    return navigateTo('/login')
  }

  if (user.value.role !== 'internal_admin') {
    return navigateTo('/catalog')
  }
})
