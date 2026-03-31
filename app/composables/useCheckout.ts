export function useCheckout() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const farms = useState<{ id: string; name: string; addressText: string }[]>('checkout-farms', () => [])
  const initialized = useState<boolean>('checkout-farms-initialized', () => false)
  const submitting = ref(false)
  const error = useState<string | null>('checkout-error', () => null)
  const { refresh: refreshCart } = useCart()

  const refresh = async () => {
    error.value = null

    try {
      farms.value = demoMode
        ? useDemoStore().listCustomerFarms()
        : (await $fetch<{ items: { id: string; name: string; addressText: string }[] }>('/api/farms', { headers })).items
      initialized.value = true
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load delivery farms.'
      throw caughtError
    }
  }

  const submit = async (payload: {
    farmId: string
    requestedDeliveryDate: string
    requestedDeliveryTime: string
    deliveryNote?: string
  }) => {
    submitting.value = true
    error.value = null

    try {
      const response = demoMode
        ? useDemoStore().createOrderFromCart(payload)
        : await $fetch<{
            orderId: string
            orderNumber: string
            status: string
            payment: {
              provider: string
              status: string
              redirectUrl: string
            }
          }>('/api/checkout', {
            method: 'POST',
            headers,
            body: payload
          })

      await refreshCart()
      return response
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to continue to payment.'
      throw caughtError
    }
    finally {
      submitting.value = false
    }
  }

  return {
    farms,
    initialized,
    refresh,
    submitting,
    error,
    submit
  }
}
