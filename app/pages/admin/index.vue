<script setup lang="ts">
definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const { overview, loading, error, refresh, initialized } = useAdminOverview()

if (!initialized.value) {
  try {
    await refresh()
  }
  catch {
    // The composable already stores the failure state for the template.
  }
}

const healthTone = computed(() => {
  if (!overview.value) {
    return 'border-neutral-300 bg-neutral-100 text-neutral-700'
  }

  if (overview.value.erpHealth === 'attention') {
    return 'border-rose-300 bg-rose-100 text-rose-900'
  }

  if (overview.value.erpHealth === 'busy') {
    return 'border-amber-300 bg-amber-100 text-amber-900'
  }

  return 'border-emerald-300 bg-emerald-100 text-emerald-900'
})

function formatDate(value: string | null) {
  if (!value) {
    return 'No submitted deliveries queued'
  }

  return new Intl.DateTimeFormat('en-MU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  }).format(new Date(`${value}T00:00:00`))
}

function formatDateTime(value: string | null) {
  if (!value) {
    return 'No ERP activity recorded yet'
  }

  return new Intl.DateTimeFormat('en-MU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value))
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Operations overview"
      subtitle="Start here to see what needs attention and jump into the right operational queue."
    />

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      title="Unable to load the overview"
      :description="error || 'The admin overview could not be loaded.'"
    >
      <template #actions>
        <UButton class="touch-button" color="neutral" variant="soft" @click="refresh()">
          Retry
        </UButton>
      </template>
    </UAlert>

    <AppEmptyState
      v-else-if="loading && !overview"
      title="Loading overview"
      description="Pulling the current operational signals."
    />

    <template v-else-if="overview">
      <section class="grid gap-px overflow-hidden border-y border-neutral-200 bg-neutral-200 sm:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          to="/admin/orders"
          class="bg-white px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
        >
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Orders today
          </p>
          <p class="mt-2 text-2xl font-semibold text-neutral-900">
            {{ overview.ordersTodayCount }}
          </p>
          <p class="mt-1 text-sm text-neutral-600">
            Submitted or updated in today's admin cycle.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/orders?erpStatus=failed"
          class="bg-white px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
        >
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Needs attention
          </p>
          <p class="mt-2 text-2xl font-semibold text-neutral-900">
            {{ overview.needsAttentionCount }}
          </p>
          <p class="mt-1 text-sm text-neutral-600">
            {{ overview.failedErpCount }} ERP failures and {{ overview.awaitingPaymentCount }} payment holds.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/orders?erpStatus=pending"
          class="bg-white px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
        >
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            ERP queue
          </p>
          <p class="mt-2 text-2xl font-semibold text-neutral-900">
            {{ overview.pendingErpCount }}
          </p>
          <p class="mt-1 text-sm text-neutral-600">
            Submitted orders still waiting to be exported.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/orders"
          class="bg-white px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
        >
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Next delivery
          </p>
          <p class="mt-2 text-lg font-semibold text-neutral-900">
            {{ formatDate(overview.nextDeliveryDate) }}
          </p>
          <p class="mt-1 text-sm text-neutral-600">
            {{ overview.nextDeliveryCount }} order<span v-if="overview.nextDeliveryCount !== 1">s</span> scheduled next.
          </p>
        </NuxtLink>
      </section>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div class="space-y-6">
          <section class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
            <div class="px-4 py-4 sm:px-5">
              <h2 class="text-base font-semibold text-neutral-900">
                Action queue
              </h2>
              <p class="mt-1 text-sm text-neutral-500">
                Prioritize the operational issues that block order delivery or ERP handoff.
              </p>
            </div>

            <NuxtLink
              to="/admin/orders?erpStatus=failed"
              class="touch-row block px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
            >
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="font-semibold text-neutral-900">
                    Failed ERP exports
                  </p>
                  <p class="mt-1 text-sm text-neutral-500">
                    Orders that were submitted but did not reach the ERP bridge successfully.
                  </p>
                </div>
                <p class="shrink-0 text-lg font-semibold text-neutral-900">
                  {{ overview.failedErpCount }}
                </p>
              </div>
            </NuxtLink>

            <NuxtLink
              to="/admin/orders?erpStatus=pending"
              class="touch-row block px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
            >
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="font-semibold text-neutral-900">
                    Pending ERP queue
                  </p>
                  <p class="mt-1 text-sm text-neutral-500">
                    Submitted orders waiting for the export worker to finish handoff.
                  </p>
                </div>
                <p class="shrink-0 text-lg font-semibold text-neutral-900">
                  {{ overview.pendingErpCount }}
                </p>
              </div>
            </NuxtLink>

            <NuxtLink
              to="/admin/orders?status=awaiting_payment"
              class="touch-row block px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
            >
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="font-semibold text-neutral-900">
                    Payment follow-up
                  </p>
                  <p class="mt-1 text-sm text-neutral-500">
                    Orders still waiting for payment confirmation or marked as payment failed.
                  </p>
                </div>
                <p class="shrink-0 text-lg font-semibold text-neutral-900">
                  {{ overview.awaitingPaymentCount }}
                </p>
              </div>
            </NuxtLink>
          </section>

          <section class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
            <div class="px-4 py-4 sm:px-5">
              <h2 class="text-base font-semibold text-neutral-900">
                Recent orders
              </h2>
              <p class="mt-1 text-sm text-neutral-500">
                Latest portal activity across customer accounts.
              </p>
            </div>

            <NuxtLink
              v-for="order in overview.recentOrders"
              :key="order.id"
              :to="`/admin/orders/${order.id}`"
              class="touch-row block px-4 py-4 transition-colors hover:bg-neutral-50 sm:px-5"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0">
                  <p class="font-semibold text-neutral-900">
                    {{ order.orderNumber }}
                  </p>
                  <p class="mt-1 text-sm text-neutral-500">
                    {{ order.clientName }} · {{ order.farmName }}
                  </p>
                </div>
                <p class="shrink-0 text-sm font-medium text-neutral-900">
                  MUR {{ order.total.toFixed(2) }}
                </p>
              </div>

              <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
                <span>Delivery {{ order.requestedDeliveryDate }}</span>
                <span>{{ order.requestedDeliveryTime }}</span>
              </div>

              <div class="mt-3 flex flex-wrap gap-2">
                <AppStatusBadge kind="order" :value="order.status" />
                <AppStatusBadge kind="payment" :value="order.paymentStatus" />
                <AppStatusBadge kind="erp" :value="order.erpStatus" />
              </div>
            </NuxtLink>
          </section>
        </div>

        <aside class="space-y-6">
          <section class="border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
            <div class="space-y-4">
              <div>
                <h2 class="text-base font-semibold text-neutral-900">
                  ERP status
                </h2>
                <p class="mt-1 text-sm text-neutral-500">
                  High-level signal for the current export bridge state.
                </p>
              </div>

              <span
                class="inline-flex items-center border px-2 py-1 text-xs font-medium capitalize"
                :class="healthTone"
              >
                {{ overview.erpHealth.replace('-', ' ') }}
              </span>

              <dl class="space-y-3 text-sm">
                <div class="flex items-center justify-between gap-4">
                  <dt class="text-neutral-500">Last ERP activity</dt>
                  <dd class="text-right font-medium text-neutral-900">
                    {{ formatDateTime(overview.lastErpActivityAt) }}
                  </dd>
                </div>
                <div class="flex items-center justify-between gap-4">
                  <dt class="text-neutral-500">Last result</dt>
                  <dd class="text-right font-medium text-neutral-900">
                    {{ overview.lastErpActivityStatus ? overview.lastErpActivityStatus.replaceAll('_', ' ') : 'No export yet' }}
                  </dd>
                </div>
                <div class="flex items-center justify-between gap-4">
                  <dt class="text-neutral-500">Pending exports</dt>
                  <dd class="text-right font-medium text-neutral-900">
                    {{ overview.pendingErpCount }}
                  </dd>
                </div>
                <div class="flex items-center justify-between gap-4">
                  <dt class="text-neutral-500">Failed exports</dt>
                  <dd class="text-right font-medium text-neutral-900">
                    {{ overview.failedErpCount }}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section class="border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
            <div class="space-y-4">
              <div>
                <h2 class="text-base font-semibold text-neutral-900">
                  Delivery outlook
                </h2>
                <p class="mt-1 text-sm text-neutral-500">
                  Earliest submitted delivery date currently queued in the portal.
                </p>
              </div>

              <div>
                <p class="text-lg font-semibold text-neutral-900">
                  {{ formatDate(overview.nextDeliveryDate) }}
                </p>
                <p class="mt-1 text-sm text-neutral-600">
                  {{ overview.nextDeliveryCount }} order<span v-if="overview.nextDeliveryCount !== 1">s</span> planned for the next submitted delivery slot.
                </p>
              </div>

              <UButton block class="touch-button" color="neutral" variant="soft" to="/admin/orders">
                Open order queue
              </UButton>
            </div>
          </section>
        </aside>
      </div>
    </template>

    <AppEmptyState
      v-else
      title="Loading overview"
      description="Pulling the latest order and ERP status from the server."
    />
  </div>
</template>
