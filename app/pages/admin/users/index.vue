<script setup lang="ts">
import type { AdminUserListItem, AdminUserUpsertInput } from '~~/shared/admin/types'
import UserEditorForm from '~~/app/components/admin/UserEditorForm.vue'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const clientState = useAdminClients()
const {
  users,
  loading,
  initialized,
  saving,
  error,
  refresh,
  createUser,
  updateUser
} = useAdminUsers()

if (!clientState.initialized.value) {
  await clientState.refresh()
}

if (!initialized.value) {
  await refresh()
}

const modalOpen = ref(false)
const editingUser = ref<AdminUserListItem | null>(null)
const draft = ref<AdminUserUpsertInput>(createInitialState())
const notice = ref<string | null>(null)

const adminCount = computed(() => users.value.filter(user => user.role === 'internal_admin').length)
const activeCount = computed(() => users.value.filter(user => user.isActive).length)

function createInitialState(): AdminUserUpsertInput {
  return {
    clientId: clientState.clients.value[0]?.id || null,
    fullName: '',
    email: '',
    role: 'customer_user',
    isActive: true,
    password: ''
  }
}

function openCreateModal() {
  editingUser.value = null
  draft.value = createInitialState()
  notice.value = null
  modalOpen.value = true
}

function openEditModal(user: AdminUserListItem) {
  editingUser.value = user
  draft.value = {
    clientId: user.clientId,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    password: ''
  }
  notice.value = null
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

async function handleSubmit() {
  if (editingUser.value) {
    await updateUser(editingUser.value.id, draft.value)
    notice.value = 'User updated.'
  }
  else {
    await createUser(draft.value)
    notice.value = 'User created.'
  }

  closeModal()
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Users"
      subtitle="Manage account access, client membership, and internal admin coverage."
      :actions="[{ label: 'New user' }]"
      @action="openCreateModal"
    />

    <UAlert
      v-if="notice"
      color="success"
      variant="soft"
      title="Users updated"
      :description="notice"
    />

    <UAlert
      v-if="error || clientState.error.value"
      color="error"
      variant="soft"
      title="Unable to manage users"
      :description="error || clientState.error.value || 'The user list could not be loaded.'"
    />

    <section class="grid gap-3 border-y border-neutral-200 bg-white px-4 py-4 sm:grid-cols-3 sm:px-5">
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Users
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ users.length }}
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
          Internal admins
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ adminCount }}
        </p>
      </div>
    </section>

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading users"
      description="Fetching account access data."
    />

    <AppEmptyState
      v-else-if="!loading && users.length === 0"
      title="No users yet"
      description="Create the first portal account."
      action-label="New user"
      @action="openCreateModal"
    />

    <section v-else class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
      <div
        v-for="user in users"
        :key="user.id"
        class="touch-row px-4 py-4 sm:px-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-neutral-900">
                {{ user.fullName }}
              </p>
              <UBadge :color="user.isActive ? 'success' : 'neutral'" variant="soft">
                {{ user.isActive ? 'active' : 'inactive' }}
              </UBadge>
            </div>
            <p class="mt-1 break-all text-sm text-neutral-500">
              {{ user.email }}
            </p>
          </div>

          <UButton class="touch-button" color="neutral" variant="soft" @click="openEditModal(user)">
            Edit
          </UButton>
        </div>

        <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
          <span>{{ user.role === 'internal_admin' ? 'Internal admin' : 'Customer user' }}</span>
          <span>{{ user.clientName || 'Meaders internal' }}</span>
        </div>
      </div>
    </section>

    <UModal
      v-model:open="modalOpen"
      :title="editingUser ? 'Edit user' : 'New user'"
      description="Local-auth user management for the initial draft."
    >
      <template #body>
        <div class="p-5">
          <UserEditorForm
            v-model="draft"
            :clients="clientState.clients.value"
            :submitting="saving"
            :password-required="!editingUser"
            :submit-label="editingUser ? 'Save user' : 'Create user'"
            @submit="handleSubmit"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
