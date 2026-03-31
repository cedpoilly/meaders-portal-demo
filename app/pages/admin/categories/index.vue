<script setup lang="ts">
import type { AdminCategoryListItem, AdminCategoryUpsertInput } from '~~/shared/admin/types'
import CategoryEditorForm from '~~/app/components/admin/CategoryEditorForm.vue'

definePageMeta({
  middleware: 'admin',
  layout: 'admin'
})

const {
  categories,
  loading,
  initialized,
  saving,
  deletingId,
  error,
  refresh,
  createCategory,
  updateCategory,
  deleteCategory
} = useAdminCategories()

if (!initialized.value) {
  await refresh()
}

const modalOpen = ref(false)
const editingCategory = ref<AdminCategoryListItem | null>(null)
const draft = ref<AdminCategoryUpsertInput>(createInitialState())
const notice = ref<string | null>(null)

const activeCount = computed(() => categories.value.filter(category => category.isActive).length)
const totalProductCount = computed(() => categories.value.reduce((total, category) => total + category.productCount, 0))
const totalVariantCount = computed(() => categories.value.reduce((total, category) => total + category.variantCount, 0))

function createInitialState(): AdminCategoryUpsertInput {
  return {
    name: '',
    slug: '',
    sortOrder: categories.value.length,
    illustrationPath: '',
    isActive: true
  }
}

function openCreateModal() {
  editingCategory.value = null
  draft.value = createInitialState()
  notice.value = null
  modalOpen.value = true
}

function openEditModal(category: AdminCategoryListItem) {
  editingCategory.value = category
  draft.value = {
    name: category.name,
    slug: category.slug,
    sortOrder: category.sortOrder,
    illustrationPath: '',
    isActive: category.isActive
  }
  notice.value = null
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

async function handleSubmit() {
  if (editingCategory.value) {
    await updateCategory(editingCategory.value.id, draft.value)
    notice.value = 'Category updated.'
  }
  else {
    await createCategory(draft.value)
    notice.value = 'Category created.'
  }

  closeModal()
}

async function handleDeactivate(category: AdminCategoryListItem) {
  await deleteCategory(category.id)
  notice.value = 'Category deactivated.'
}
</script>

<template>
  <div class="space-y-4 sm:space-y-6">
    <AppPageHeader
      title="Categories"
      subtitle="Maintain catalog groupings and the variant volume under each one."
      :actions="[{ label: 'New category' }]"
      @action="openCreateModal"
    />

    <UAlert
      v-if="notice"
      color="success"
      variant="soft"
      title="Categories updated"
      :description="notice"
    />

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      title="Unable to manage categories"
      :description="error"
    />

    <section class="grid gap-3 border-y border-neutral-200 bg-white px-4 py-4 sm:grid-cols-3 sm:px-5">
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Active categories
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ activeCount }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Products
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ totalProductCount }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-neutral-500">
          Sellable variants
        </p>
        <p class="mt-1 text-lg font-semibold text-neutral-900">
          {{ totalVariantCount }}
        </p>
      </div>
    </section>

    <AppEmptyState
      v-if="loading && !initialized"
      title="Loading categories"
      description="Fetching current category data."
    />

    <AppEmptyState
      v-else-if="!loading && categories.length === 0"
      title="No categories yet"
      description="Create the first catalog grouping."
      action-label="New category"
      @action="openCreateModal"
    />

    <section v-else class="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
      <div
        v-for="category in categories"
        :key="category.id"
        class="touch-row px-4 py-4 sm:px-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-neutral-900">
                {{ category.name }}
              </p>
              <UBadge :color="category.isActive ? 'success' : 'neutral'" variant="soft">
                {{ category.isActive ? 'active' : 'inactive' }}
              </UBadge>
            </div>
            <p class="mt-1 text-sm text-neutral-500">
              /{{ category.slug }} · sort {{ category.sortOrder }}
            </p>
          </div>

          <div class="flex flex-wrap justify-end gap-2">
            <UButton class="touch-button" color="neutral" variant="soft" @click="openEditModal(category)">
              Edit
            </UButton>
            <UButton
              class="touch-button"
              color="error"
              variant="ghost"
              :loading="deletingId === category.id"
              @click="handleDeactivate(category)"
            >
              Deactivate
            </UButton>
          </div>
        </div>

        <div class="mt-3 flex items-center justify-between gap-4 text-sm text-neutral-600">
          <span>{{ category.productCount }} products</span>
          <span>{{ category.variantCount }} variants</span>
        </div>
      </div>
    </section>

    <UModal
      v-model:open="modalOpen"
      :title="editingCategory ? 'Edit category' : 'New category'"
      description="Keep catalog labels short, stable, and operational."
    >
      <template #body>
        <div class="p-5">
          <CategoryEditorForm
            v-model="draft"
            :submitting="saving"
            :submit-label="editingCategory ? 'Save category' : 'Create category'"
            @submit="handleSubmit"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
