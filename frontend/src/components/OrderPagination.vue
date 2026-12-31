<script setup lang="ts">
const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ change: [page: number] }>()

function goTo(page: number) {
  if (page >= 1 && page <= props.totalPages) emit('change', page)
}
</script>

<template>
  <nav class="flex items-center justify-between gap-4" aria-label="Pagination">
    <button
      type="button"
      class="btn btn-secondary"
      :aria-disabled="page <= 1"
      @click="goTo(page - 1)"
    >
      Previous
    </button>
    <span class="text-ink-2 text-sm tabular-nums">Page {{ page }} of {{ totalPages }}</span>
    <button
      type="button"
      class="btn btn-secondary"
      :aria-disabled="page >= totalPages"
      @click="goTo(page + 1)"
    >
      Next
    </button>
  </nav>
</template>
