import type { AdminOverview } from '~~/shared/admin/types'

export function useAdminOverview() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const overview = useState<AdminOverview | null>('admin-overview', () => null)
  const loading = useState<boolean>('admin-overview-loading', () => false)
  const initialized = useState<boolean>('admin-overview-initialized', () => false)
  const error = useState<string | null>('admin-overview-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      if (demoMode) {
        overview.value = useDemoStore().getAdminOverview()
      }
      else {
        const response = await $fetch<{ overview: AdminOverview }>('/api/admin/overview', { headers })
        overview.value = response.overview
      }

      initialized.value = true
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'The admin overview could not be loaded.'
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  return {
    overview,
    loading,
    initialized,
    error,
    refresh
  }
}
