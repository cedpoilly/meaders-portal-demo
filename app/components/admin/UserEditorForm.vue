<script setup lang="ts">
import type { AdminClientListItem, AdminUserUpsertInput } from '~~/shared/admin/types'

const model = defineModel<AdminUserUpsertInput>({ required: true })

const props = defineProps<{
  clients: AdminClientListItem[]
  submitting?: boolean
  submitLabel?: string
  passwordRequired?: boolean
}>()

const emit = defineEmits<{
  submit: []
}>()

const roleOptions = [
  { label: 'Customer user', value: 'customer_user' },
  { label: 'Internal admin', value: 'internal_admin' }
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' }
]

const clientOptions = computed(() => props.clients.map(client => ({
  label: client.name,
  value: client.id
})))

function updateRole(value: string | number) {
  model.value.role = value === 'internal_admin' ? 'internal_admin' : 'customer_user'

  if (model.value.role === 'internal_admin') {
    model.value.clientId = null
  }
}

function updateStatus(value: string | number) {
  model.value.isActive = value === 'active'
}

function updateClient(value: string | number) {
  model.value.clientId = typeof value === 'string' && value.length ? value : null
}
</script>

<template>
  <UForm :state="model" class="space-y-4" @submit.prevent="emit('submit')">
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField label="Full name" required>
        <UInput v-model="model.fullName" class="touch-field w-full" placeholder="Jane Doe" />
      </UFormField>

      <UFormField label="Email" required>
        <UInput v-model="model.email" class="touch-field w-full" type="email" placeholder="buyer@acme.test" />
      </UFormField>

      <UFormField label="Role" required>
        <USelect
          :model-value="model.role"
          class="touch-select w-full"
          :items="roleOptions"
          @update:model-value="updateRole"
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

      <UFormField
        v-if="model.role === 'customer_user'"
        label="Client account"
        required
      >
        <USelect
          :model-value="model.clientId || undefined"
          class="touch-select w-full"
          :items="clientOptions"
          @update:model-value="updateClient"
        />
      </UFormField>

      <UFormField :label="props.passwordRequired ? 'Password' : 'Password (optional)'" :required="props.passwordRequired">
        <UInput
          v-model="model.password"
          class="touch-field w-full"
          type="password"
          :placeholder="props.passwordRequired ? 'Minimum 8 characters' : 'Leave blank to keep the current password'"
        />
      </UFormField>
    </div>

    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <UButton class="touch-button sm:w-auto" type="submit" :loading="props.submitting">
        {{ props.submitLabel || 'Save user' }}
      </UButton>
    </div>
  </UForm>
</template>
