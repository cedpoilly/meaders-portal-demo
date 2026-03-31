<script setup lang="ts">
import type { AdminProductUpsertInput } from '~~/shared/catalog/types'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const route = useRoute()
const {
  currentProduct,
  lookups,
  error,
  detailLoading,
  lookupsLoading,
  submitting,
  fetchProduct,
  fetchLookups,
  updateProduct
} = useAdminProducts()

const productId = computed(() => String(route.params.id))
const draft = ref<AdminProductUpsertInput | null>(null)
const saveNotice = ref<string | null>(null)

function createDraft() {
  if (!currentProduct.value) {
    draft.value = null
    return
  }

  draft.value = {
    categoryId: currentProduct.value.categoryId,
    sku: currentProduct.value.sku,
    name: currentProduct.value.name,
    description: currentProduct.value.description,
    baseUnit: currentProduct.value.baseUnit,
    erpCode: currentProduct.value.erpCode || '',
    isActive: currentProduct.value.isActive,
    variants: currentProduct.value.variants.map(variant => ({
      id: variant.id,
      formId: variant.formId,
      deliveryTypeId: variant.deliveryTypeId,
      erpCode: variant.erpCode || '',
      currency: variant.currency,
      price: variant.price,
      isActive: variant.isActive
    }))
  }
}

if (!lookups.value) {
  await fetchLookups()
}

await fetchProduct(productId.value)
createDraft()

async function handleSubmit() {
  if (!draft.value) {
    return
  }

  await updateProduct(productId.value, draft.value)
  createDraft()
  saveNotice.value = 'Product changes saved.'
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <div v-if="detailLoading && !currentProduct" class="space-y-4">
      <AppPageHeader
        title="Loading product"
        subtitle="Fetching the current catalog data."
        :breadcrumbs="[
          { label: 'Products', to: '/admin/products' },
          { label: 'Loading product' }
        ]"
      />
      <AppEmptyState
        title="Loading product"
        description="Please wait while the product details are loaded."
      />
    </div>

    <div v-else-if="!currentProduct || !draft" class="space-y-4">
      <AppPageHeader
        title="Product unavailable"
        subtitle="The requested product could not be loaded."
        :breadcrumbs="[
          { label: 'Products', to: '/admin/products' },
          { label: 'Product unavailable' }
        ]"
      />
      <UAlert
        color="error"
        variant="soft"
        title="Unable to load product"
        :description="error || 'The product may have been removed or is not available.'"
      />
    </div>

    <template v-else>
      <AppPageHeader
        :title="currentProduct.name"
        subtitle="Edit core product fields and sellable variants."
        :breadcrumbs="[
          { label: 'Products', to: '/admin/products' },
          { label: currentProduct.name }
        ]"
      />

      <UAlert
        v-if="saveNotice"
        color="success"
        variant="soft"
        title="Product updated"
        :description="saveNotice"
      />

      <AppEmptyState
        v-if="lookupsLoading && !lookups"
        title="Loading product form"
        description="Fetching categories, forms, and delivery types."
      />

      <UAlert
        v-else-if="!lookups"
        color="error"
        variant="soft"
        title="Unable to load product form"
        :description="error || 'The product lookups could not be loaded.'"
      />

      <ProductEditorForm
        v-else-if="lookups"
        v-model="draft"
        :lookups="lookups"
        :submitting="submitting"
        :error="error"
        submit-label="Save changes"
        @submit="handleSubmit"
      />
    </template>
  </div>
</template>
