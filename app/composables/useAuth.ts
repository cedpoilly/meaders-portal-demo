import type { SafeUser } from '~~/shared/auth/types'

export function useAuth() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const user = useState<SafeUser | null>('auth-user', () => null)
  const initialized = useState<boolean>('auth-initialized', () => false)
  const { reset: resetCart } = useCart()

  const refresh = async () => {
    try {
      if (demoMode) {
        user.value = useDemoStore().getCurrentUser()
      }
      else {
        const response = await $fetch<{ user: SafeUser; expiresAt: string }>('/api/auth/me', { headers })
        user.value = response.user
      }
    }
    catch {
      user.value = null
    }
    finally {
      initialized.value = true
    }
  }

  const login = async (email: string, password: string) => {
    if (demoMode) {
      user.value = useDemoStore().login(email, password)
    }
    else {
      const response = await $fetch<{ user: SafeUser; expiresAt: string }>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      user.value = response.user
    }

    initialized.value = true
    return user.value as SafeUser
  }

  const loginAs = async (email: string) => {
    if (demoMode) {
      user.value = useDemoStore().loginAs(email)
    }
    else {
      const response = await $fetch<{ user: SafeUser; expiresAt: string }>('/api/dev/auth/mock-login', {
        method: 'POST',
        body: { email }
      })
      user.value = response.user
    }

    initialized.value = true
    return user.value as SafeUser
  }

  const logout = async () => {
    if (demoMode) {
      useDemoStore().logout()
    }
    else {
      await $fetch('/api/auth/logout', { method: 'POST', headers })
    }
    user.value = null
    resetCart()
    await navigateTo('/login')
  }

  return {
    user,
    initialized,
    refresh,
    login,
    loginAs,
    logout
  }
}
