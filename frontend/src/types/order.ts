export const ORDER_STATUSES = ['Pending', 'In Progress', 'Completed'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface Order {
  id: number
  productName: string
  quantity: number
  status: OrderStatus
  dueDate: string
  priorityScore: number | null
  priorityReason: string | null
  isEstimate: boolean
}

export type NewOrder = Pick<Order, 'productName' | 'quantity' | 'dueDate'>

export interface Recommendation {
  orderId: number
  productName: string
  reason: string
}

export type StatusCounts = Record<OrderStatus, number>

export interface OrderPage {
  data: Order[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
    counts: StatusCounts
  }
}
