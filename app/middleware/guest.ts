export default defineNuxtRouteMiddleware(async () => {
  const { user, initialized, refresh } = useAuth()

  if (!initialized.value) {
    await refresh()
  }

  if (!user.value) {
    return
  }

  if (user.value.role === 'internal_admin') {
    return navigateTo('/admin')
  }

  return navigateTo('/catalog')
})
