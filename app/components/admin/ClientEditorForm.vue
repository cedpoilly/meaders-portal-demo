<script setup lang="ts">
import type { AdminClientUpsertInput } from '~~/shared/admin/types'

const model = defineModel<AdminClientUpsertInput>({ required: true })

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
</script>

<template>
  <UForm :state="model" class="space-y-4" @submit.prevent="emit('submit')">
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField label="Client name" required>
        <UInput v-model="model.name" class="touch-field w-full" placeholder="Acme Farms Ltd" />
      </UFormField>

      <UFormField label="ERP code">
        <UInput v-model="model.erpCode" class="touch-field w-full" placeholder="ACME" />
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

    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <UButton class="touch-button sm:w-auto" type="submit" :loading="props.submitting">
        {{ props.submitLabel || 'Save client' }}
      </UButton>
    </div>
  </UForm>
</template>
