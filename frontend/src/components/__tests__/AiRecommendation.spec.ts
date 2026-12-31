import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AiRecommendation from '../AiRecommendation.vue'

const post = vi.hoisted(() => vi.fn<(url: string) => Promise<object>>())

vi.mock('@/api', () => ({ api: { post } }))

async function askForRecommendation() {
  const wrapper = mount(AiRecommendation)
  await wrapper.get('button').trigger('click')
  await flushPromises()
  return wrapper
}

describe('AiRecommendation', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('lists the recommended orders', async () => {
    const item = { orderId: 2, productName: 'Hydraulic Pump', reason: 'Due soon' }
    post.mockResolvedValue({ data: { recommendations: [item] } })

    const wrapper = await askForRecommendation()

    expect(post).toHaveBeenCalledWith('/orders/recommendation')
    expect(wrapper.get('li').text()).toBe('Order 2, Hydraulic Pump: Due soon')
  })

  it('shows a message when the request fails', async () => {
    post.mockRejectedValue(new Error('offline'))

    const wrapper = await askForRecommendation()

    expect(wrapper.get('[role="alert"]').text()).toContain('unavailable')
  })
})
