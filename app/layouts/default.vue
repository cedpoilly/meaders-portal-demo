<script setup lang="ts">
const route = useRoute()
const { demoMode } = useAppMode()
const { user, logout } = useAuth()
const { initialized, refresh, lineItemCount } = useCart()
const mobileNavOpen = ref(false)

const navigationItems = [
  { label: 'Catalog', to: '/catalog' },
  { label: 'Orders', to: '/orders' }
] as const

watch(() => user.value?.id, async (userId) => {
  if (!userId || initialized.value) {
    return
  }

  try {
    await refresh()
  }
  catch {
    // The cart can remain empty if the session is not ready yet.
  }
}, { immediate: true })

const cartLabel = computed(() => lineItemCount.value > 99 ? '99+' : String(lineItemCount.value))
const cartAriaLabel = computed(() => {
  const count = lineItemCount.value
  const suffix = count === 1 ? 'item' : 'items'
  return `View cart, ${count} ${suffix}`
})
const cartButtonVariant = computed(() => isActiveLink('/cart') ? 'solid' : 'soft')

function isActiveLink(target: string) {
  return route.path === target || route.path.startsWith(`${target}/`)
}

function closeMobileNav() {
  mobileNavOpen.value = false
}

watch(() => route.fullPath, () => {
  mobileNavOpen.value = false
})
</script>

<template>
  <div class="min-h-screen bg-neutral-50">
    <header class="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:py-4">
        <div class="flex min-w-0 items-center gap-6">
          <div class="flex min-w-0 items-center gap-2">
            <NuxtLink class="truncate text-base font-semibold text-neutral-900 sm:text-lg" to="/catalog">
              Meaders Portal
            </NuxtLink>
            <UBadge v-if="demoMode" color="primary" variant="soft">
              Demo
            </UBadge>
          </div>
          <nav class="hidden gap-4 text-sm text-neutral-600 md:flex">
            <NuxtLink
              v-for="item in navigationItems"
              :key="item.to"
              :to="item.to"
              class="transition-colors"
              :class="isActiveLink(item.to) ? 'text-neutral-900' : 'hover:text-neutral-900'"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>
        </div>

        <div class="hidden items-center gap-3 md:flex">
          <UChip
            :show="lineItemCount > 0"
            :text="cartLabel"
            color="primary"
            size="lg"
            inset
          >
            <UButton
              class="touch-button"
              icon="i-lucide-shopping-cart"
              color="primary"
              :variant="cartButtonVariant"
              to="/cart"
              :aria-label="cartAriaLabel"
            >
              Cart
            </UButton>
          </UChip>

          <span v-if="user" class="text-sm text-neutral-500">
            {{ user.fullName }}
          </span>
          <UButton class="touch-button" color="neutral" variant="soft" @click="logout()">
            Sign out
          </UButton>
        </div>

        <div class="flex items-center gap-2 md:hidden">
          <UChip
            :show="lineItemCount > 0"
            :text="cartLabel"
            color="primary"
            inset
          >
            <UButton
              class="touch-icon-button"
              icon="i-lucide-shopping-cart"
              color="primary"
              :variant="cartButtonVariant"
              to="/cart"
              square
              :aria-label="cartAriaLabel"
            />
          </UChip>

          <UButton
            class="touch-icon-button"
            icon="i-lucide-menu"
            color="neutral"
            variant="ghost"
            aria-label="Open site navigation"
            @click="mobileNavOpen = true"
          />
        </div>
      </div>
    </header>

    <USlideover
      v-model:open="mobileNavOpen"
      side="right"
      title="Navigation"
      description="Switch between ordering screens."
      class="md:hidden"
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

          <UChip
            :show="lineItemCount > 0"
            :text="cartLabel"
            color="primary"
            inset
          >
            <UButton
              block
              class="touch-button"
              icon="i-lucide-shopping-cart"
              color="primary"
              :variant="cartButtonVariant"
              to="/cart"
              :aria-label="cartAriaLabel"
              @click="closeMobileNav"
            >
              Cart
            </UButton>
          </UChip>

          <nav aria-label="Main navigation" class="border-y border-neutral-200">
            <NuxtLink
              v-for="item in navigationItems"
              :key="item.to"
              :to="item.to"
              class="block border-b border-neutral-200 py-4 text-base font-medium transition-colors last:border-b-0"
              :class="isActiveLink(item.to)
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

    <main class="mx-auto max-w-6xl px-4 py-6">
      <slot />
    </main>
  </div>
</template>
