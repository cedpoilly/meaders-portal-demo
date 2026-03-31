<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const {
  categories,
  search,
  categorySlug,
  page,
  pagination,
  filteredProducts,
  refresh,
  initialized
} = useCatalog()
const { addItem, mutating } = useCart()

const selectedVariant = reactive<Record<string, string>>({})
const addingProductId = ref<string | null>(null)
const addError = ref('')

if (!initialized.value) {
  await refresh()
}

watch([search, categorySlug], () => {
  page.value = 1
})

watch([search, categorySlug, page], async () => {
  if (!initialized.value) {
    return
  }

  await refresh()
})

const totalPages = computed(() => Math.max(1, Math.ceil(pagination.value.total / pagination.value.pageSize)))

const addToCart = async (productId: string) => {
  const product = filteredProducts.value.find((entry) => entry.id === productId)

  if (!product) {
    return
  }

  const variant = product.variants.find((entry) => entry.id === selectedVariant[productId]) || product.variants[0]

  if (!variant) {
    return
  }

  addingProductId.value = productId
  addError.value = ''

  try {
    await addItem(product, variant, 1)
  }
  catch {
    addError.value = 'Unable to add the selected item to the cart.'
  }
  finally {
    addingProductId.value = null
  }
}

function getSelectedVariant(productId: string) {
  const product = filteredProducts.value.find(entry => entry.id === productId)

  if (!product) {
    return null
  }

  return product.variants.find(entry => entry.id === selectedVariant[productId]) || product.variants[0] || null
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Catalog"
      subtitle="Browse categories, select the right format, and build the order quickly."
    />

    <div class="grid gap-3 md:grid-cols-[2fr_1fr]">
      <UInput v-model="search" class="touch-field w-full" icon="i-lucide-search" placeholder="Search product or SKU" />
      <USelect
        v-model="categorySlug"
        class="touch-select w-full"
        :items="[{ label: 'All categories', value: 'all-categories' }, ...categories.map((category) => ({ label: category.name, value: category.slug }))]"
        placeholder="Category"
      />
    </div>

    <p v-if="addError" class="text-sm text-error-600">
      {{ addError }}
    </p>

    <div v-if="filteredProducts.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <UCard v-for="product in filteredProducts" :key="product.id">
        <div class="space-y-4">
          <div class="space-y-1">
            <p class="text-xs uppercase tracking-wide text-neutral-400">
              {{ product.categoryName }}
            </p>
            <h2 class="text-lg font-semibold text-neutral-900">
              {{ product.name }}
            </h2>
            <p class="text-sm text-neutral-500">
              {{ product.description }}
            </p>
          </div>

          <USelect
            v-model="selectedVariant[product.id]"
            class="touch-select w-full"
            :items="product.variants.map((variant) => ({ label: `${variant.formName} / ${variant.deliveryTypeName}`, value: variant.id }))"
            placeholder="Choose a variant"
          />

          <p v-if="getSelectedVariant(product.id)" class="text-sm text-neutral-600">
            {{ getSelectedVariant(product.id)?.currency }} {{ getSelectedVariant(product.id)?.price.toFixed(2) }}
          </p>

          <UButton
            block
            class="touch-button"
            :loading="addingProductId === product.id"
            :disabled="mutating || addingProductId === product.id"
            @click="addToCart(product.id)"
          >
            Add to cart
          </UButton>
        </div>
      </UCard>
    </div>

    <AppEmptyState
      v-else
      title="No products match the current filter"
      description="Adjust the search or category and try again."
    />

    <div v-if="totalPages > 1" class="flex justify-center">
      <UPagination
        v-model:page="page"
        :items-per-page="pagination.pageSize"
        :total="pagination.total"
        size="xl"
        show-edges
      />
    </div>
  </div>
</template>
