<script setup lang="ts">
definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const route = useRoute()
const router = useRouter()
const { search, status, erpStatus, page, pagination, rows, initialized, loading, error, refresh } = useAdminOrders()

const ALL_ORDER_STATES = 'all-order-states'
const ALL_ERP_STATES = 'all-erp-states'

function getSingleQueryValue(value: string | string[] | undefined, fallback: string) {
  return typeof value === 'string' && value.length ? value : fallback
}

search.value = getSingleQueryValue(route.query.search as string | string[] | undefined, '')
status.value = getSingleQueryValue(route.query.status as string | string[] | undefined, ALL_ORDER_STATES)
erpStatus.value = getSingleQueryValue(route.query.erpStatus as string | string[] | undefined, ALL_ERP_STATES)
page.value = Number.parseInt(getSingleQueryValue(route.query.page as string | string[] | undefined, '1'), 10) || 1

if (!initialized.value) {
  try {
    await refresh()
  }
  catch {
    // The composable already stores the failure state for the template.
  }
}

const columns = [
  { key: 'orderNumber', label: 'Order' },
  { key: 'clientName', label: 'Client' },
  { key: 'requestedDeliveryDate', label: 'Delivery' },
  { key: 'total', label: 'Total' },
  { key: 'status', label: 'Order status' },
  { key: 'paymentStatus', label: 'Payment' },
  { key: 'erpStatus', label: 'ERP' }
]

const orderStatusOptions = [
  { label: 'All order states', value: ALL_ORDER_STATES },
  { label: 'Awaiting payment', value: 'awaiting_payment' },
  { label: 'Submitted', value: 'submitted' },
  { label: 'Cancelled', value: 'cancelled' }
]

const erpStatusOptions = [
  { label: 'All ERP states', value: ALL_ERP_STATES },
  { label: 'Pending', value: 'pending' },
  { label: 'Exported', value: 'exported' },
  { label: 'Failed', value: 'failed' }
]

watch([search, status, erpStatus], () => {
  page.value = 1
})

watch([search, status, erpStatus, page], async () => {
  const nextQuery: Record<string, string> = {}

  if (search.value) {
    nextQuery.search = search.value
  }

  if (status.value !== ALL_ORDER_STATES) {
    nextQuery.status = status.value
  }

  if (erpStatus.value !== ALL_ERP_STATES) {
    nextQuery.erpStatus = erpStatus.value
  }

  if (page.value > 1) {
    nextQuery.page = String(page.value)
  }

  const currentSearch = getSingleQueryValue(route.query.search as string | string[] | undefined, '')
  const currentStatus = getSingleQueryValue(route.query.status as string | string[] | undefined, ALL_ORDER_STATES)
  const currentErpStatus = getSingleQueryValue(route.query.erpStatus as string | string[] | undefined, ALL_ERP_STATES)
  const currentPage = Number.parseInt(getSingleQueryValue(route.query.page as string | string[] | undefined, '1'), 10) || 1

  if (
    currentSearch === search.value
    && currentStatus === status.value
    && currentErpStatus === erpStatus.value
    && currentPage === page.value
  ) {
    await refresh()
    return
  }

  await router.replace({ query: nextQuery })
  await refresh()
})

const totalPages = computed(() => Math.max(1, Math.ceil(pagination.value.total / pagination.value.pageSize)))
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Orders"
      subtitle="Filter and review operational order states."
    />

    <div class="grid gap-3 md:grid-cols-[minmax(0,1.6fr)_1fr_1fr]">
      <UInput
        v-model="search"
        class="touch-field w-full"
        icon="i-lucide-search"
        placeholder="Search order or client"
        aria-label="Search order or client"
        type="search"
      />

      <USelect
        v-model="status"
        class="touch-select w-full"
        :items="orderStatusOptions"
        aria-label="Order state"
      />

      <USelect
        v-model="erpStatus"
        class="touch-select w-full"
        :items="erpStatusOptions"
        aria-label="ERP state"
      />
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      title="Unable to load orders"
      :description="error"
    >
      <template #actions>
        <UButton
          class="touch-button"
          color="neutral"
          variant="soft"
          :loading="loading"
          @click="refresh"
        >
          Retry
        </UButton>
      </template>
    </UAlert>

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading orders"
      description="Fetching the latest order data from the server."
    />

    <AppEmptyState
      v-else-if="!loading && !error && rows.length === 0"
      title="No orders found"
      description="Try widening the search or clearing the filters."
    />

    <div v-else class="space-y-0">
      <div class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white md:hidden">
        <NuxtLink
          v-for="row in rows"
          :key="row.id"
          :to="`/admin/orders/${row.id}`"
          class="touch-row block px-4 py-5 transition-colors hover:bg-neutral-50"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="font-semibold text-neutral-900">
                {{ row.orderNumber }}
              </p>
              <p class="truncate text-sm text-neutral-500">
                {{ row.clientName }}
              </p>
            </div>
            <p class="shrink-0 text-sm font-medium text-neutral-900">
              MUR {{ Number(row.total).toFixed(2) }}
            </p>
          </div>

          <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
            <span>Delivery</span>
            <span>{{ row.requestedDeliveryDate }}</span>
          </div>

          <div class="mt-3 flex flex-wrap gap-2">
            <AppStatusBadge kind="order" :value="String(row.status)" />
            <AppStatusBadge kind="payment" :value="String(row.paymentStatus)" />
            <AppStatusBadge kind="erp" :value="String(row.erpStatus)" />
          </div>
        </NuxtLink>
      </div>

      <AppTable
        class="hidden md:block"
        :columns="columns"
        :rows="rows"
      >
        <template #cell-orderNumber="{ row }">
          <NuxtLink class="font-medium text-primary-700" :to="`/admin/orders/${row.id}`">
            {{ row.orderNumber }}
          </NuxtLink>
        </template>
        <template #cell-total="{ row }">
          MUR {{ Number(row.total).toFixed(2) }}
        </template>
        <template #cell-status="{ row }">
          <AppStatusBadge kind="order" :value="String(row.status)" />
        </template>
        <template #cell-paymentStatus="{ row }">
          <AppStatusBadge kind="payment" :value="String(row.paymentStatus)" />
        </template>
        <template #cell-erpStatus="{ row }">
          <AppStatusBadge kind="erp" :value="String(row.erpStatus)" />
        </template>
      </AppTable>

      <div v-if="totalPages > 1" class="flex justify-center border-x border-b border-neutral-200 bg-white px-4 py-4">
        <UPagination
          v-model:page="page"
          :items-per-page="pagination.pageSize"
          :total="pagination.total"
          size="xl"
          show-edges
        />
      </div>
    </div>
  </div>
</template>
