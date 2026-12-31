<script setup lang="ts">
import OrderActions from '@/components/OrderActions.vue'
import PriorityBadge from '@/components/PriorityBadge.vue'
import type { Order, OrderStatus } from '@/types/order'

defineProps<{ orders: Order[]; updatingId: number | null }>()
const emit = defineEmits<{ changeStatus: [id: number, status: OrderStatus] }>()

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

function formatDate(date: string) {
  return dateFormat.format(new Date(date))
}
</script>

<template>
  <div
    class="overflow-x-auto rounded-lg border border-gray-200"
    role="region"
    aria-label="Production orders"
    tabindex="0"
  >
    <table class="w-full text-left text-sm whitespace-nowrap">
      <caption class="sr-only">
        Production orders, newest first
      </caption>
      <thead class="bg-gray-50 text-gray-700">
        <tr>
          <th scope="col" class="px-4 py-3">Order ID</th>
          <th scope="col" class="px-4 py-3">Product Name</th>
          <th scope="col" class="px-4 py-3 text-right">Quantity</th>
          <th scope="col" class="px-4 py-3">Status</th>
          <th scope="col" class="px-4 py-3">Due Date</th>
          <th scope="col" class="px-4 py-3">Priority</th>
          <th scope="col" class="px-4 py-3">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200">
        <tr v-for="order in orders" :key="order.id">
          <td class="px-4 py-3">{{ order.id }}</td>
          <td class="px-4 py-3">{{ order.productName }}</td>
          <td class="px-4 py-3 text-right tabular-nums">{{ order.quantity }}</td>
          <td class="px-4 py-3">{{ order.status }}</td>
          <td class="px-4 py-3">{{ formatDate(order.dueDate) }}</td>
          <td class="px-4 py-3">
            <PriorityBadge
              :score="order.priorityScore"
              :reason="order.priorityReason"
              :is-estimate="order.isEstimate"
            />
          </td>
          <td class="px-4 py-3">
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
