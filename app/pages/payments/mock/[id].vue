<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const orderId = computed(() => String(route.params.id))
const { currentOrder, fetchOrder } = useOrders()
const { resolveMockPayment: submitMockPayment } = usePaymentFlow()

const processing = ref<'paid' | 'failed' | null>(null)
const error = ref<string | null>(null)

await fetchOrder(orderId.value)

const order = computed(() => currentOrder.value)
const isPaid = computed(() => order.value?.paymentStatus === 'paid')

async function resolvePayment(outcome: 'paid' | 'failed') {
  processing.value = outcome
  error.value = null

  try {
    await submitMockPayment(orderId.value, outcome)

    await navigateTo({
      path: `/orders/${orderId.value}/payment-result`,
      query: { outcome }
    })
  }
  catch (caughtError) {
    error.value = caughtError instanceof Error ? caughtError.message : 'Unable to complete the payment step.'
  }
  finally {
    processing.value = null
  }
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <div v-if="order" class="space-y-4 sm:space-y-6">
      <AppPageHeader
        title="Complete payment"
        subtitle="Finish the payment step before the order is submitted."
        :breadcrumbs="[
          { label: 'Orders', to: '/orders' },
          { label: order.orderNumber, to: `/orders/${order.id}` },
          { label: 'Payment' }
        ]"
      />

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <UAlert
            :color="isPaid ? 'success' : 'info'"
            variant="soft"
            :title="isPaid ? 'Payment already accepted' : 'Prototype payment handoff'"
            :description="isPaid
              ? 'This order is already paid. You can review the final result or the order detail.'
              : 'This screen stands in for the external payment provider so the result flow can be reviewed before MIPS is wired in.'"
          />

          <div class="space-y-3">
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Order
              </p>
              <p class="font-semibold text-neutral-900">
                {{ order.orderNumber }}
              </p>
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

          <UAlert
            v-if="error"
            color="error"
            variant="soft"
            title="Payment step failed"
            :description="error"
          />

          <div v-if="!isPaid" class="grid gap-3 sm:grid-cols-2">
            <UButton
              block
              class="touch-button"
              :loading="processing === 'paid'"
              @click="resolvePayment('paid')"
            >
              Approve payment
            </UButton>
            <UButton
              block
              class="touch-button"
              color="error"
              variant="soft"
              :loading="processing === 'failed'"
              @click="resolvePayment('failed')"
            >
              Simulate payment failure
            </UButton>
          </div>

          <div v-else class="grid gap-3 sm:grid-cols-2">
            <UButton
              block
              class="touch-button"
              :to="`/orders/${order.id}/payment-result`"
            >
              View payment result
            </UButton>
            <UButton
              block
              class="touch-button"
              color="neutral"
              variant="soft"
              :to="`/orders/${order.id}`"
            >
              View order
            </UButton>
          </div>
        </section>

        <aside class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5 xl:sticky xl:top-24 xl:self-start">
          <div class="space-y-2">
            <h2 class="text-base font-semibold text-neutral-900">
              Payment summary
            </h2>
            <p class="text-sm text-neutral-500">
              The order is only submitted after payment is approved.
            </p>
          </div>

          <div class="flex items-center justify-between text-sm">
            <span class="text-neutral-500">Farm</span>
            <span class="font-medium text-neutral-900">{{ order.farmName }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-neutral-500">Current payment state</span>
            <span class="font-medium text-neutral-900 capitalize">{{ order.paymentStatus }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-neutral-500">Total</span>
            <span class="font-medium text-neutral-900">MUR {{ order.total.toFixed(2) }}</span>
          </div>
        </aside>
      </div>
    </div>

    <AppEmptyState
      v-else
      title="Payment unavailable"
      description="The payment handoff could not load the selected order."
    />
  </div>
</template>
