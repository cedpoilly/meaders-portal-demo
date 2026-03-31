<script setup lang="ts">
import type { AdminProductUpsertInput } from '~~/shared/catalog/types'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const { lookups, error, lookupsLoading, submitting, fetchLookups, createProduct } = useAdminProducts()

if (!lookups.value) {
  await fetchLookups()
}

function createInitialState(): AdminProductUpsertInput {
  return {
    categoryId: lookups.value?.categories[0]?.id || '',
    sku: '',
    name: '',
    description: '',
    baseUnit: 'kg',
    erpCode: '',
    isActive: true,
    variants: [{
      formId: lookups.value?.productForms[0]?.id || '',
      deliveryTypeId: lookups.value?.deliveryTypes[0]?.id || '',
      erpCode: '',
      currency: 'MUR',
      price: 1,
      isActive: true
    }]
  }
}

const draft = ref<AdminProductUpsertInput>(createInitialState())

async function handleSubmit() {
  const product = await createProduct(draft.value)

  if (product) {
    await navigateTo(`/admin/products/${product.id}`)
  }
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="New product"
      subtitle="Create a sellable product and its portal variants."
      :breadcrumbs="[
        { label: 'Products', to: '/admin/products' },
        { label: 'New product' }
      ]"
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
      submit-label="Create product"
      @submit="handleSubmit"
    />
  </div>
</template>
