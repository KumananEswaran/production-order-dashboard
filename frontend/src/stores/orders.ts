import { defineStore } from 'pinia'
import { ref } from 'vue'

import { api } from '@/api'
import type { NewOrder, Order, OrderPage, OrderStatus, StatusCounts } from '@/types/order'

const AI_SCORE_DELAY_MS = 6000

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(0)
  const counts = ref<StatusCounts>()
  const statusFilter = ref<OrderStatus | ''>('')
  const isLoading = ref(false)
  const hasError = ref(false)
  const updatingId = ref<number | null>(null)
  const searchTerm = ref('')
  let latestRequest = 0

  async function loadOrders() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const params = {
        page: page.value,
        status: statusFilter.value || undefined,
        search: searchTerm.value || undefined,
      }
      const { data } = await api.get<OrderPage>('/orders', { params })
      if (request !== latestRequest) return

      orders.value = data.data
      total.value = data.meta.total
      totalPages.value = data.meta.totalPages
      counts.value = data.meta.counts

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

  function searchOrders(term: string) {
    searchTerm.value = term
    return goToPage(1)
  }

  async function createOrder(order: NewOrder) {
    await api.post('/orders', order)
    searchTerm.value = ''
    await filterByStatus('')
    setTimeout(loadOrders, AI_SCORE_DELAY_MS)
  }

  function moveCount(from: OrderStatus | undefined, to: OrderStatus) {
    if (!counts.value || !from) return
    counts.value[from] -= 1
    counts.value[to] += 1
  }

  async function updateStatus(id: number, status: OrderStatus) {
    if (updatingId.value !== null) return false
    updatingId.value = id

    try {
      const { data } = await api.patch<Order>(`/orders/${id}`, { status })
      moveCount(orders.value.find((order) => order.id === id)?.status, data.status)
      orders.value = orders.value.map((order) => (order.id === id ? data : order))
      if (statusFilter.value) await loadOrders()
      return true
    } catch {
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
    counts,
    statusFilter,
    searchTerm,
    searchOrders,
    isLoading,
    hasError,
    loadOrders,
    goToPage,
    filterByStatus,
    createOrder,
    updatingId,
    updateStatus,
  }
})
