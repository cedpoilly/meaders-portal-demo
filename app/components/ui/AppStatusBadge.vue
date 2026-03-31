<script setup lang="ts">
const props = defineProps<{
  kind: 'order' | 'payment' | 'erp'
  value: string
}>()

const tone = computed(() => {
  if (props.value === 'paid' || props.value === 'submitted' || props.value === 'exported') {
    return 'success'
  }

  if (props.value === 'failed' || props.value === 'cancelled' || props.value === 'deleted') {
    return 'error'
  }

  return 'warning'
})

const badgeClass = computed(() => {
  if (tone.value === 'success') {
    return 'border-emerald-300 bg-emerald-100 text-emerald-900'
  }

  if (tone.value === 'error') {
    return 'border-rose-300 bg-rose-100 text-rose-900'
  }

  return 'border-amber-300 bg-amber-100 text-amber-900'
})
</script>

<template>
  <span
    class="inline-flex items-center border px-2 py-1 text-xs font-medium capitalize"
    :class="badgeClass"
  >
    {{ value.replaceAll('_', ' ') }}
  </span>
</template>
