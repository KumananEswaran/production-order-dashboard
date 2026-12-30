import { defineStore } from 'pinia'
import { ref } from 'vue'

import { api } from '@/api'
import type { NewOrder, Order, OrderPage, OrderStatus } from '@/types/order'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const page = ref(1)
  const total = ref(0)
  const totalPages = ref(0)
  const statusFilter = ref<OrderStatus | ''>('')
  const isLoading = ref(false)
  const hasError = ref(false)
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
  }
})
