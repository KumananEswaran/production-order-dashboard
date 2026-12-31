import { defineStore } from 'pinia'
import { ref } from 'vue'

import { api } from '@/api'
import type { NewOrder, Order, OrderPage, OrderStatus } from '@/types/order'

const AI_SCORE_DELAY_MS = 6000

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(0)
  const statusFilter = ref<OrderStatus | ''>('')
  const isLoading = ref(false)
  const hasError = ref(false)
  const updatingId = ref<number | null>(null)
  const updateError = ref('')
  let latestRequest = 0

  async function loadOrders() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const params = { page: page.value, status: statusFilter.value || undefined }
      const { data } = await api.get<OrderPage>('/orders', { params })
      if (request !== latestRequest) return

      orders.value = data.data
      total.value = data.meta.total
      totalPages.value = data.meta.totalPages

      if (totalPages.value && page.value > totalPages.value) await goToPage(totalPages.value)
    } catch {
      if (request === latestRequest) hasError.value = true
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  function goToPage(nextPage: number) {
    page.value = nextPage
    return loadOrders()
  }

  function filterByStatus(status: OrderStatus | '') {
    statusFilter.value = status
    return goToPage(1)
  }

  async function createOrder(order: NewOrder) {
    await api.post('/orders', order)
    await filterByStatus('')
    setTimeout(loadOrders, AI_SCORE_DELAY_MS)
  }

  async function updateStatus(id: number, status: OrderStatus) {
    if (updatingId.value !== null) return false
    updatingId.value = id
    updateError.value = ''

    try {
      const { data } = await api.patch<Order>(`/orders/${id}`, { status })
      orders.value = orders.value.map((order) => (order.id === id ? data : order))
      if (statusFilter.value) await loadOrders()
      return true
    } catch {
      updateError.value = `Could not update order ${id}.`
      return false
    } finally {
      updatingId.value = null
    }
  }

  return {
    orders,
    page,
    total,
    totalPages,
    statusFilter,
    isLoading,
    hasError,
    loadOrders,
    goToPage,
    filterByStatus,
    createOrder,
    updatingId,
    updateError,
    updateStatus,
  }
})
