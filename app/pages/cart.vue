<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const { items, subtotal, refresh, initialized, mutating, updateQuantity, removeItem } = useCart()
const activeItemId = ref<string | null>(null)

if (!initialized.value) {
  await refresh()
}

const changeQuantity = async (itemId: string, value: number) => {
  if (!Number.isFinite(value) || value <= 0) {
    return
  }

  activeItemId.value = itemId

  try {
    await updateQuantity(itemId, value)
  }
  finally {
    activeItemId.value = null
  }
}

const deleteItem = async (itemId: string) => {
  activeItemId.value = itemId

  try {
    await removeItem(itemId)
  }
  finally {
    activeItemId.value = null
  }
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Cart"
      subtitle="Review the selected variants and adjust quantities before checkout."
    />

    <div v-if="items.length" class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <UCard>
        <div class="space-y-4">
          <div
            v-for="item in items"
            :key="item.id"
            class="grid gap-4 border-b border-neutral-200 pb-4 last:border-b-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_140px_120px]"
          >
            <div>
              <p class="font-medium text-neutral-900">
                {{ item.productName }}
              </p>
              <p class="text-sm text-neutral-500">
                {{ item.variant.formName }} / {{ item.variant.deliveryTypeName }}
              </p>
            </div>
            <UInput
              class="touch-field w-full"
              type="number"
              :model-value="item.quantity"
              min="1"
              :disabled="mutating && activeItemId === item.id"
              @update:model-value="value => changeQuantity(item.id, Number(value))"
            />
            <div class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p class="font-medium text-neutral-900">
                MUR {{ (item.quantity * item.variant.price).toFixed(2) }}
              </p>
              <UButton
                class="touch-button"
                color="error"
                variant="ghost"
                :loading="mutating && activeItemId === item.id"
                @click="deleteItem(item.id)"
              >
                Remove
              </UButton>
            </div>
          </div>
        </div>
      </UCard>

      <UCard>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-neutral-500">Subtotal</span>
            <span class="font-semibold text-neutral-900">MUR {{ subtotal.toFixed(2) }}</span>
          </div>
          <UButton block class="touch-button" to="/checkout">
            Continue to checkout
          </UButton>
        </div>
      </UCard>
    </div>

    <AppEmptyState
      v-else
      title="Your cart is empty"
      description="Add products from the catalog to start the order."
    >
      <template #default>
        <UButton class="touch-button" to="/catalog">
          Go to catalog
        </UButton>
      </template>
    </AppEmptyState>
  </div>
</template>
