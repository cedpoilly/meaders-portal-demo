<script setup lang="ts">
import type { AdminClientListItem, AdminClientUpsertInput } from '~~/shared/admin/types'
import ClientEditorForm from '~~/app/components/admin/ClientEditorForm.vue'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const {
  clients,
  loading,
  initialized,
  saving,
  error,
  refresh,
  createClient,
  updateClient
} = useAdminClients()

if (!initialized.value) {
  await refresh()
}

const modalOpen = ref(false)
const editingClient = ref<AdminClientListItem | null>(null)
const draft = ref<AdminClientUpsertInput>(createInitialState())
const notice = ref<string | null>(null)

const activeCount = computed(() => clients.value.filter(client => client.isActive).length)
const farmsCount = computed(() => clients.value.reduce((total, client) => total + client.farmsCount, 0))
const usersCount = computed(() => clients.value.reduce((total, client) => total + client.usersCount, 0))

function createInitialState(): AdminClientUpsertInput {
  return {
    name: '',
    erpCode: '',
    isActive: true
  }
}

function openCreateModal() {
  editingClient.value = null
  draft.value = createInitialState()
  notice.value = null
  modalOpen.value = true
}

function openEditModal(client: AdminClientListItem) {
  editingClient.value = client
  draft.value = {
    name: client.name,
    erpCode: client.erpCode || '',
    isActive: client.isActive
  }
  notice.value = null
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

async function handleSubmit() {
  if (editingClient.value) {
    await updateClient(editingClient.value.id, draft.value)
    notice.value = 'Client updated.'
  }
  else {
    await createClient(draft.value)
    notice.value = 'Client created.'
  }

  closeModal()
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Clients"
      subtitle="Manage B2B accounts, ERP references, and whether each account is active for portal use."
      :actions="[{ label: 'New client' }]"
      @action="openCreateModal"
    />

    <UAlert
      v-if="notice"
      color="success"
      variant="soft"
      title="Clients updated"
      :description="notice"
    />

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      title="Unable to manage clients"
      :description="error"
    />

    <section class="grid gap-3 border-y border-neutral-200 bg-white px-4 py-4 sm:grid-cols-3 sm:px-5">
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Accounts
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ clients.length }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Active
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ activeCount }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Linked farms / users
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ farmsCount }} / {{ usersCount }}
        </p>
      </div>
    </section>

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading clients"
      description="Fetching current client data."
    />

    <AppEmptyState
      v-else-if="!loading && clients.length === 0"
      title="No clients yet"
      description="Create the first customer account."
      action-label="New client"
      @action="openCreateModal"
    />

    <section v-else class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
      <div
        v-for="client in clients"
        :key="client.id"
        class="touch-row px-4 py-4 sm:px-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-neutral-900">
                {{ client.name }}
              </p>
              <UBadge :color="client.isActive ? 'success' : 'neutral'" variant="soft">
                {{ client.isActive ? 'active' : 'inactive' }}
              </UBadge>
            </div>
            <p class="mt-1 text-sm text-neutral-500">
              ERP code {{ client.erpCode || 'not set' }}
            </p>
          </div>

          <UButton class="touch-button" color="neutral" variant="soft" @click="openEditModal(client)">
            Edit
          </UButton>
        </div>

        <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
          <span>{{ client.farmsCount }} farms</span>
          <span>{{ client.usersCount }} users</span>
        </div>
      </div>
    </section>

    <UModal
      v-model:open="modalOpen"
      :title="editingClient ? 'Edit client' : 'New client'"
      description="Keep client names and ERP references aligned with operations."
    >
      <template #body>
        <div class="p-5">
          <ClientEditorForm
            v-model="draft"
            :submitting="saving"
            :submit-label="editingClient ? 'Save client' : 'Create client'"
            @submit="handleSubmit"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
