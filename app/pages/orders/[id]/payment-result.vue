<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const orderId = computed(() => String(route.params.id))
const { currentOrder, fetchOrder } = useOrders()

await fetchOrder(orderId.value)

const order = computed(() => currentOrder.value)
const isPaid = computed(() => order.value?.paymentStatus === 'paid')
const isFailed = computed(() => order.value?.paymentStatus === 'failed')
const paymentBadgeValue = computed(() => order.value?.paymentStatus || 'pending')
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Payment result"
      subtitle="Review the payment outcome before continuing."
      :breadcrumbs="order
        ? [
            { label: 'Orders', to: '/orders' },
            { label: order.orderNumber, to: `/orders/${orderId}` },
            { label: 'Payment result' }
          ]
        : [{ label: 'Orders', to: '/orders' }, { label: 'Payment result' }]"
    />

    <section class="space-y-5 border-y border-neutral-200 bg-white px-4 py-6 sm:px-5">
      <div v-if="order" class="space-y-1">
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Order
        </p>
        <p class="text-base font-semibold text-neutral-900">
          {{ order.orderNumber }}
        </p>
      </div>

      <UAlert
        v-if="isPaid"
        color="success"
        variant="soft"
        title="Payment accepted"
        description="The order was accepted and is now queued for ERP export."
      />
      <UAlert
        v-else-if="isFailed"
        color="error"
        variant="soft"
        title="Payment failed"
        description="The order was saved, but payment did not complete. You can retry payment now."
      />
      <UAlert
        v-else
        color="warning"
        variant="soft"
        title="Payment still pending"
        description="The payment status has not resolved yet. Refresh or return to the order later."
      />

      <div v-if="order" class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Delivery date
              </p>
              <p class="text-sm font-medium text-neutral-900">
                {{ order.requestedDeliveryDate }}
              </p>
            </div>
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Delivery time
              </p>
              <p class="text-sm font-medium text-neutral-900">
                {{ order.requestedDeliveryTime }}
              </p>
            </div>
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Farm
              </p>
              <p class="text-sm font-medium text-neutral-900">
                {{ order.farmName }}
              </p>
            </div>
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Total
              </p>
              <p class="text-sm font-medium text-neutral-900">
                MUR {{ order.total.toFixed(2) }}
              </p>
            </div>
          </div>

          <div class="space-y-3 border-t border-neutral-200 pt-4">
            <div>
              <h2 class="text-base font-semibold text-neutral-900">
                Ordered items
              </h2>
              <p class="text-sm text-neutral-500">
                This order exists even if payment still needs attention.
              </p>
            </div>

            <div class="divide-y divide-neutral-200 border-t border-neutral-200">
              <div
                v-for="item in order.items"
                :key="item.id"
                class="flex items-start justify-between gap-4 py-4"
              >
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

        <aside class="space-y-3 border-y border-neutral-200 bg-neutral-50 px-4 py-5 sm:px-5 xl:self-start">
          <div class="space-y-2">
            <h2 class="text-base font-semibold text-neutral-900">
              Status summary
            </h2>
            <p class="text-sm text-neutral-500">
              Check the payment outcome and whether ERP export is still pending.
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <AppStatusBadge kind="payment" :value="paymentBadgeValue" />
            <AppStatusBadge kind="erp" :value="order.erpStatus" />
          </div>
        </aside>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <UButton
          block
          class="touch-button"
          :to="`/orders/${orderId}`"
        >
          View order
        </UButton>
        <UButton
          v-if="isFailed || !isPaid"
          block
          class="touch-button"
          color="neutral"
          variant="soft"
          :to="`/payments/mock/${orderId}`"
        >
          Retry payment
        </UButton>
        <UButton
          v-else
          block
          class="touch-button"
          color="neutral"
          variant="soft"
          to="/orders"
        >
          Go to order history
        </UButton>
      </div>
    </section>
  </div>
</template>
