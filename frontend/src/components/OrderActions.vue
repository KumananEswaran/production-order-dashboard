<script setup lang="ts">
import type { Order, OrderStatus } from '@/types/order'

interface StatusAction {
  label: string
  target: OrderStatus
}

const ACTIONS: Record<OrderStatus, StatusAction[]> = {
  Pending: [{ label: 'Start', target: 'In Progress' }],
  'In Progress': [
    { label: 'Pause', target: 'Pending' },
    { label: 'Complete', target: 'Completed' },
  ],
  Completed: [{ label: 'Reopen', target: 'In Progress' }],
}

const props = defineProps<{ order: Order; isBusy: boolean }>()
const emit = defineEmits<{ changeStatus: [status: OrderStatus] }>()

function handleClick(target: OrderStatus) {
  if (!props.isBusy) emit('changeStatus', target)
}
</script>

<template>
  <div class="flex gap-2">
    <button
      v-for="(action, index) in ACTIONS[order.status]"
      :key="index"
      type="button"
      class="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50 aria-disabled:opacity-50"
      :aria-label="`${action.label} order ${order.id}`"
      :aria-disabled="isBusy"
      @click="handleClick(action.target)"
    >
      {{ action.label }}
    </button>
  </div>
</template>
