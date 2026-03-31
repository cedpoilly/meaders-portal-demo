<script setup lang="ts">
const { user, initialized, refresh } = useAuth()

if (!initialized.value) {
  await refresh()
}

if (user.value?.role === 'internal_admin') {
  await navigateTo('/admin', { replace: true })
}
else if (user.value) {
  await navigateTo('/catalog', { replace: true })
}
else {
  await navigateTo('/login', { replace: true })
}
</script>

<template>
  <div />
</template>
