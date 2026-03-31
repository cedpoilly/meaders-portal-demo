import type { OrderDetail, OrderListItem } from '~~/shared/orders/types'
import type { PaginationMeta } from '~~/shared/admin/types'

const ALL_ORDER_STATES = 'all-order-states'
const ALL_ERP_STATES = 'all-erp-states'

type UpdateOrderPayload = {
  requestedDeliveryDate?: string
  requestedDeliveryTime?: string
  deliveryNote?: string | null
}

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function updateOrderInList(orders: OrderListItem[], order: OrderDetail) {
  const nextOrder = { ...order }
  const index = orders.findIndex(item => item.id === nextOrder.id)

  if (index === -1) {
    return [nextOrder, ...orders]
  }

  const nextOrders = [...orders]
  nextOrders[index] = nextOrder
  return nextOrders
}

export function useAdminOrders() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const orders = useState<OrderListItem[]>('admin-orders', () => [])
  const currentOrder = useState<OrderDetail | null>('admin-order-detail', () => null)
  const loading = useState<boolean>('admin-orders-loading', () => false)
  const error = useState<string | null>('admin-orders-error', () => null)
  const detailLoading = useState<boolean>('admin-order-detail-loading', () => false)
  const detailError = useState<string | null>('admin-order-detail-error', () => null)
  const updatingOrderId = useState<string | null>('admin-order-updating-id', () => null)
  const cancellingOrderId = useState<string | null>('admin-order-cancelling-id', () => null)
  const retryingOrderId = useState<string | null>('admin-order-retrying-id', () => null)
  const initialized = useState<boolean>('admin-orders-initialized', () => false)
  const search = useState('admin-orders-search', () => '')
  const status = useState<string>('admin-orders-status', () => ALL_ORDER_STATES)
  const erpStatus = useState<string>('admin-orders-erp-status', () => ALL_ERP_STATES)
  const page = useState<number>('admin-orders-page', () => 1)
  const pageSize = useState<number>('admin-orders-page-size', () => 10)
  const pagination = useState<PaginationMeta>('admin-orders-pagination', () => ({
    page: 1,
    pageSize: 10,
    total: 0
  }))

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      const response = demoMode
        ? useDemoStore().listAdminOrders({
            search: search.value || undefined,
            status: status.value === ALL_ORDER_STATES ? undefined : status.value,
            erpStatus: erpStatus.value === ALL_ERP_STATES ? undefined : erpStatus.value,
            page: page.value,
            pageSize: pageSize.value
          })
        : await $fetch<{ items: OrderListItem[]; pagination: PaginationMeta }>('/api/admin/orders', {
            headers,
            query: {
              search: search.value || undefined,
              status: status.value === ALL_ORDER_STATES ? undefined : status.value,
              erpStatus: erpStatus.value === ALL_ERP_STATES ? undefined : erpStatus.value,
              page: page.value,
              pageSize: pageSize.value
            }
          })
      orders.value = response.items
      pagination.value = response.pagination
      initialized.value = true
    }
    catch (caughtError) {
      error.value = toErrorMessage(caughtError, 'Unable to load admin orders.')
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const fetchOrder = async (id: string) => {
    detailLoading.value = true
    detailError.value = null

    try {
      currentOrder.value = demoMode
        ? useDemoStore().getVisibleOrder(id)
        : (await $fetch<{ order: OrderDetail | null }>(`/api/admin/orders/${id}`, { headers })).order
      return currentOrder.value
    }
    catch (caughtError) {
      detailError.value = toErrorMessage(caughtError, 'Unable to load the selected order.')
      currentOrder.value = null
      throw caughtError
    }
    finally {
      detailLoading.value = false
    }
  }

  const updateOrder = async (id: string, payload: UpdateOrderPayload) => {
    updatingOrderId.value = id
    detailError.value = null

    try {
      const response = demoMode
        ? { order: useDemoStore().updateOrder(id, payload) }
        : await $fetch<{ order: OrderDetail | null }>(`/api/admin/orders/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      if (!response.order) {
        throw new Error('The order could not be updated.')
      }

      currentOrder.value = response.order
      orders.value = updateOrderInList(orders.value, response.order)
      return response.order
    }
    catch (caughtError) {
      detailError.value = toErrorMessage(caughtError, 'Unable to update the order.')
      throw caughtError
    }
    finally {
      updatingOrderId.value = null
    }
  }

  const cancelOrder = async (id: string) => {
    cancellingOrderId.value = id
    detailError.value = null

    try {
      const response = demoMode
        ? { order: useDemoStore().cancelOrder(id) }
        : await $fetch<{ order: OrderDetail | null }>(`/api/admin/orders/${id}`, {
            method: 'DELETE',
            headers
          })

      if (!response.order) {
        throw new Error('The order could not be cancelled.')
      }

      currentOrder.value = response.order
      orders.value = updateOrderInList(orders.value, response.order)
      return response.order
    }
    catch (caughtError) {
      detailError.value = toErrorMessage(caughtError, 'Unable to cancel the order.')
      throw caughtError
    }
    finally {
      cancellingOrderId.value = null
    }
  }

  const retryErpExport = async (id: string) => {
    retryingOrderId.value = id
    detailError.value = null

    try {
      if (demoMode) {
        useDemoStore().retryErpExport(id)
      }
      else {
        await $fetch<{ exportJob: { id: string; orderId: string; status: string } }>(`/api/admin/orders/${id}/retry-erp-export`, {
          method: 'POST',
          headers
        })
      }

      const order = await fetchOrder(id)

      if (order) {
        orders.value = updateOrderInList(orders.value, order)
      }

      return order
    }
    catch (caughtError) {
      detailError.value = toErrorMessage(caughtError, 'Unable to queue the ERP export retry.')
      throw caughtError
    }
    finally {
      retryingOrderId.value = null
    }
  }

  const rows = computed(() => orders.value)

  return {
    orders,
    currentOrder,
    loading,
    error,
    detailLoading,
    detailError,
    updatingOrderId,
    cancellingOrderId,
    retryingOrderId,
    initialized,
    search,
    status,
    erpStatus,
    page,
    pageSize,
    pagination,
    refresh,
    fetchOrder,
    updateOrder,
    cancelOrder,
    retryErpExport,
    rows
  }
}
