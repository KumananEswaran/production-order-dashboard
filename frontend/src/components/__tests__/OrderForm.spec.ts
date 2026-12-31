import { flushPromises, mount } from '@vue/test-utils'
import { AxiosError, type AxiosResponse } from 'axios'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import OrderForm from '../OrderForm.vue'

const api = vi.hoisted(() => ({
  get: vi.fn<(url: string, config: object) => Promise<object>>(),
  post: vi.fn<(url: string, body: object) => Promise<object>>(),
}))

vi.mock('@/api', () => ({ api }))

const toast = vi.hoisted(() => ({
  success: vi.fn<(message: string, options?: { action: { onClick: () => void } }) => void>(),
  error: vi.fn<(message: string) => void>(),
}))

vi.mock('vue-sonner', () => ({ toast }))

async function submitOrder() {
  const wrapper = mount(OrderForm, { global: { plugins: [createPinia()] } })
  await wrapper.get('input[type="text"]').setValue('Gear Box')
  await wrapper.get('input[type="number"]').setValue('25')
  await wrapper.get('input[type="date"]').setValue('2027-03-01')
  await wrapper.get('form').trigger('submit')
  await flushPromises()
  return wrapper
}

describe('OrderForm', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    api.get.mockResolvedValue({ data: { data: [], meta: { total: 0, totalPages: 0 } } })
    api.post.mockResolvedValue({})
  })

  it('creates the order, reloads the list and clears the form', async () => {
    const wrapper = await submitOrder()

    expect(api.post).toHaveBeenCalledWith('/orders', {
      productName: 'Gear Box',
      quantity: 25,
      dueDate: '2027-03-01',
    })
    expect(api.get).toHaveBeenCalledOnce()
    expect(wrapper.get('input').element.value).toBe('')
    expect(toast.success).toHaveBeenCalledWith('Order created.')
  })

  it('shows the server message and keeps the values when creation fails', async () => {
    const response = { data: { error: 'dueDate must not be in the past' } } as AxiosResponse
    api.post.mockRejectedValue(new AxiosError('Bad Request', '400', undefined, undefined, response))

    const wrapper = await submitOrder()

    expect(wrapper.get('[role="alert"]').text()).toBe('dueDate must not be in the past')
    expect(wrapper.get('input').element.value).toBe('Gear Box')
    expect(api.get).not.toHaveBeenCalled()
  })
})
