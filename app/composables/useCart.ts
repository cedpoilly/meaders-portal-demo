import type { CartSnapshot } from '~~/shared/cart/types'
import type { ProductCard, ProductVariant } from '~~/shared/catalog/types'

export function useCart() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const createEmptySnapshot = (): CartSnapshot => ({
    id: 'cart',
    items: [],
    totals: {
      subtotal: 0,
      total: 0
    }
  })
  const snapshot = useState<CartSnapshot>('cart-state', createEmptySnapshot)
  const loading = useState<boolean>('cart-loading', () => false)
  const initialized = useState<boolean>('cart-initialized', () => false)
  const mutating = useState<boolean>('cart-mutating', () => false)
  const error = useState<string | null>('cart-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      snapshot.value = demoMode
        ? useDemoStore().getCartSnapshotForCurrentUser()
        : await $fetch<CartSnapshot>('/api/cart', { headers })
      initialized.value = true
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load cart.'
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const addItem = async (_product: ProductCard, variant: ProductVariant, quantity = 1) => {
    mutating.value = true

    try {
      snapshot.value = demoMode
        ? useDemoStore().addCartItem(variant.id, quantity)
        : await $fetch<CartSnapshot>('/api/cart/items', {
            method: 'POST',
            headers,
            body: {
              productVariantId: variant.id,
              quantity
            }
          })
      initialized.value = true
    }
    finally {
      mutating.value = false
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    mutating.value = true

    try {
      snapshot.value = demoMode
        ? useDemoStore().updateCartItem(itemId, Math.max(1, quantity))
        : await $fetch<CartSnapshot>(`/api/cart/items/${itemId}`, {
            method: 'PATCH',
            headers,
            body: {
              quantity: Math.max(1, quantity)
            }
          })
    }
    finally {
      mutating.value = false
    }
  }

  const removeItem = async (itemId: string) => {
    mutating.value = true

    try {
      snapshot.value = demoMode
        ? useDemoStore().removeCartItem(itemId)
        : await $fetch<CartSnapshot>(`/api/cart/items/${itemId}`, {
            method: 'DELETE',
            headers
          })
    }
    finally {
      mutating.value = false
    }
  }

  const clear = async () => {
    mutating.value = true

    try {
      snapshot.value = demoMode
        ? useDemoStore().clearCart()
        : await $fetch<CartSnapshot>('/api/cart/clear', {
            method: 'DELETE',
            headers
          })
    }
    finally {
      mutating.value = false
    }
  }

  const items = computed(() => snapshot.value.items)
  const lineItemCount = computed(() => items.value.length)
  const subtotal = computed(() => snapshot.value.totals.subtotal)
  const total = computed(() => snapshot.value.totals.total)
  const reset = () => {
    snapshot.value = createEmptySnapshot()
    loading.value = false
    initialized.value = false
    mutating.value = false
    error.value = null
  }

  return {
    snapshot,
    items,
    lineItemCount,
    loading,
    initialized,
    mutating,
    error,
    refresh,
    subtotal,
    total,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    reset
  }
}
