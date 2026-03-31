<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const { items, total, refresh, initialized } = useCart()
const {
  farms,
  initialized: farmsInitialized,
  refresh: refreshFarms,
  submitting,
  error: submitError,
  submit
} = useCheckout()

if (!initialized.value) {
  await refresh()
}

if (!farmsInitialized.value) {
  await refreshFarms()
}

const state = reactive({
  farmId: farms.value[0]?.id || '',
  requestedDeliveryDate: '',
  requestedDeliveryTime: '',
  deliveryNote: ''
})

const fieldErrors = reactive({
  farmId: '',
  requestedDeliveryDate: '',
  requestedDeliveryTime: ''
})

const selectedFarm = computed(() => farms.value.find(farm => farm.id === state.farmId) || null)
const hasFarms = computed(() => farms.value.length > 0)
const today = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
})

function resetFieldErrors() {
  fieldErrors.farmId = ''
  fieldErrors.requestedDeliveryDate = ''
  fieldErrors.requestedDeliveryTime = ''
}

function validateCheckout() {
  resetFieldErrors()

  if (!state.farmId) {
    fieldErrors.farmId = 'Select a delivery farm before continuing.'
  }
  else if (!selectedFarm.value) {
    fieldErrors.farmId = 'The selected farm is no longer available.'
  }

  if (!state.requestedDeliveryDate) {
    fieldErrors.requestedDeliveryDate = 'Enter the requested delivery date.'
  }
  else if (state.requestedDeliveryDate < today.value) {
    fieldErrors.requestedDeliveryDate = 'Delivery date cannot be in the past.'
  }

  if (!state.requestedDeliveryTime) {
    fieldErrors.requestedDeliveryTime = 'Enter the requested delivery time.'
  }

  return !fieldErrors.farmId && !fieldErrors.requestedDeliveryDate && !fieldErrors.requestedDeliveryTime
}

const completeCheckout = async () => {
  if (!validateCheckout()) {
    return
  }

  const order = await submit(state)
  await navigateTo(order.payment.redirectUrl)
}

watchEffect(() => {
  if (!state.farmId && farms.value[0]) {
    state.farmId = farms.value[0].id
  }
})
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Checkout"
      subtitle="Confirm delivery details, then continue to payment."
    />

    <div v-if="items.length" class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
        <UAlert
          color="info"
          variant="soft"
          title="Next step: payment"
          description="This form saves the delivery request first. The order is only accepted after the payment step succeeds."
        />

        <UAlert
          v-if="submitError"
          color="error"
          variant="soft"
          title="Unable to continue"
          :description="submitError"
        />

        <UAlert
          v-if="!hasFarms"
          color="warning"
          variant="soft"
          title="No delivery farm available"
          description="Ask an internal admin to activate at least one farm before placing an order."
        />

        <UForm :state="state" class="space-y-4" @submit.prevent="completeCheckout">
          <UFormField label="Farm" required :error="fieldErrors.farmId">
            <USelect
              v-model="state.farmId"
              class="touch-select w-full"
              :items="farms.map(farm => ({ label: farm.name, value: farm.id }))"
              :disabled="!hasFarms"
            />
          </UFormField>

          <p v-if="selectedFarm" class="text-sm text-neutral-500">
            {{ selectedFarm.addressText }}
          </p>

          <UFormField label="Requested delivery date" required :error="fieldErrors.requestedDeliveryDate">
            <UInput v-model="state.requestedDeliveryDate" class="touch-field w-full" type="date" :min="today" />
          </UFormField>

          <UFormField label="Requested delivery time" required :error="fieldErrors.requestedDeliveryTime">
            <UInput v-model="state.requestedDeliveryTime" class="touch-field w-full" type="time" />
          </UFormField>

          <UFormField label="Delivery note">
            <UTextarea v-model="state.deliveryNote" class="touch-textarea w-full" />
          </UFormField>

          <UButton block class="touch-button sm:w-auto xl:hidden" type="submit" :loading="submitting" :disabled="!hasFarms">
            Continue to payment
          </UButton>
        </UForm>
      </section>

      <aside class="space-y-3 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5 xl:sticky xl:top-24 xl:self-start">
        <div class="space-y-2">
          <h2 class="text-base font-semibold text-neutral-900">
            Order summary
          </h2>
          <p class="text-sm text-neutral-600">
            Review the items and total before the payment handoff.
          </p>
        </div>

        <div v-if="selectedFarm" class="space-y-2 border-y border-neutral-200 py-4 text-sm">
          <div>
            <p class="text-xs uppercase tracking-wide text-neutral-500">
              Delivery farm
            </p>
            <p class="font-medium text-neutral-900">
              {{ selectedFarm.name }}
            </p>
            <p class="mt-1 text-neutral-500">
              {{ selectedFarm.addressText }}
            </p>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Requested date
              </p>
              <p class="font-medium text-neutral-900">
                {{ state.requestedDeliveryDate || 'Not set yet' }}
              </p>
            </div>
            <div>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Requested time
              </p>
              <p class="font-medium text-neutral-900">
                {{ state.requestedDeliveryTime || 'Not set yet' }}
              </p>
            </div>
          </div>
        </div>

        <div class="divide-y divide-neutral-200 border-t border-neutral-200">
          <div v-for="item in items" :key="item.id" class="flex items-start justify-between gap-4 py-4 text-sm">
            <div>
              <p class="font-medium text-neutral-900">
                {{ item.productName }}
              </p>
              <p class="text-neutral-500">
                {{ item.variant.formName }} / {{ item.variant.deliveryTypeName }}
              </p>
            </div>
            <p class="text-neutral-900">
              MUR {{ (item.quantity * item.variant.price).toFixed(2) }}
            </p>
          </div>

          <div class="pt-4">
            <div class="flex items-center justify-between font-semibold text-neutral-900">
              <span>Total</span>
              <span>MUR {{ total.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <UButton block class="touch-button hidden xl:inline-flex" type="button" :loading="submitting" :disabled="!hasFarms" @click="completeCheckout">
          Continue to payment
        </UButton>
      </aside>
    </div>

    <AppEmptyState
      v-else
      title="No cart to check out"
      description="Add at least one product before continuing."
    />
  </div>
</template>
