<script setup lang="ts">
defineProps<{
  columns: { key: string; label: string }[]
  rows: Record<string, unknown>[]
}>()
</script>

<template>
  <div class="overflow-x-auto border-y border-neutral-200 bg-white">
    <table class="min-w-full divide-y divide-neutral-200 text-sm">
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            class="px-4 py-4 text-left font-medium text-neutral-500"
          >
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-neutral-200">
        <tr
          v-for="(row, rowIndex) in rows"
          :key="rowIndex"
          class="touch-row transition-colors hover:bg-neutral-50"
        >
          <td
            v-for="column in columns"
            :key="column.key"
            class="px-4 py-4 align-top text-neutral-900"
          >
            <slot :name="`cell-${column.key}`" :row="row">
              {{ row[column.key] }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
