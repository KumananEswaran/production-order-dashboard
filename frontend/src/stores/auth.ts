import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { api, refreshSession } from '@/api'
import { accessToken } from '@/session'

export const useAuthStore = defineStore('auth', () => {
  const isRestoring = ref(true)
  const isSignedIn = computed(() => accessToken.value !== null)

  async function restoreSession() {
    await refreshSession().catch(() => {})
    isRestoring.value = false
  }

  async function login(email: string, password: string) {
    const { data } = await api.post<{ accessToken: string }>('/auth/login', { email, password })
    accessToken.value = data.accessToken
  }

  async function logout() {
    await api.post('/auth/logout')
    accessToken.value = null
  }

  return { isRestoring, isSignedIn, restoreSession, login, logout }
})
