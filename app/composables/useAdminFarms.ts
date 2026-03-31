import type { AdminFarmListItem, AdminFarmUpsertInput } from '~~/shared/admin/types'

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function useAdminFarms() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const farms = useState<AdminFarmListItem[]>('admin-farms', () => [])
  const loading = useState<boolean>('admin-farms-loading', () => false)
  const initialized = useState<boolean>('admin-farms-initialized', () => false)
  const saving = useState<boolean>('admin-farms-saving', () => false)
  const deletingId = useState<string | null>('admin-farms-deleting-id', () => null)
  const error = useState<string | null>('admin-farms-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      farms.value = demoMode
        ? useDemoStore().listAdminFarms()
        : (await $fetch<{ items: AdminFarmListItem[] }>('/api/admin/farms', { headers })).items
      initialized.value = true
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to load farms.')
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const createFarm = async (payload: AdminFarmUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { farm: useDemoStore().createFarm(payload) }
        : await $fetch<{ farm: { id: string } | null }>('/api/admin/farms', {
            method: 'POST',
            headers,
            body: payload
          })

      await refresh()
      return response.farm
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to create the farm.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const updateFarm = async (id: string, payload: AdminFarmUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { farm: useDemoStore().updateFarm(id, payload) }
        : await $fetch<{ farm: { id: string } | null }>(`/api/admin/farms/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      await refresh()
      return response.farm
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to update the farm.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const deleteFarm = async (id: string) => {
    deletingId.value = id
    error.value = null

    try {
      const response = demoMode
        ? { farm: useDemoStore().deleteFarm(id) }
        : await $fetch<{ farm: { id: string } | null }>(`/api/admin/farms/${id}`, {
            method: 'DELETE',
            headers
          })

      await refresh()
      return response.farm
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to deactivate the farm.')
      throw caughtError
    }
    finally {
      deletingId.value = null
    }
  }

  return {
    farms,
    loading,
    initialized,
    saving,
    deletingId,
    error,
    refresh,
    createFarm,
    updateFarm,
    deleteFarm
  }
}
