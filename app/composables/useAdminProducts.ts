import type {
  AdminProductDetail,
  AdminProductListItem,
  AdminProductLookups,
  AdminProductUpsertInput
} from '~~/shared/catalog/types'
import type { PaginationMeta } from '~~/shared/admin/types'

export function useAdminProducts() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const products = useState<AdminProductListItem[]>('admin-products-list', () => [])
  const search = useState<string>('admin-products-search', () => '')
  const page = useState<number>('admin-products-page', () => 1)
  const pageSize = useState<number>('admin-products-page-size', () => 10)
  const pagination = useState<PaginationMeta>('admin-products-pagination', () => ({
    page: 1,
    pageSize: 10,
    total: 0
  }))
  const currentProduct = useState<AdminProductDetail | null>('admin-product-detail', () => null)
  const lookups = useState<AdminProductLookups | null>('admin-product-lookups', () => null)
  const loading = useState<boolean>('admin-products-loading', () => false)
  const initialized = useState<boolean>('admin-products-initialized', () => false)
  const detailLoading = useState<boolean>('admin-product-detail-loading', () => false)
  const lookupsLoading = useState<boolean>('admin-product-lookups-loading', () => false)
  const submitting = useState<boolean>('admin-product-submitting', () => false)
  const error = useState<string | null>('admin-products-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      const response = demoMode
        ? useDemoStore().listAdminProducts({
            search: search.value || undefined,
            page: page.value,
            pageSize: pageSize.value
          })
        : await $fetch<{ items: AdminProductListItem[]; pagination: PaginationMeta }>('/api/admin/products', {
            headers,
            query: {
              search: search.value || undefined,
              page: page.value,
              pageSize: pageSize.value
            }
          })
      products.value = response.items
      pagination.value = response.pagination
      initialized.value = true
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load products.'
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const fetchProduct = async (id: string) => {
    detailLoading.value = true
    error.value = null

    try {
      currentProduct.value = demoMode
        ? useDemoStore().getAdminProduct(id)
        : (await $fetch<{ product: AdminProductDetail | null }>(`/api/admin/products/${id}`, { headers })).product
      return currentProduct.value
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load the product.'
      throw caughtError
    }
    finally {
      detailLoading.value = false
    }
  }

  const fetchLookups = async () => {
    lookupsLoading.value = true
    error.value = null

    try {
      lookups.value = demoMode
        ? useDemoStore().getProductLookups()
        : await $fetch<AdminProductLookups>('/api/admin/products/meta', { headers })
      return lookups.value
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load product lookups.'
      throw caughtError
    }
    finally {
      lookupsLoading.value = false
    }
  }

  const createProduct = async (payload: AdminProductUpsertInput) => {
    submitting.value = true
    error.value = null

    try {
      const response = demoMode
        ? { product: useDemoStore().createProduct(payload) }
        : await $fetch<{ product: AdminProductDetail | null }>('/api/admin/products', {
            method: 'POST',
            headers,
            body: payload
          })

      if (response.product) {
        currentProduct.value = response.product
      }

      await refresh()
      return response.product
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to create the product.'
      throw caughtError
    }
    finally {
      submitting.value = false
    }
  }

  const updateProduct = async (id: string, payload: AdminProductUpsertInput) => {
    submitting.value = true
    error.value = null

    try {
      const response = demoMode
        ? { product: useDemoStore().updateProduct(id, payload) }
        : await $fetch<{ product: AdminProductDetail | null }>(`/api/admin/products/${id}`, {
            method: 'PATCH',
            headers,
            body: payload
          })

      currentProduct.value = response.product
      await refresh()
      return response.product
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to update the product.'
      throw caughtError
    }
    finally {
      submitting.value = false
    }
  }

  return {
    products,
    search,
    page,
    pageSize,
    pagination,
    currentProduct,
    lookups,
    loading,
    initialized,
    detailLoading,
    lookupsLoading,
    submitting,
    error,
    refresh,
    fetchProduct,
    fetchLookups,
    createProduct,
    updateProduct
  }
}
