<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  actionLabel?: string
  actionTo?: string
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="border border-dashed border-neutral-300 bg-white/70 px-6 py-10 text-center">
    <div class="space-y-2">
      <h2 class="text-lg font-medium text-neutral-900">
        {{ title }}
      </h2>
      <p v-if="description" class="text-sm text-neutral-500">
        {{ description }}
      </p>
      <UButton
        v-if="actionLabel"
        class="touch-button mt-2"
        color="primary"
        :to="actionTo"
        @click="!actionTo && emit('action')"
      >
        {{ actionLabel }}
      </UButton>
      <slot />
    </div>
  </div>
</template>
