<script setup lang="ts">
interface HeaderAction {
  label: string
  to?: string
}

interface HeaderBreadcrumb {
  label: string
  to?: string
}

const props = defineProps<{
  title: string
  subtitle?: string
  actions?: HeaderAction[]
  breadcrumbs?: HeaderBreadcrumb[]
}>()

const emit = defineEmits<{
  action: [index: number]
}>()

const route = useRoute()

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  cart: 'Cart',
  catalog: 'Catalog',
  categories: 'Categories',
  checkout: 'Checkout',
  clients: 'Clients',
  farms: 'Farms',
  orders: 'Orders',
  products: 'Products',
  users: 'Users'
}

function formatSegment(segment: string) {
  return segment
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function isDetailSegment(segment: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(segment)
}

const resolvedBreadcrumbs = computed<HeaderBreadcrumb[]>(() => {
  if (props.breadcrumbs?.length) {
    return props.breadcrumbs
  }

  const segments = route.path.split('/').filter(Boolean)

  if (segments.length <= 1) {
    return []
  }

  const lastSegment = segments[segments.length - 1] || ''

  if (segments.length === 2 && !isDetailSegment(lastSegment)) {
    return []
  }

  let path = ''

  return segments.map((segment, index) => {
    path += `/${segment}`

    const isLast = index === segments.length - 1
    const label = isLast
      ? props.title
      : SEGMENT_LABELS[segment] ?? formatSegment(segment)

    const to = isLast
      ? undefined
      : path

    return {
      label,
      to
    }
  })
})
</script>

<template>
  <div class="mb-4 flex flex-col gap-3 sm:mb-6 sm:gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <nav v-if="resolvedBreadcrumbs.length" aria-label="Breadcrumb" class="mb-2">
        <ol class="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 sm:text-sm">
          <li
            v-for="(breadcrumb, index) in resolvedBreadcrumbs"
            :key="`${breadcrumb.label}-${index}`"
            class="inline-flex items-center gap-1.5"
          >
            <NuxtLink
              v-if="breadcrumb.to"
              :to="breadcrumb.to"
              class="transition-colors hover:text-neutral-900"
            >
              {{ breadcrumb.label }}
            </NuxtLink>
            <span
              v-else
              aria-current="page"
              class="font-medium text-neutral-700"
            >
              {{ breadcrumb.label }}
            </span>
            <UIcon
              v-if="index < resolvedBreadcrumbs.length - 1"
              name="i-lucide-chevron-right"
              class="size-3 text-neutral-400"
            />
          </li>
        </ol>
      </nav>

      <h1 class="text-xl font-semibold text-neutral-900 sm:text-2xl">
        {{ props.title }}
      </h1>
      <p v-if="props.subtitle" class="mt-1 text-sm text-neutral-600">
        {{ props.subtitle }}
      </p>
    </div>

    <div v-if="props.actions?.length" class="flex flex-col gap-2 sm:flex-row">
      <UButton
        v-for="(action, index) in props.actions"
        :key="action.label"
        class="touch-button w-full sm:w-auto"
        :to="action.to"
        color="primary"
        @click="!action.to && emit('action', index)"
      >
        {{ action.label }}
      </UButton>
    </div>
  </div>
</template>
