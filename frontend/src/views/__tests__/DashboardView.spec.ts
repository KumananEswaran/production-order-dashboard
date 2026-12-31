import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import DashboardView from '../DashboardView.vue'

const { get, patch } = vi.hoisted(() => ({
  get: vi.fn<(url: string, config: object) => Promise<object>>(),
  patch: vi.fn<(url: string, body: object) => Promise<object>>(),
}))

vi.mock('@/api', () => ({ api: { get, patch } }))

const toast = vi.hoisted(() => ({
  success: vi.fn<(message: string, options?: { action: { onClick: () => void } }) => void>(),
  error: vi.fn<(message: string) => void>(),
}))

vi.mock('vue-sonner', () => ({ toast }))

const pendingOrder = {
  id: 7,
  productName: 'Steel Bracket',
  quantity: 500,
  status: 'Pending',
  dueDate: '2027-01-15',
  priorityScore: 55,
  priorityReason: 'Simple part',
  isEstimate: false,
}

function respondWith(data: object[]) {
  const meta = { page: 1, limit: 20, total: data.length, totalPages: data.length ? 1 : 0 }
  return { data: { data, meta } }
}

async function mountDashboard() {
  const wrapper = mount(DashboardView, { global: { plugins: [createPinia()] } })
  await flushPromises()
  return wrapper
}

describe('DashboardView', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    get.mockResolvedValue(respondWith([]))
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-31T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('marks an open order past its due date as overdue', async () => {
    get.mockResolvedValue(respondWith([{ ...pendingOrder, dueDate: '2026-12-30' }]))

    const wrapper = await mountDashboard()

    expect(wrapper.get('tbody').text()).toContain('Overdue')
  })

  it('renders the order list', async () => {
    get.mockResolvedValue(respondWith([pendingOrder]))

    const wrapper = await mountDashboard()

    const cells = wrapper.findAll('tbody td').map((cell) => cell.text().replace(/\s+/g, ' '))
    expect(cells).toEqual([
      '7',
      'Steel Bracket',
      '500',
      'Pending',
      '15 Jan 2027in 15 days',
      'Medium (55) Workload: Simple part',
      'Start',
    ])
  })

  it('requests the selected status', async () => {
    const wrapper = await mountDashboard()

    await wrapper.get('input[value="Completed"]').setValue()

    expect(get).toHaveBeenLastCalledWith('/orders', { params: { page: 1, status: 'Completed' } })
    expect(wrapper.text()).toContain('No orders found.')
  })

  it('searches after the user stops typing', async () => {
    const wrapper = await mountDashboard()
    vi.useFakeTimers()

    await wrapper.get('input[type="search"]').setValue('pump')
    expect(get).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(300)

    expect(get).toHaveBeenLastCalledWith('/orders', { params: { page: 1, search: 'pump' } })
    expect(wrapper.text()).toContain('No orders match “pump”.')
  })

  it('returns to the top of the list when the page changes', async () => {
    const meta = { page: 1, limit: 20, total: 21, totalPages: 2 }
    get.mockResolvedValue({ data: { data: [pendingOrder], meta } })
    const scrollIntoView = vi.fn<() => void>()
    Element.prototype.scrollIntoView = scrollIntoView
    const wrapper = await mountDashboard()

    await wrapper.get('nav button:last-child').trigger('click')
    await flushPromises()

    expect(get).toHaveBeenLastCalledWith('/orders', { params: { page: 2 } })
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })

  it('shows an error and retries', async () => {
    get.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountDashboard()
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not load orders.')

    await wrapper.get('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('updates the status when an action is clicked', async () => {
    get.mockResolvedValue(respondWith([pendingOrder]))
    patch.mockResolvedValue({ data: { ...pendingOrder, status: 'In Progress' } })
    const wrapper = await mountDashboard()

    await wrapper.get('tbody button').trigger('click')
    await flushPromises()

    expect(patch).toHaveBeenCalledWith('/orders/7', { status: 'In Progress' })
    expect(wrapper.findAll('tbody button').map((button) => button.text())).toEqual([
      'Pause',
      'Complete',
    ])
    expect(toast.success).toHaveBeenCalledWith('Order 7 is now In Progress.', expect.anything())
  })

  it('restores the previous status when Undo is chosen', async () => {
    get.mockResolvedValue(respondWith([pendingOrder]))
    patch.mockResolvedValue({ data: { ...pendingOrder, status: 'In Progress' } })
    const wrapper = await mountDashboard()
    await wrapper.get('tbody button').trigger('click')
    await flushPromises()

    toast.success.mock.calls[0]?.[1]?.action.onClick()
    await flushPromises()

    expect(patch).toHaveBeenLastCalledWith('/orders/7', { status: 'Pending' })
  })

  it('keeps the status and shows a message when the update fails', async () => {
    get.mockResolvedValue(respondWith([pendingOrder]))
    patch.mockRejectedValue(new Error('offline'))
    const wrapper = await mountDashboard()

    await wrapper.get('tbody button').trigger('click')
    await flushPromises()

    expect(toast.error).toHaveBeenCalledWith('Could not update order 7.')
    expect(wrapper.get('tbody button').text()).toBe('Start')
  })
})
