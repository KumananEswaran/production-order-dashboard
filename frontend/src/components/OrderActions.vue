<script setup lang="ts">
import type { Order, OrderStatus } from '@/types/order'

interface StatusAction {
  label: string
  target: OrderStatus
  isForward?: boolean
}

const ACTIONS: Record<OrderStatus, StatusAction[]> = {
  Pending: [{ label: 'Start', target: 'In Progress', isForward: true }],
  'In Progress': [
    { label: 'Pause', target: 'Pending' },
    { label: 'Complete', target: 'Completed', isForward: true },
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
  <div class="flex flex-wrap gap-2 @min-[46rem]:flex-nowrap">
    <button
      v-for="(action, index) in ACTIONS[order.status]"
      :key="index"
      type="button"
      class="btn flex-1 @min-[30rem]:flex-none"
      :class="action.isForward ? 'btn-tinted' : 'btn-secondary'"
      :aria-label="`${action.label} order ${order.id}`"
      :aria-disabled="isBusy"
      @click="handleClick(action.target)"
    >
      {{ action.label }}
    </button>
  </div>
</template>
