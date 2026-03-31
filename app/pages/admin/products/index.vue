<script setup lang="ts">
definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const { products, search, page, pagination, loading, error, initialized, refresh } = useAdminProducts()

if (!initialized.value) {
  await refresh()
}

watch(search, () => {
  page.value = 1
})

watch([search, page], async () => {
  if (!initialized.value) {
    return
  }

  await refresh()
})

const totalPages = computed(() => Math.max(1, Math.ceil(pagination.value.total / pagination.value.pageSize)))
const rows = computed(() => products.value)

const columns = [
  { key: 'name', label: 'Product' },
  { key: 'sku', label: 'SKU' },
  { key: 'categoryName', label: 'Category' },
  { key: 'variantsCount', label: 'Variants' },
  { key: 'minPrice', label: 'From' },
  { key: 'isActive', label: 'Status' }
]
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Products"
      subtitle="Manage the products and sellable combinations visible in the ordering portal."
      :actions="[{ label: 'New product', to: '/admin/products/new' }]"
    />

    <div>
      <UInput
        v-model="search"
        class="touch-field w-full"
        icon="i-lucide-search"
        placeholder="Search product or SKU"
      />
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      title="Unable to load products"
      :description="error"
    />

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading products"
      description="Fetching the catalog from the database."
    />

    <AppEmptyState
      v-else-if="!loading && !error && rows.length === 0"
      title="No products found"
      description="Try widening the search or create a new product."
    />

    <template v-else>
      <div class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white md:hidden">
        <NuxtLink
          v-for="row in rows"
          :key="row.id"
          :to="`/admin/products/${row.id}`"
          class="touch-row block px-4 py-5 transition-colors hover:bg-neutral-50"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="font-semibold text-neutral-900">
                {{ row.name }}
              </p>
              <p class="truncate text-sm text-neutral-600">
                {{ row.sku }} · {{ row.categoryName }}
              </p>
            </div>

            <UBadge :color="row.isActive ? 'success' : 'neutral'" variant="soft">
              {{ row.isActive ? 'active' : 'inactive' }}
            </UBadge>
          </div>

          <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
            <span>{{ row.variantsCount }} variants</span>
            <span>MUR {{ Number(row.minPrice).toFixed(2) }}</span>
          </div>
        </NuxtLink>
      </div>

      <AppTable class="hidden md:block" :columns="columns" :rows="rows">
        <template #cell-name="{ row }">
          <NuxtLink class="font-medium text-primary-600" :to="`/admin/products/${row.id}`">
            {{ row.name }}
          </NuxtLink>
        </template>
        <template #cell-minPrice="{ row }">
          MUR {{ Number(row.minPrice).toFixed(2) }}
        </template>
        <template #cell-isActive="{ row }">
          <UBadge :color="row.isActive ? 'success' : 'neutral'" variant="soft">
            {{ row.isActive ? 'active' : 'inactive' }}
          </UBadge>
        </template>
      </AppTable>

      <div v-if="totalPages > 1" class="flex justify-center pt-4">
        <UPagination
          v-model:page="page"
          :items-per-page="pagination.pageSize"
          :total="pagination.total"
          size="xl"
          show-edges
        />
      </div>
    </template>
  </div>
</template>
