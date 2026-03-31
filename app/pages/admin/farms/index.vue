<script setup lang="ts">
import type { AdminFarmListItem, AdminFarmUpsertInput } from '~~/shared/admin/types'
import FarmEditorForm from '~~/app/components/admin/FarmEditorForm.vue'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const clientState = useAdminClients()
const {
  farms,
  loading,
  initialized,
  saving,
  deletingId,
  error,
  refresh,
  createFarm,
  updateFarm,
  deleteFarm
} = useAdminFarms()

if (!clientState.initialized.value) {
  await clientState.refresh()
}

if (!initialized.value) {
  await refresh()
}

const modalOpen = ref(false)
const editingFarm = ref<AdminFarmListItem | null>(null)
const draft = ref<AdminFarmUpsertInput>(createInitialState())
const notice = ref<string | null>(null)

const activeCount = computed(() => farms.value.filter(farm => farm.isActive).length)
const uniqueClientCount = computed(() => new Set(farms.value.map(farm => farm.clientId)).size)

function createInitialState(): AdminFarmUpsertInput {
  return {
    clientId: clientState.clients.value[0]?.id || '',
    name: '',
    addressText: '',
    contactName: '',
    contactPhone: '',
    erpCode: '',
    isActive: true
  }
}

function openCreateModal() {
  editingFarm.value = null
  draft.value = createInitialState()
  notice.value = null
  modalOpen.value = true
}

function openEditModal(farm: AdminFarmListItem) {
  editingFarm.value = farm
  draft.value = {
    clientId: farm.clientId,
    name: farm.name,
    addressText: farm.addressText,
    contactName: farm.contactName || '',
    contactPhone: farm.contactPhone || '',
    erpCode: farm.erpCode || '',
    isActive: farm.isActive
  }
  notice.value = null
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

async function handleSubmit() {
  if (editingFarm.value) {
    await updateFarm(editingFarm.value.id, draft.value)
    notice.value = 'Farm updated.'
  }
  else {
    await createFarm(draft.value)
    notice.value = 'Farm created.'
  }

  closeModal()
}

async function handleDeactivate(farm: AdminFarmListItem) {
  await deleteFarm(farm.id)
  notice.value = 'Farm deactivated.'
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Farms"
      subtitle="Track delivery locations, operational contacts, and the client account each site belongs to."
      :actions="[{ label: 'New farm' }]"
      @action="openCreateModal"
    />

    <UAlert
      v-if="notice"
      color="success"
      variant="soft"
      title="Farms updated"
      :description="notice"
    />

    <UAlert
      v-if="error || clientState.error.value"
      color="error"
      variant="soft"
      title="Unable to manage farms"
      :description="error || clientState.error.value || 'The farm list could not be loaded.'"
    />

    <section class="grid gap-3 border-y border-neutral-200 bg-white px-4 py-4 sm:grid-cols-3 sm:px-5">
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Active farms
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ activeCount }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Client accounts
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ uniqueClientCount }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Total locations
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ farms.length }}
        </p>
      </div>
    </section>

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading farms"
      description="Fetching current farm locations."
    />

    <AppEmptyState
      v-else-if="!loading && farms.length === 0"
      title="No farms yet"
      description="Add the first delivery site."
      action-label="New farm"
      @action="openCreateModal"
    />

    <section v-else class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
      <div
        v-for="farm in farms"
        :key="farm.id"
        class="touch-row px-4 py-4 sm:px-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-neutral-900">
                {{ farm.name }}
              </p>
              <UBadge :color="farm.isActive ? 'success' : 'neutral'" variant="soft">
                {{ farm.isActive ? 'active' : 'inactive' }}
              </UBadge>
            </div>
            <p class="mt-1 text-sm text-neutral-500">
              {{ farm.clientName }} · ERP {{ farm.erpCode || 'not set' }}
            </p>
          </div>

          <div class="flex flex-wrap justify-end gap-2">
            <UButton class="touch-button" color="neutral" variant="soft" @click="openEditModal(farm)">
              Edit
            </UButton>
            <UButton
              class="touch-button"
              color="error"
              variant="ghost"
              :loading="deletingId === farm.id"
              @click="handleDeactivate(farm)"
            >
              Deactivate
            </UButton>
          </div>
        </div>

        <dl class="mt-3 grid gap-3 text-sm text-neutral-600 sm:grid-cols-2">
          <div>
            <dt class="text-xs uppercase tracking-wide text-neutral-500">
              Address
            </dt>
            <dd class="mt-1">
              {{ farm.addressText }}
            </dd>
          </div>
          <div>
            <dt class="text-xs uppercase tracking-wide text-neutral-500">
              Contact
            </dt>
            <dd class="mt-1">
              {{ farm.contactName || 'No contact set' }}<span v-if="farm.contactPhone"> · {{ farm.contactPhone }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <UModal
      v-model:open="modalOpen"
      :title="editingFarm ? 'Edit farm' : 'New farm'"
      description="Capture delivery-location details used during checkout and operations."
    >
      <template #body>
        <div class="p-5">
          <FarmEditorForm
            v-model="draft"
            :clients="clientState.clients.value"
            :submitting="saving"
            :submit-label="editingFarm ? 'Save farm' : 'Create farm'"
            @submit="handleSubmit"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
