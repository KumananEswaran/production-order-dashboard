<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'

import AiRecommendation from '@/components/AiRecommendation.vue'
import OrderForm from '@/components/OrderForm.vue'
import OrderPagination from '@/components/OrderPagination.vue'
import OrderSearch from '@/components/OrderSearch.vue'
import OrderTable from '@/components/OrderTable.vue'
import StatusFilter from '@/components/StatusFilter.vue'
import { useOrdersStore } from '@/stores/orders'
import type { OrderStatus } from '@/types/order'

const store = useOrdersStore()
const UNDO_WINDOW_MS = 8000

const isFormOpen = ref(false)
const listStart = ref<HTMLElement>()

const isCountHidden = computed(() => !store.isLoading && !store.searchTerm && store.total > 0)

const statusMessage = computed(() => {
  if (store.isLoading) return 'Loading orders…'
  if (store.hasError) return ''
  if (store.total === 0 && store.searchTerm) return `No orders match “${store.searchTerm}”.`
  if (store.total === 0) return 'No orders found.'
  return `${store.total} ${store.total === 1 ? 'order' : 'orders'}`
})

async function changeStatus(id: number, status: OrderStatus) {
  const isUpdated = await store.updateStatus(id, status)
  if (!isUpdated) toast.error(`Could not update order ${id}.`)
  return isUpdated
}

async function undoStatusChange(id: number, previous: OrderStatus) {
  if (!(await changeStatus(id, previous))) return
  toast.success(`Order ${id} is back to ${previous}.`)
  await store.loadOrders()
}

async function handleStatusChange(id: number, status: OrderStatus) {
  const previous = store.orders.find((order) => order.id === id)?.status
  if (!(await changeStatus(id, status)) || !previous) return

  toast.success(`Order ${id} is now ${status}.`, {
    duration: UNDO_WINDOW_MS,
    action: { label: 'Undo', onClick: () => undoStatusChange(id, previous) },
  })
}

async function handlePageChange(page: number) {
  await store.goToPage(page)
  listStart.value?.scrollIntoView?.({ block: 'start' })
  listStart.value?.focus({ preventScroll: true })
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

    <OrderSearch :term="store.searchTerm" @search="store.searchOrders" />

    <p role="status" class="text-ink-2 text-sm" :class="{ 'sr-only': isCountHidden }">
      {{ statusMessage }}
    </p>

    <div v-if="store.hasError" role="alert" class="alert flex flex-col items-start gap-3">
      <p>Could not load orders.</p>
      <button type="button" class="btn btn-secondary" @click="store.loadOrders">Try again</button>
    </div>

    <template v-else-if="store.orders.length">
      <div ref="listStart" tabindex="-1" class="scroll-mt-3">
        <OrderTable
          :orders="store.orders"
          :updating-id="store.updatingId"
          @change-status="handleStatusChange"
        />
      </div>
      <OrderPagination
        v-if="store.totalPages > 1"
        :page="store.page"
        :total-pages="store.totalPages"
        @change="handlePageChange"
      />
    </template>
  </main>
</template>
