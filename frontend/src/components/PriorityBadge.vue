<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ score: number | null; reason: string | null; isEstimate: boolean }>()

const priority = computed(() => {
  if (props.score === null) return null
  if (props.score >= 70) return { label: 'High', style: 'bg-danger-soft text-danger' }
  if (props.score >= 40) return { label: 'Medium', style: 'bg-warning-soft text-warning' }
  return { label: 'Low', style: 'bg-paper-2 text-ink-2' }
})
</script>

<template>
  <template v-if="priority">
    <span
      class="inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap"
      :class="priority.style"
    >
      {{ priority.label }} ({{ score }})
    </span>
    <span class="text-ink-2 mt-0.5 block max-w-md text-xs">
      {{ isEstimate ? 'Estimate' : `Workload: ${reason}` }}
    </span>
  </template>
  <span v-else class="text-ink-2">None</span>
</template>
