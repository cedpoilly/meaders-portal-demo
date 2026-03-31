<script setup lang="ts">
import type { AdminProductLookups, AdminProductUpsertInput } from '~~/shared/catalog/types'

const model = defineModel<AdminProductUpsertInput>({ required: true })

const props = defineProps<{
  lookups: AdminProductLookups
  submitting?: boolean
  error?: string | null
  submitLabel?: string
}>()

const emit = defineEmits<{
  submit: []
}>()

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' }
]

const categoryOptions = computed(() => props.lookups.categories.map(category => ({
  label: category.name,
  value: category.id
})))

const formOptions = computed(() => props.lookups.productForms.map(form => ({
  label: form.name,
  value: form.id
})))

const deliveryTypeOptions = computed(() => props.lookups.deliveryTypes.map(deliveryType => ({
  label: deliveryType.name,
  value: deliveryType.id
})))

function addVariant() {
  const defaultForm = props.lookups.productForms[0]
  const defaultDeliveryType = props.lookups.deliveryTypes[0]

  model.value.variants.push({
    formId: defaultForm?.id || '',
    deliveryTypeId: defaultDeliveryType?.id || '',
    erpCode: '',
    currency: 'MUR',
    price: 1,
    isActive: true
  })
}

function removeVariant(index: number) {
  if (model.value.variants.length === 1) {
    return
  }

  model.value.variants.splice(index, 1)
}

function updateProductStatus(value: string | number) {
  model.value.isActive = value === 'active'
}

function updateVariantStatus(index: number, value: string | number) {
  const variant = model.value.variants[index]

  if (!variant) {
    return
  }

  variant.isActive = value === 'active'
}

function updateVariantPrice(index: number, value: string | number) {
  const numericValue = Number(value)
  const variant = model.value.variants[index]

  if (!variant) {
    return
  }

  variant.price = Number.isFinite(numericValue) ? numericValue : 0
}
</script>

<template>
  <UForm :state="model" class="space-y-6" @submit.prevent="emit('submit')">
    <UAlert
      v-if="props.error"
      color="error"
      variant="soft"
      title="Unable to save product"
      :description="props.error"
    />

    <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
      <div class="space-y-1">
        <h2 class="text-base font-semibold text-neutral-900">
          Product details
        </h2>
        <p class="text-sm text-neutral-500">
          Keep the core catalog fields short and operational.
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField label="Product name" required>
          <UInput v-model="model.name" class="touch-field w-full" placeholder="Layer Feed Premium" />
        </UFormField>

        <UFormField label="SKU" required>
          <UInput v-model="model.sku" class="touch-field w-full" placeholder="FD-001" />
        </UFormField>

        <UFormField label="Category" required>
          <USelect
            v-model="model.categoryId"
            class="touch-select w-full"
            :items="categoryOptions"
          />
        </UFormField>

        <UFormField label="Status" required>
          <USelect
            :model-value="model.isActive ? 'active' : 'inactive'"
            class="touch-select w-full"
            :items="statusOptions"
            @update:model-value="updateProductStatus"
          />
        </UFormField>

        <UFormField label="Base unit" required>
          <UInput v-model="model.baseUnit" class="touch-field w-full" placeholder="kg" />
        </UFormField>

        <UFormField label="ERP code">
          <UInput v-model="model.erpCode" class="touch-field w-full" placeholder="FD-001" />
        </UFormField>
      </div>

      <UFormField label="Description">
        <UTextarea
          v-model="model.description"
          class="touch-textarea w-full"
          :rows="4"
          placeholder="Short operational description shown to portal users."
        />
      </UFormField>
    </section>

    <section class="space-y-4 border-y border-neutral-200 bg-white px-4 py-5 sm:px-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <h2 class="text-base font-semibold text-neutral-900">
            Variants
          </h2>
          <p class="text-sm text-neutral-500">
            Each row is one sellable form and delivery type combination.
          </p>
        </div>

        <UButton class="touch-button sm:w-auto" color="neutral" variant="soft" type="button" @click="addVariant">
          Add variant
        </UButton>
      </div>

      <div class="space-y-4">
        <div
          v-for="(variant, index) in model.variants"
          :key="variant.id || `variant-${index}`"
          class="space-y-4 border border-neutral-200 px-4 py-4"
        >
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-semibold text-neutral-900">
                Variant {{ index + 1 }}
              </p>
              <p class="text-xs uppercase tracking-wide text-neutral-500">
                Sellable combination
              </p>
            </div>

            <UButton
              class="touch-button"
              color="error"
              variant="ghost"
              type="button"
              :disabled="model.variants.length === 1"
              @click="removeVariant(index)"
            >
              Remove
            </UButton>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField label="Form" required>
              <USelect
                v-model="variant.formId"
                class="touch-select w-full"
                :items="formOptions"
              />
            </UFormField>

            <UFormField label="Delivery type" required>
              <USelect
                v-model="variant.deliveryTypeId"
                class="touch-select w-full"
                :items="deliveryTypeOptions"
              />
            </UFormField>

            <UFormField label="Price (MUR)" required>
              <UInput
                :model-value="String(variant.price)"
                class="touch-field w-full"
                inputmode="decimal"
                type="number"
                min="0.01"
                step="0.01"
                @update:model-value="value => updateVariantPrice(index, value)"
              />
            </UFormField>

            <UFormField label="Currency" required>
              <UInput v-model="variant.currency" class="touch-field w-full" />
            </UFormField>

            <UFormField label="Variant ERP code">
              <UInput v-model="variant.erpCode" class="touch-field w-full" placeholder="FD-001-PB" />
            </UFormField>

            <UFormField label="Variant status" required>
              <USelect
                :model-value="variant.isActive ? 'active' : 'inactive'"
                class="touch-select w-full"
                :items="statusOptions"
                @update:model-value="value => updateVariantStatus(index, value)"
              />
            </UFormField>
          </div>
        </div>
      </div>
    </section>

    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <UButton
        block
        class="touch-button sm:w-auto"
        type="submit"
        :loading="props.submitting"
      >
        {{ props.submitLabel || 'Save product' }}
      </UButton>
    </div>
  </UForm>
</template>
