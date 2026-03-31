import type { AdminClientListItem, AdminClientUpsertInput } from '~~/shared/admin/types'

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function useAdminClients() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const clients = useState<AdminClientListItem[]>('admin-clients', () => [])
  const loading = useState<boolean>('admin-clients-loading', () => false)
  const initialized = useState<boolean>('admin-clients-initialized', () => false)
  const saving = useState<boolean>('admin-clients-saving', () => false)
  const error = useState<string | null>('admin-clients-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      clients.value = demoMode
        ? useDemoStore().listAdminClients()
        : (await $fetch<{ items: AdminClientListItem[] }>('/api/admin/clients', { headers })).items
      initialized.value = true
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to load clients.')
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const createClient = async (payload: AdminClientUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { client: useDemoStore().createClient(payload) }
        : await $fetch<{ client: { id: string } | null }>('/api/admin/clients', {
            method: 'POST',
            headers,
            body: payload
          })

      await refresh()
      return response.client
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to create the client.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const updateClient = async (id: string, payload: AdminClientUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { client: useDemoStore().updateClient(id, payload) }
        : await $fetch<{ client: { id: string } | null }>(`/api/admin/clients/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      await refresh()
      return response.client
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to update the client.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  return {
    clients,
    loading,
    initialized,
    saving,
    error,
    refresh,
    createClient,
    updateClient
  }
}
