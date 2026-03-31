export function usePaymentFlow() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

  const resolveMockPayment = async (orderId: string, outcome: 'paid' | 'failed') => {
    if (demoMode) {
      return useDemoStore().resolveMockPayment(orderId, outcome)
    }

    return $fetch<{ nextUrl: string }>(`/api/payments/mock/${orderId}`, {
      method: 'POST',
      headers,
      body: { outcome }
    })
  }

  return {
    resolveMockPayment
  }
}
