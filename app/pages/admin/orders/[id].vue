<script setup lang="ts">
definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const route = useRoute()
const {
  currentOrder,
  detailLoading,
  detailError,
  fetchOrder,
  updateOrder,
  cancelOrder,
  retryErpExport,
  updatingOrderId,
  cancellingOrderId,
  retryingOrderId
} = useAdminOrders()

const confirmCancel = ref(false)
const draft = reactive({
  requestedDeliveryDate: '',
  requestedDeliveryTime: '',
  deliveryNote: ''
})

const orderId = computed(() => String(route.params.id))
const order = computed(() => currentOrder.value)
const isEditable = computed(() => Boolean(order.value)
  && order.value!.status === 'submitted'
  && order.value!.erpStatus !== 'exported')
const canCancel = computed(() => Boolean(order.value)
  && order.value!.status === 'submitted'
  && order.value!.erpStatus !== 'exported')
const canRetryErp = computed(() => order.value?.status === 'submitted' && order.value.erpStatus === 'failed')
const isSaving = computed(() => updatingOrderId.value === orderId.value)
const isCancelling = computed(() => cancellingOrderId.value === orderId.value)
const isRetrying = computed(() => retryingOrderId.value === orderId.value)
const detailFeedback = computed(() => detailError.value)

function normalizeTime(value: string) {
  return value ? value.slice(0, 5) : ''
}

function populateDraft(nextOrder: typeof order.value) {
  if (!nextOrder) {
    return
  }

  draft.requestedDeliveryDate = nextOrder.requestedDeliveryDate ?? ''
  draft.requestedDeliveryTime = normalizeTime(nextOrder.requestedDeliveryTime ?? '')
  draft.deliveryNote = nextOrder.deliveryNote ?? ''
}

watch(order, (nextOrder) => {
  populateDraft(nextOrder)
  confirmCancel.value = false
})

try {
  const loadedOrder = await fetchOrder(orderId.value)
  populateDraft(loadedOrder)
}
catch {
  // detailError is already populated by the composable.
}

async function handleSave() {
  if (!order.value) {
    return
  }

  try {
    await updateOrder(order.value.id, {
      requestedDeliveryDate: draft.requestedDeliveryDate,
      requestedDeliveryTime: draft.requestedDeliveryTime,
      deliveryNote: draft.deliveryNote.trim() || null
    })
  }
  catch {
    // detailError is already populated by the composable.
  }
}

async function handleCancel() {
  if (!order.value) {
    return
  }

  confirmCancel.value = false

  try {
    await cancelOrder(order.value.id)
  }
  catch {
    // detailError is already populated by the composable.
  }
}

async function handleRetryErp() {
  if (!order.value) {
    return
  }

  try {
    await retryErpExport(order.value.id)
  }
  catch {
    // detailError is already populated by the composable.
  }
}
</script>

<template>
  <div v-if="detailLoading && !order" class="space-y-4">
    <AppPageHeader
      title="Loading order"
      subtitle="Fetching the latest operational data."
    />
    <AppEmptyState
      title="Loading order"
      description="Please wait while the order details are loaded."
    />
  </div>

  <div v-else-if="!order" class="space-y-4">
    <AppPageHeader
      title="Order unavailable"
      subtitle="The requested order could not be loaded."
    />
    <UAlert
      color="error"
      variant="soft"
      title="Unable to load order"
      :description="detailFeedback || 'The order may have been removed or you may not have access to it.'"
    />
  </div>

  <div v-else class="space-y-6">
    <AppPageHeader
      :title="order.orderNumber"
      subtitle="Admin operations view for delivery edits, cancellation, and ERP retry."
    />

    <UAlert
      v-if="detailFeedback"
      color="error"
      variant="soft"
      title="Action failed"
      :description="detailFeedback"
    />

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div class="space-y-6">
        <section class="space-y-5 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-5">
            <div class="flex flex-wrap gap-2">
              <AppStatusBadge kind="order" :value="order.status" />
              <AppStatusBadge kind="payment" :value="order.paymentStatus" />
              <AppStatusBadge kind="erp" :value="order.erpStatus" />
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Client</p>
                <p class="font-medium text-neutral-900">{{ order.clientName }}</p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Farm</p>
                <p class="font-medium text-neutral-900">{{ order.farmName }}</p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Created by</p>
                <p class="font-medium text-neutral-900">{{ order.createdByName }}</p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Total</p>
                <p class="font-medium text-neutral-900">MUR {{ order.total.toFixed(2) }}</p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Requested date</p>
                <p class="font-medium text-neutral-900">{{ order.requestedDeliveryDate }}</p>
              </div>
              <div>
                <p class="text-xs uppercase tracking-wide text-neutral-500">Requested time</p>
                <p class="font-medium text-neutral-900">{{ order.requestedDeliveryTime }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-4">
            <div>
              <h2 class="text-base font-semibold text-neutral-900">
                Delivery details
              </h2>
              <p class="text-sm text-neutral-500">
                Update the operational fields that are still editable for this order.
              </p>
            </div>

            <UAlert
              v-if="!isEditable"
              color="neutral"
              variant="soft"
              title="Order locked"
              description="Only submitted orders that have not been exported can be edited in this phase."
            />

            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField label="Requested delivery date">
                <UInput
                  v-model="draft.requestedDeliveryDate"
                  class="touch-field w-full"
                  type="date"
                  :disabled="!isEditable"
                />
              </UFormField>

              <UFormField label="Requested delivery time">
                <UInput
                  v-model="draft.requestedDeliveryTime"
                  class="touch-field w-full"
                  type="time"
                  :disabled="!isEditable"
                />
              </UFormField>
            </div>

            <UFormField label="Delivery note">
              <UTextarea
                v-model="draft.deliveryNote"
                class="touch-textarea w-full"
                :disabled="!isEditable"
                :rows="4"
                placeholder="Add delivery instructions, access details, or a contact note."
              />
            </UFormField>

            <div v-if="isEditable" class="flex justify-end">
              <UButton
                block
                class="touch-button sm:w-auto"
                :loading="isSaving"
                @click="handleSave"
              >
                Save changes
              </UButton>
            </div>
          </div>
        </section>

        <section class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-4">
              <div>
                <h2 class="text-base font-semibold text-neutral-900">
                  Order items
                </h2>
                <p class="text-sm text-neutral-500">
                  Snapshots are preserved for ERP and audit traceability.
                </p>
              </div>
            </div>

            <div class="divide-y divide-neutral-200 border-t border-neutral-200">
              <div
                v-for="item in order.items"
                :key="item.id"
                class="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <p class="font-medium text-neutral-900">{{ item.productName }}</p>
                  <p class="text-sm text-neutral-500">
                    {{ item.formName }} / {{ item.deliveryTypeName }}
                  </p>
                  <p class="text-sm text-neutral-500">
                    Qty {{ item.quantity }} at MUR {{ item.unitPrice.toFixed(2) }}
                  </p>
                </div>
                <p class="font-semibold text-neutral-900">
                  MUR {{ item.lineTotal.toFixed(2) }}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside class="space-y-6">
        <section class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-3">
            <h2 class="text-base font-semibold text-neutral-900">
              Operations
            </h2>
            <p class="text-sm text-neutral-500">
              Use these controls to manage the order after review.
            </p>

            <UButton
              block
              class="touch-button"
              color="error"
              variant="outline"
              :disabled="!canCancel || isRetrying || isSaving"
              :loading="isCancelling"
              @click="confirmCancel = true"
            >
              Cancel order
            </UButton>

            <UButton
              v-if="canRetryErp"
              block
              class="touch-button"
              color="neutral"
              variant="outline"
              :loading="isRetrying"
              :disabled="isSaving || isCancelling"
              @click="handleRetryErp"
            >
              Retry ERP export
            </UButton>

            <div
              v-if="confirmCancel"
              class="rounded-lg border border-error-200 bg-error-50 p-4"
            >
              <p class="text-sm font-medium text-error-900">
                Confirm cancellation
              </p>
              <p class="mt-1 text-sm text-error-700">
                This will mark the order as cancelled in the portal.
              </p>
              <div class="mt-3 flex flex-col gap-2 sm:flex-row">
                <UButton
                  class="touch-button"
                  color="error"
                  :loading="isCancelling"
                  @click="handleCancel"
                >
                  Confirm
                </UButton>
                <UButton
                  class="touch-button"
                  color="neutral"
                  variant="ghost"
                  :disabled="isCancelling"
                  @click="confirmCancel = false"
                >
                  Keep order
                </UButton>
              </div>
            </div>
          </div>
        </section>

        <section class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
          <div class="space-y-3">
            <h2 class="text-base font-semibold text-neutral-900">
              Audit summary
            </h2>
            <dl class="space-y-3 text-sm">
              <div>
                <dt class="text-neutral-500">Created at</dt>
                <dd class="font-medium text-neutral-900">{{ order.createdAt }}</dd>
              </div>
              <div>
                <dt class="text-neutral-500">Submission state</dt>
                <dd class="font-medium text-neutral-900">{{ order.status }}</dd>
              </div>
              <div>
                <dt class="text-neutral-500">Payment</dt>
                <dd class="font-medium text-neutral-900">{{ order.paymentStatus }}</dd>
              </div>
              <div>
                <dt class="text-neutral-500">ERP</dt>
                <dd class="font-medium text-neutral-900">{{ order.erpStatus }}</dd>
              </div>
            </dl>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>
