<script setup lang="ts">
import type { Order } from '@/types/order'

defineProps<{ orders: Order[] }>()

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
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200">
        <tr v-for="order in orders" :key="order.id">
          <td class="px-4 py-3">{{ order.id }}</td>
          <td class="px-4 py-3">{{ order.productName }}</td>
          <td class="px-4 py-3 text-right tabular-nums">{{ order.quantity }}</td>
          <td class="px-4 py-3">{{ order.status }}</td>
          <td class="px-4 py-3">{{ formatDate(order.dueDate) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
