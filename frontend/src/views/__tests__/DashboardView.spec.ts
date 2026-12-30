import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import DashboardView from '../DashboardView.vue'

const get = vi.hoisted(() => vi.fn<(url: string, config: object) => Promise<object>>())

vi.mock('@/api', () => ({ api: { get } }))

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
  })

  it('renders the order list', async () => {
    get.mockResolvedValue(
      respondWith([
        {
          id: 7,
          productName: 'Steel Bracket',
          quantity: 500,
          status: 'Pending',
          dueDate: '2027-01-15',
        },
      ]),
    )

    const wrapper = await mountDashboard()

    const cells = wrapper.findAll('tbody td').map((cell) => cell.text())
    expect(cells).toEqual(['7', 'Steel Bracket', '500', 'Pending', '15 Jan 2027'])
  })

  it('requests the selected status', async () => {
    const wrapper = await mountDashboard()

    await wrapper.get('select').setValue('Completed')

    expect(get).toHaveBeenLastCalledWith('/orders', { params: { page: 1, status: 'Completed' } })
    expect(wrapper.text()).toContain('No orders found.')
  })

  it('shows an error and retries', async () => {
    get.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountDashboard()
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not load orders.')

    await wrapper.get('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
})
