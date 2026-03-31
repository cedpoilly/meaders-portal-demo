import type { Category, ProductCard } from '~~/shared/catalog/types'
import type { PaginationMeta } from '~~/shared/admin/types'

const ALL_CATEGORIES = 'all-categories'

export function useCatalog() {
  const { demoMode } = useAppMode()
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const search = useState('catalog-search', () => '')
  const categorySlug = useState<string>('catalog-category', () => ALL_CATEGORIES)
  const page = useState<number>('catalog-page', () => 1)
  const pageSize = useState<number>('catalog-page-size', () => 12)
  const pagination = useState<PaginationMeta>('catalog-pagination', () => ({
    page: 1,
    pageSize: 12,
    total: 0
  }))
  const categories = useState<Category[]>('catalog-categories', () => [])
  const products = useState<ProductCard[]>('catalog-products', () => [])
  const loading = useState<boolean>('catalog-loading', () => false)
  const initialized = useState<boolean>('catalog-initialized', () => false)
  const error = useState<string | null>('catalog-error', () => null)

  const refresh = async () => {
    loading.value = true
    error.value = null

    try {
      if (demoMode) {
        const demoStore = useDemoStore()
        categories.value = demoStore.listCategories()
        const response = demoStore.listCatalogProducts({
          search: search.value || undefined,
          categorySlug: categorySlug.value === ALL_CATEGORIES ? undefined : categorySlug.value,
          page: page.value,
          pageSize: pageSize.value
        })
        products.value = response.items
        pagination.value = response.pagination
      }
      else {
        const [categoriesResponse, productsResponse] = await Promise.all([
          $fetch<{ items: Category[] }>('/api/categories', { headers }),
          $fetch<{ items: ProductCard[]; pagination: PaginationMeta }>('/api/products', {
            headers,
            query: {
              search: search.value || undefined,
              categorySlug: categorySlug.value === ALL_CATEGORIES ? undefined : categorySlug.value,
              page: page.value,
              pageSize: pageSize.value
            }
          })
        ])

        categories.value = categoriesResponse.items
        products.value = productsResponse.items
        pagination.value = productsResponse.pagination
      }

      initialized.value = true
    }
    catch (caughtError) {
      error.value = caughtError instanceof Error ? caughtError.message : 'Unable to load catalog.'
      throw caughtError
    }
    finally {
      loading.value = false
    }
  }

  const filteredProducts = computed(() => products.value)

  return {
    categories,
    search,
    categorySlug,
    page,
    pageSize,
    pagination,
    products,
    loading,
    initialized,
    error,
    refresh,
    filteredProducts
  }
}
