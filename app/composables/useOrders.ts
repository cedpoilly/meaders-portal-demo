import type { OrderDetail, OrderListItem } from '~~/shared/orders/types'

export function useOrders() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const customerOrders = useState<OrderListItem[]>('customer-orders', () => [])
  const currentOrder = useState<OrderDetail | null>('customer-order-detail', () => null)
  const loading = useState<boolean>('customer-orders-loading', () => false)
  const initialized = useState<boolean>('customer-orders-initialized', () => false)
  const detailLoading = useState<boolean>('customer-order-detail-loading', () => false)

  const refresh = async () => {
    loading.value = true

    try {
      customerOrders.value = demoMode
        ? useDemoStore().listCustomerOrders()
        : (await $fetch<{ items: OrderListItem[] }>('/api/orders', { headers })).items
      initialized.value = true
    }
    finally {
      loading.value = false
    }
  }

  const fetchOrder = async (id: string) => {
    detailLoading.value = true

    try {
      currentOrder.value = demoMode
        ? useDemoStore().getVisibleOrder(id)
        : await $fetch<OrderDetail | null>(`/api/orders/${id}`, { headers })
      return currentOrder.value
    }
    finally {
      detailLoading.value = false
    }
  }

  return {
    customerOrders,
    currentOrder,
    loading,
    initialized,
    detailLoading,
    refresh,
    fetchOrder
  }
}
