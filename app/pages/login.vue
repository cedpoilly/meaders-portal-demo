<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest'
})

const { demoMode } = useAppMode()
const { login } = useAuth()
const email = ref('buyer@acme.test')
const password = ref('prototype')
const error = ref('')

const submit = async () => {
  try {
    error.value = ''
    const user = await login(email.value, password.value)
    await navigateTo(user.role === 'internal_admin' ? '/admin' : '/catalog')
  }
  catch {
    error.value = 'Unable to sign in with the provided credentials.'
  }
}
</script>

<template>
  <div>
    <UCard class="shadow-sm">
      <div class="space-y-6">
        <div class="space-y-2 text-center">
          <p class="text-sm uppercase tracking-[0.2em] text-neutral-400">
            Meaders
          </p>
          <h1 class="text-2xl font-semibold text-neutral-900">
            Portal Sign In
          </h1>
          <p class="text-sm text-neutral-500">
            {{ demoMode ? 'Static demo access for customer and admin journeys.' : 'Prototype access for customer and admin journeys.' }}
          </p>
        </div>

        <UForm :state="{ email, password }" class="space-y-4" @submit.prevent="submit">
          <UFormField label="Email">
            <UInput v-model="email" type="email" class="touch-field w-full" />
          </UFormField>

          <UFormField label="Password">
            <UInput v-model="password" type="password" class="touch-field w-full" />
          </UFormField>

          <p v-if="error" class="text-sm text-error-600">
            {{ error }}
          </p>

          <UButton block class="touch-button" type="submit">
            Continue
          </UButton>
        </UForm>

        <div class="grid gap-2 md:grid-cols-2">
          <UButton block class="touch-button" color="neutral" variant="soft" @click="email = 'buyer@acme.test'; password = 'prototype'; submit()">
            Use customer demo
          </UButton>
          <UButton block class="touch-button" color="neutral" variant="soft" @click="email = 'admin@meaders.test'; password = 'prototype'; submit()">
            Use admin demo
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>
