<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ score: number | null; reason: string | null; isEstimate: boolean }>()

const priority = computed(() => {
  if (props.score === null) return null
  if (props.score >= 70) return { label: 'High', style: 'bg-red-100 text-red-800' }
  if (props.score >= 40) return { label: 'Medium', style: 'bg-amber-100 text-amber-800' }
  return { label: 'Low', style: 'bg-gray-100 text-gray-700' }
})
</script>

<template>
  <template v-if="priority">
    <span class="rounded-full px-2 py-1 text-xs font-medium" :class="priority.style">
      {{ priority.label }} ({{ score }})
    </span>
    <span class="mt-1 block max-w-56 text-xs whitespace-normal text-gray-600">
      {{ isEstimate ? 'Estimate' : reason }}
    </span>
  </template>
  <span v-else class="text-gray-500">None</span>
</template>
