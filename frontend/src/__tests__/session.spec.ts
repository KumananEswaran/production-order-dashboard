import { flushPromises, mount } from '@vue/test-utils'
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { api } from '@/api'
import App from '@/App.vue'
import { accessToken } from '@/session'

function respond(config: InternalAxiosRequestConfig, status: number, data: object = {}) {
  const response = { config, status, data, statusText: '', headers: {} }
  if (status < 400) return Promise.resolve(response)
  return Promise.reject(new AxiosError('Failed', '', config, undefined, response))
}

describe('session', () => {
  beforeEach(() => {
    accessToken.value = null
  })

  it('shows the login form when there is no session', async () => {
    api.defaults.adapter = ((config) => respond(config, 401)) as AxiosAdapter

    const wrapper = mount(App, { global: { plugins: [createPinia()] } })
    await flushPromises()

    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
  })

  it('refreshes an expired token and retries the request', async () => {
    accessToken.value = 'expired'
    api.defaults.adapter = ((config) => {
      if (config.url === '/auth/refresh') return respond(config, 200, { accessToken: 'fresh' })
      const isFresh = config.headers.Authorization === 'Bearer fresh'
      return respond(config, isFresh ? 200 : 401, { ok: true })
    }) as AxiosAdapter

    const { data } = await api.get('/orders')

    expect(data).toEqual({ ok: true })
    expect(accessToken.value).toBe('fresh')
  })
})
