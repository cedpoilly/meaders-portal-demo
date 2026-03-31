<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const { customerOrders, initialized, refresh } = useOrders()

if (!initialized.value) {
  await refresh()
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Orders"
      subtitle="Track submitted orders and review delivery details."
    />

    <div v-if="customerOrders.length" class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
      <NuxtLink
        v-for="order in customerOrders"
        :key="order.id"
        :to="`/orders/${order.id}`"
        class="touch-row block px-4 py-5 transition-colors hover:bg-neutral-50 sm:px-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <p class="font-semibold text-neutral-900">
              {{ order.orderNumber }}
            </p>
            <p class="text-sm text-neutral-600">
              Delivery {{ order.requestedDeliveryDate }} at {{ order.requestedDeliveryTime }}
            </p>
          </div>

          <div class="text-right">
            <p class="text-sm text-neutral-500">
              Total
            </p>
            <p class="font-semibold text-neutral-900">
              MUR {{ order.total.toFixed(2) }}
            </p>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2">
          <AppStatusBadge kind="order" :value="order.status" />
          <AppStatusBadge kind="payment" :value="order.paymentStatus" />
          <AppStatusBadge kind="erp" :value="order.erpStatus" />
        </div>
      </NuxtLink>
    </div>

    <AppEmptyState
      v-else
      title="No orders yet"
      description="Your submitted orders will appear here after checkout."
      action-label="Browse catalog"
      action-to="/catalog"
    />
  </div>
</template>
