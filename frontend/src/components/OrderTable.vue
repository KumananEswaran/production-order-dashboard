<script setup lang="ts">
import DueDate from '@/components/DueDate.vue'
import OrderActions from '@/components/OrderActions.vue'
import PriorityBadge from '@/components/PriorityBadge.vue'
import type { Order, OrderStatus } from '@/types/order'

defineProps<{ orders: Order[]; updatingId: number | null }>()
const emit = defineEmits<{ changeStatus: [id: number, status: OrderStatus] }>()

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-paper-2 text-ink-2',
  'In Progress': 'bg-accent-soft text-accent-hover',
  Completed: 'bg-success-soft text-success',
}
</script>

<template>
  <div class="orders panel @container" role="region" aria-label="Production orders" tabindex="0">
    <table role="table">
      <caption class="sr-only">
        Production orders, soonest due first, completed last
      </caption>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Order ID</th>
          <th role="columnheader" scope="col">Product Name</th>
          <th role="columnheader" scope="col" class="text-right">Quantity</th>
          <th role="columnheader" scope="col">Status</th>
          <th role="columnheader" scope="col">Due Date</th>
          <th role="columnheader" scope="col">Priority</th>
          <th role="columnheader" scope="col">Actions</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="order in orders" :key="order.id" role="row">
          <td role="cell" data-label="Order ID" class="id text-ink-2 font-mono">{{ order.id }}</td>
          <td role="cell" data-label="Product Name" class="name font-medium">
            {{ order.productName }}
          </td>
          <td
            role="cell"
            :data-unit="order.quantity === 1 ? 'unit' : 'units'"
            data-label="Quantity"
            class="quantity font-mono @min-[46rem]:text-right"
          >
            {{ order.quantity }}
          </td>
          <td role="cell" data-label="Status" class="status">
            <span
              class="inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap"
              :class="STATUS_STYLES[order.status]"
            >
              {{ order.status }}
            </span>
          </td>
          <td role="cell" data-label="Due Date" class="due">
            <DueDate :date="order.dueDate" :is-done="order.status === 'Completed'" />
          </td>
          <td
            role="cell"
            data-label="Priority"
            class="wide priority"
            :data-empty="order.priorityScore === null || undefined"
          >
            <PriorityBadge
              :score="order.priorityScore"
              :reason="order.priorityReason"
              :is-estimate="order.isEstimate"
            />
          </td>
          <td role="cell" data-label="Actions" class="wide actions">
            <OrderActions
              :order="order"
              :is-busy="updatingId !== null"
              @change-status="(status) => emit('changeStatus', order.id, status)"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
