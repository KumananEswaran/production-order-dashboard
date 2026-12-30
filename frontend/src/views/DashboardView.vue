<script setup lang="ts">
import { computed, onMounted } from 'vue'

import OrderForm from '@/components/OrderForm.vue'
import OrderPagination from '@/components/OrderPagination.vue'
import OrderTable from '@/components/OrderTable.vue'
import { useOrdersStore } from '@/stores/orders'
import { ORDER_STATUSES, type OrderStatus } from '@/types/order'

const store = useOrdersStore()

const statusMessage = computed(() => {
  if (store.isLoading) return 'Loading orders…'
  if (store.hasError) return ''
  if (store.total === 0) return 'No orders found.'
  return `${store.total} ${store.total === 1 ? 'order' : 'orders'}`
})

function handleFilter(event: Event) {
  store.filterByStatus((event.target as HTMLSelectElement).value as OrderStatus | '')
}

onMounted(store.loadOrders)
</script>

<template>
  <main class="mx-auto flex max-w-5xl flex-col gap-4 p-4">
    <h1 class="text-2xl font-semibold">Production Orders</h1>

    <OrderForm />

    <label class="flex items-center gap-2 text-sm">
      Status
      <select
        class="rounded border border-gray-300 px-2 py-2"
        :value="store.statusFilter"
        @change="handleFilter"
      >
        <option value="">All</option>
        <option v-for="status in ORDER_STATUSES" :key="status">{{ status }}</option>
      </select>
    </label>

    <p role="status" class="text-sm text-gray-600">{{ statusMessage }}</p>

    <div v-if="store.hasError" role="alert" class="rounded border border-red-300 bg-red-50 p-4">
      <p class="text-red-800">Could not load orders.</p>
      <button type="button" class="mt-2 text-sm underline" @click="store.loadOrders">
        Try again
      </button>
    </div>

    <template v-else-if="store.orders.length">
      <OrderTable :orders="store.orders" />
      <OrderPagination
        v-if="store.totalPages > 1"
        :page="store.page"
        :total-pages="store.totalPages"
        @change="store.goToPage"
      />
    </template>
  </main>
</template>
