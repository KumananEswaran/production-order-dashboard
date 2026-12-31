<script setup lang="ts">
import { computed } from 'vue'

import { ORDER_STATUSES, type OrderStatus, type StatusCounts } from '@/types/order'

const props = defineProps<{ selected: OrderStatus | ''; counts?: StatusCounts }>()
const emit = defineEmits<{ change: [status: OrderStatus | ''] }>()

const options = [
  { value: '', label: 'All' },
  ...ORDER_STATUSES.map((status) => ({ value: status, label: status })),
] as const

const total = computed(
  () => props.counts && Object.values(props.counts).reduce((sum, count) => sum + count, 0),
)
</script>

<template>
  <fieldset class="grid grid-cols-2 gap-2 sm:grid-cols-4">
    <legend class="sr-only">Filter by status</legend>
    <label
      v-for="option in options"
      :key="option.label"
      class="panel hover:bg-paper-2 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-accent flex cursor-pointer items-center justify-between gap-2 px-3 py-2 has-focus-visible:outline-2"
    >
      <input
        type="radio"
        name="status"
        class="sr-only"
        :value="option.value"
        :checked="selected === option.value"
        @change="emit('change', option.value)"
      />
      <span class="text-ink-2 text-xs font-medium tracking-wide whitespace-nowrap uppercase">
        {{ option.label }}
      </span>
      <span class="font-mono text-xl font-semibold tabular-nums">
        {{ option.value ? counts?.[option.value] : total }}
      </span>
    </label>
  </fieldset>
</template>
