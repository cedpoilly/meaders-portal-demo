<script setup lang="ts">
const route = useRoute()
const { demoMode } = useAppMode()
const { user, logout } = useAuth()
const mobileNavOpen = ref(false)

const navigationItems = [
  { label: 'Overview', to: '/admin', exact: true },
  { label: 'Orders', to: '/admin/orders' },
  { label: 'Products', to: '/admin/products' },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Farms', to: '/admin/farms' },
  { label: 'Clients', to: '/admin/clients' },
  { label: 'Users', to: '/admin/users' }
] as const

const currentSectionLabel = computed(() => {
  const match = navigationItems.find(item => isActiveLink(item))
  return match?.label || 'Admin'
})

function isActiveLink(item: { to: string, exact?: boolean }) {
  if (item.exact) {
    return route.path === item.to
  }

  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

function closeMobileNav() {
  mobileNavOpen.value = false
}

watch(() => route.fullPath, () => {
  mobileNavOpen.value = false
})
</script>

<template>
  <div class="min-h-screen bg-neutral-100">
    <div class="grid min-h-screen grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside class="hidden border-r border-neutral-200 bg-white lg:block">
        <div class="flex h-full flex-col p-4">
          <div class="mb-8">
            <p class="text-xs uppercase tracking-wide text-neutral-400">
              Meaders
            </p>
            <div class="mt-1 flex items-center gap-2">
              <p class="text-lg font-semibold text-neutral-900">
                Admin Portal
              </p>
              <UBadge v-if="demoMode" color="primary" variant="soft">
                Demo
              </UBadge>
            </div>
          </div>

          <nav aria-label="Admin navigation" class="space-y-2">
            <NuxtLink
              v-for="item in navigationItems"
              :key="item.to"
              :to="item.to"
              class="block rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              :class="isActiveLink(item)
                ? 'bg-primary/10 text-primary-700'
                : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>

          <div class="mt-auto space-y-2 border-t border-neutral-200 pt-4">
            <p v-if="user" class="text-sm text-neutral-500">
              {{ user.fullName }}
            </p>
            <UButton block class="touch-button" color="neutral" variant="soft" @click="logout()">
              Sign out
            </UButton>
          </div>
        </div>
      </aside>

      <div class="min-w-0">
        <header class="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur lg:hidden">
          <div class="flex items-center justify-between gap-3 px-4 py-3">
            <div class="min-w-0">
              <p class="text-xs uppercase tracking-[0.18em] text-neutral-500">
                Meaders
              </p>
              <div class="mt-1 flex items-center gap-2">
                <p class="truncate text-base font-semibold text-neutral-900">
                  {{ currentSectionLabel }}
                </p>
                <UBadge v-if="demoMode" color="primary" variant="soft">
                  Demo
                </UBadge>
              </div>
            </div>

            <UButton
              class="touch-icon-button"
              icon="i-lucide-menu"
              color="neutral"
              variant="ghost"
              aria-label="Open admin navigation"
              @click="mobileNavOpen = true"
            />
          </div>
        </header>

        <USlideover
          v-model:open="mobileNavOpen"
          side="right"
          title="Admin navigation"
          description="Switch between operational areas."
          class="lg:hidden"
        >
          <template #body>
            <div class="flex h-full flex-col gap-6 p-5">
              <div v-if="user" class="space-y-1">
                <p class="text-xs uppercase tracking-wide text-neutral-500">
                  Signed in as
                </p>
                <p class="text-base font-semibold text-neutral-900">
                  {{ user.fullName }}
                </p>
              </div>

              <nav aria-label="Admin navigation" class="border-y border-neutral-200">
                <NuxtLink
                  v-for="item in navigationItems"
                  :key="item.to"
                  :to="item.to"
                  class="block border-b border-neutral-200 py-4 text-base font-medium transition-colors last:border-b-0"
                  :class="isActiveLink(item)
                    ? 'text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-900'"
                  @click="closeMobileNav"
                >
                  {{ item.label }}
                </NuxtLink>
              </nav>

              <div class="mt-auto border-t border-neutral-200 pt-4">
                <UButton block class="touch-button" color="neutral" variant="ghost" @click="logout(); closeMobileNav()">
                  Sign out
                </UButton>
              </div>
            </div>
          </template>
        </USlideover>

        <main class="p-4 sm:p-6 lg:p-8">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>
