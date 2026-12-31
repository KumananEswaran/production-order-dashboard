<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import AiRecommendation from '@/components/AiRecommendation.vue'
import OrderForm from '@/components/OrderForm.vue'
import OrderPagination from '@/components/OrderPagination.vue'
import OrderTable from '@/components/OrderTable.vue'
import StatusFilter from '@/components/StatusFilter.vue'
import { useOrdersStore } from '@/stores/orders'
import type { OrderStatus } from '@/types/order'

const store = useOrdersStore()
const announcement = ref('')
const isFormOpen = ref(false)

const hasResults = computed(() => !store.isLoading && store.total > 0)

const statusMessage = computed(() => {
  if (store.isLoading) return 'Loading orders…'
  if (store.hasError) return ''
  if (store.total === 0) return 'No orders found.'
  return `${store.total} ${store.total === 1 ? 'order' : 'orders'}`
})

async function handleStatusChange(id: number, status: OrderStatus) {
  announcement.value = ''
  const isUpdated = await store.updateStatus(id, status)
  if (isUpdated) announcement.value = `Order ${id} is now ${status}.`
}

onMounted(store.loadOrders)
</script>

<template>
  <main class="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4">
    <div class="flex flex-wrap items-center gap-3">
      <h1 class="mr-auto text-xl">Orders</h1>
      <button
        type="button"
        class="btn btn-primary"
        :aria-expanded="isFormOpen"
        aria-controls="new-order"
        @click="isFormOpen = !isFormOpen"
      >
        {{ isFormOpen ? 'Close form' : 'New order' }}
      </button>
      <AiRecommendation />
    </div>

    <OrderForm v-show="isFormOpen" />

    <StatusFilter
      :selected="store.statusFilter"
      :counts="store.counts"
      @change="store.filterByStatus"
    />

    <p role="status" class="text-ink-2 text-sm" :class="{ 'sr-only': hasResults }">
      {{ statusMessage }}
    </p>
    <p aria-live="polite" class="sr-only">{{ announcement }}</p>
    <p v-if="store.updateError" role="alert" class="alert">{{ store.updateError }}</p>

    <div v-if="store.hasError" role="alert" class="alert flex flex-col items-start gap-3">
      <p>Could not load orders.</p>
      <button type="button" class="btn btn-secondary" @click="store.loadOrders">Try again</button>
    </div>

    <template v-else-if="store.orders.length">
      <OrderTable
        :orders="store.orders"
        :updating-id="store.updatingId"
        @change-status="handleStatusChange"
      />
      <OrderPagination
        v-if="store.totalPages > 1"
        :page="store.page"
        :total-pages="store.totalPages"
        @change="store.goToPage"
      />
    </template>
  </main>
</template>
