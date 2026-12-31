<script setup lang="ts">
import { isAxiosError } from 'axios'
import { ref } from 'vue'

import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const email = ref('')
const password = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  if (isSubmitting.value) return
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await auth.login(email.value, password.value)
  } catch (error) {
    const message = isAxiosError(error) ? error.response?.data?.error : undefined
    errorMessage.value = message ?? 'Could not log in.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="mx-auto flex max-w-sm flex-col gap-4 p-4 pt-16">
    <h1 class="text-2xl font-semibold">Production Orders</h1>

    <form class="flex flex-col gap-3" @submit.prevent="handleSubmit">
      <label class="flex flex-col gap-1 text-sm">
        Email
        <input
          v-model="email"
          class="rounded border border-gray-300 px-3 py-2"
          type="email"
          autocomplete="username"
          required
        />
      </label>
      <label class="flex flex-col gap-1 text-sm">
        Password
        <input
          v-model="password"
          class="rounded border border-gray-300 px-3 py-2"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>
      <p v-if="errorMessage" role="alert" class="text-sm text-red-800">{{ errorMessage }}</p>
      <button
        type="submit"
        class="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white aria-disabled:opacity-50"
        :aria-disabled="isSubmitting"
      >
        {{ isSubmitting ? 'Logging in…' : 'Log in' }}
      </button>
    </form>
  </main>
</template>
