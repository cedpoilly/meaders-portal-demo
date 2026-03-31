<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const { currentOrder, fetchOrder } = useOrders()

await fetchOrder(String(route.params.id))

const order = computed(() => currentOrder.value)
const paymentAlert = computed(() => {
  if (!order.value) {
    return null
  }

  if (order.value.paymentStatus === 'paid') {
    return {
      color: 'success' as const,
      title: 'Order submitted',
      description: 'Payment is complete and the order is now queued for operations and ERP export.'
    }
  }

  if (order.value.paymentStatus === 'failed') {
    return {
      color: 'error' as const,
      title: 'Payment failed',
      description: 'The order is saved, but payment did not complete. Retry payment to submit it fully.'
    }
  }

  return {
    color: 'warning' as const,
    title: 'Payment incomplete',
    description: 'This order is waiting for the payment step before it can be treated as fully accepted.'
  }
})
const paymentAction = computed(() => {
  if (!order.value || order.value.paymentStatus === 'paid') {
    return []
  }

  return [{
    label: order.value.paymentStatus === 'failed' ? 'Retry payment' : 'Complete payment',
    to: `/payments/mock/${order.value.id}`
  }]
})
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <div v-if="order" class="space-y-4 sm:space-y-6">
      <AppPageHeader
        :title="order.orderNumber"
        subtitle="Review delivery timing, order items, and order status."
        :actions="paymentAction"
      />

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-4">
            <div class="flex flex-wrap gap-2">
              <AppStatusBadge kind="order" :value="order.status" />
              <AppStatusBadge kind="payment" :value="order.paymentStatus" />
              <AppStatusBadge kind="erp" :value="order.erpStatus" />
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">
                  Delivery date
                </p>
                <p class="text-sm text-neutral-900">
                  {{ order.requestedDeliveryDate }}
                </p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">
                  Delivery time
                </p>
                <p class="text-sm text-neutral-900">
                  {{ order.requestedDeliveryTime }}
                </p>
              </div>
            </div>

            <div class="divide-y divide-neutral-200 border-t border-neutral-200">
              <div v-for="item in order.items" :key="item.id" class="flex items-start justify-between gap-4 py-4">
                <div>
                  <p class="font-medium text-neutral-900">
                    {{ item.productName }}
                  </p>
                  <p class="text-sm text-neutral-500">
                    {{ item.formName }} / {{ item.deliveryTypeName }}
                  </p>
                </div>
                <p class="text-sm font-medium text-neutral-900">
                  MUR {{ item.lineTotal.toFixed(2) }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <aside class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5 xl:sticky xl:top-24 xl:self-start">
          <div class="space-y-3">
            <div class="flex items-center justify-between text-sm">
              <span class="text-neutral-500">Farm</span>
              <span class="font-medium text-neutral-900">{{ order.farmName }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-neutral-500">Total</span>
              <span class="font-medium text-neutral-900">MUR {{ order.total.toFixed(2) }}</span>
            </div>
          </div>

          <UAlert
            v-if="paymentAlert"
            :color="paymentAlert.color"
            variant="soft"
            :title="paymentAlert.title"
            :description="paymentAlert.description"
          />

          <UButton
            v-if="order.paymentStatus !== 'paid'"
            block
            class="touch-button"
            color="neutral"
            variant="soft"
            :to="`/payments/mock/${order.id}`"
          >
            {{ order.paymentStatus === 'failed' ? 'Retry payment' : 'Complete payment' }}
          </UButton>
        </aside>
      </div>
    </div>

    <AppEmptyState
      v-else
      title="Order not found"
      description="The requested order is not available in the prototype state."
    />
  </div>
</template>
