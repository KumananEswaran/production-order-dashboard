import axios, { type InternalAxiosRequestConfig } from 'axios'

import { accessToken } from '@/session'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

type RetriableRequest = InternalAxiosRequestConfig & { hasRetried?: boolean }

let pendingRefresh: Promise<void> | null = null

export function refreshSession(): Promise<void> {
  pendingRefresh ??= api
    .post<{ accessToken: string }>('/auth/refresh')
    .then(({ data }) => {
      accessToken.value = data.accessToken
    })
    .catch((error) => {
      accessToken.value = null
      throw error
    })
    .finally(() => {
      pendingRefresh = null
    })

  return pendingRefresh
}

api.interceptors.request.use((config) => {
  if (accessToken.value) config.headers.Authorization = `Bearer ${accessToken.value}`
  return config
})

api.interceptors.response.use(undefined, async (error) => {
  const request: RetriableRequest | undefined = error.config
  const isAuthRequest = request?.url?.startsWith('/auth/')

  if (error.response?.status !== 401 || !request || request.hasRetried || isAuthRequest) {
    throw error
  }

  request.hasRetried = true
  await refreshSession()
  return api(request)
})
