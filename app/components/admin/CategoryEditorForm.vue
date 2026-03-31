<script setup lang="ts">
import type { AdminCategoryUpsertInput } from '~~/shared/admin/types'

const model = defineModel<AdminCategoryUpsertInput>({ required: true })

const props = defineProps<{
  submitting?: boolean
  submitLabel?: string
}>()

const emit = defineEmits<{
  submit: []
}>()

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' }
]

function updateStatus(value: string | number) {
  model.value.isActive = value === 'active'
}

function updateSortOrder(value: string | number) {
  const numericValue = Number(value)
  model.value.sortOrder = Number.isFinite(numericValue) ? numericValue : 0
}
</script>

<template>
  <UForm :state="model" class="space-y-4" @submit.prevent="emit('submit')">
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField label="Category name" required>
        <UInput v-model="model.name" class="touch-field w-full" placeholder="Layers" />
      </UFormField>

      <UFormField label="Slug" required>
        <UInput v-model="model.slug" class="touch-field w-full" placeholder="layers" />
      </UFormField>

      <UFormField label="Sort order" required>
        <UInput
          :model-value="String(model.sortOrder)"
          class="touch-field w-full"
          inputmode="numeric"
          type="number"
          min="0"
          step="1"
          @update:model-value="updateSortOrder"
        />
      </UFormField>

      <UFormField label="Status" required>
        <USelect
          :model-value="model.isActive ? 'active' : 'inactive'"
          class="touch-select w-full"
          :items="statusOptions"
          @update:model-value="updateStatus"
        />
      </UFormField>
    </div>

    <UFormField label="Illustration path">
      <UInput v-model="model.illustrationPath" class="touch-field w-full" placeholder="/img/catalog/layers.png" />
    </UFormField>

    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <UButton class="touch-button sm:w-auto" type="submit" :loading="props.submitting">
        {{ props.submitLabel || 'Save category' }}
      </UButton>
    </div>
  </UForm>
</template>
