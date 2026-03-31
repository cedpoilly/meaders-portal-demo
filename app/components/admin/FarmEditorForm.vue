<script setup lang="ts">
import type { AdminClientListItem, AdminFarmUpsertInput } from '~~/shared/admin/types'

const model = defineModel<AdminFarmUpsertInput>({ required: true })

const props = defineProps<{
  clients: AdminClientListItem[]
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

const clientOptions = computed(() => props.clients.map(client => ({
  label: client.name,
  value: client.id
})))

function updateStatus(value: string | number) {
  model.value.isActive = value === 'active'
}
</script>

<template>
  <UForm :state="model" class="space-y-4" @submit.prevent="emit('submit')">
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField label="Farm name" required>
        <UInput v-model="model.name" class="touch-field w-full" placeholder="North Farm" />
      </UFormField>

      <UFormField label="Client account" required>
        <USelect v-model="model.clientId" class="touch-select w-full" :items="clientOptions" />
      </UFormField>

      <UFormField label="Contact name">
        <UInput v-model="model.contactName" class="touch-field w-full" placeholder="Jane Doe" />
      </UFormField>

      <UFormField label="Contact phone">
        <UInput v-model="model.contactPhone" class="touch-field w-full" placeholder="12345678" />
      </UFormField>

      <UFormField label="ERP code">
        <UInput v-model="model.erpCode" class="touch-field w-full" placeholder="FARM-NORTH" />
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

    <UFormField label="Address" required>
      <UTextarea
        v-model="model.addressText"
        class="touch-textarea w-full"
        :rows="4"
        placeholder="North silo, central road, Mauritius"
      />
    </UFormField>

    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <UButton class="touch-button sm:w-auto" type="submit" :loading="props.submitting">
        {{ props.submitLabel || 'Save farm' }}
      </UButton>
    </div>
  </UForm>
</template>
