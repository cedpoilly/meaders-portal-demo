import type { AdminCategoryListItem, AdminCategoryUpsertInput } from '~~/shared/admin/types'

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function useAdminCategories() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const categories = useState<AdminCategoryListItem[]>('admin-categories', () => [])
  const loading = useState<boolean>('admin-categories-loading', () => false)
  const initialized = useState<boolean>('admin-categories-initialized', () => false)
  const saving = useState<boolean>('admin-categories-saving', () => false)
  const deletingId = useState<string | null>('admin-categories-deleting-id', () => null)
  const error = useState<string | null>('admin-categories-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      categories.value = demoMode
        ? useDemoStore().listAdminCategories()
        : (await $fetch<{ items: AdminCategoryListItem[] }>('/api/admin/categories', { headers })).items
      initialized.value = true
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to load categories.')
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const createCategory = async (payload: AdminCategoryUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { category: useDemoStore().createCategory(payload) }
        : await $fetch<{ category: { id: string } | null }>('/api/admin/categories', {
            method: 'POST',
            headers,
            body: payload
          })

      await refresh()
      return response.category
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to create the category.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const updateCategory = async (id: string, payload: AdminCategoryUpsertInput) => {
    saving.value = true
    error.value = null

    try {
      const response = demoMode
        ? { category: useDemoStore().updateCategory(id, payload) }
        : await $fetch<{ category: { id: string } | null }>(`/api/admin/categories/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      await refresh()
      return response.category
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to update the category.')
      throw caughtError
    }
    finally {
      saving.value = false
    }
  }

  const deleteCategory = async (id: string) => {
    deletingId.value = id
    error.value = null

    try {
      const response = demoMode
        ? { category: useDemoStore().deleteCategory(id) }
        : await $fetch<{ category: { id: string } | null }>(`/api/admin/categories/${id}`, {
            method: 'DELETE',
            headers
          })

      await refresh()
      return response.category
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to deactivate the category.')
      throw caughtError
    }
    finally {
      deletingId.value = null
    }
  }

  return {
    categories,
    loading,
    initialized,
    saving,
    deletingId,
    error,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory
  }
}
