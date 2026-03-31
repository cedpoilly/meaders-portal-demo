import type { AdminUserListItem, AdminUserUpsertInput } from '~~/shared/admin/types'

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function useAdminUsers() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const users = useState<AdminUserListItem[]>('admin-users', () => [])
  const loading = useState<boolean>('admin-users-loading', () => false)
  const initialized = useState<boolean>('admin-users-initialized', () => false)
  const saving = useState<boolean>('admin-users-saving', () => false)
  const error = useState<string | null>('admin-users-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      users.value = demoMode
        ? useDemoStore().listAdminUsers()
        : (await $fetch<{ items: AdminUserListItem[] }>('/api/admin/users', { headers })).items
      initialized.value = true
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to load users.')
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const createUser = async (payload: AdminUserUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { user: useDemoStore().createUser(payload) }
        : await $fetch<{ user: { id: string } | null }>('/api/admin/users', {
            method: 'POST',
            headers,
            body: payload
          })

      await refresh()
      return response.user
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to create the user.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const updateUser = async (id: string, payload: AdminUserUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { user: useDemoStore().updateUser(id, payload) }
        : await $fetch<{ user: { id: string } | null }>(`/api/admin/users/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      await refresh()
      return response.user
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to update the user.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  return {
    users,
    loading,
    initialized,
    saving,
    error,
    refresh,
    createUser,
    updateUser
  }
}
