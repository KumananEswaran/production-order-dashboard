<script setup lang="ts">
import { isAxiosError } from 'axios'
import { ref } from 'vue'

import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const email = ref('')
const password = ref('')
const isPasswordShown = ref(false)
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
  <main class="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-4">
    <header class="flex flex-col gap-2 text-center">
      <h1 class="text-3xl">Production Orders</h1>
      <p class="text-ink-2 text-sm">Log in to track orders and due dates.</p>
    </header>

    <form class="panel flex flex-col gap-4 p-6 shadow-2xl" @submit.prevent="handleSubmit">
      <label class="field-label">
        Email
        <input v-model="email" class="field" type="email" autocomplete="username" required />
      </label>
      <div class="field-label">
        <label for="password">Password</label>
        <div class="flex gap-2">
          <input
            id="password"
            v-model="password"
            class="field"
            :type="isPasswordShown ? 'text' : 'password'"
            autocomplete="current-password"
            required
          />
          <button
            type="button"
            class="btn btn-secondary"
            :aria-label="isPasswordShown ? 'Hide password' : 'Show password'"
            @click="isPasswordShown = !isPasswordShown"
          >
            {{ isPasswordShown ? 'Hide' : 'Show' }}
          </button>
        </div>
      </div>
      <p v-if="errorMessage" role="alert" class="alert">{{ errorMessage }}</p>
      <button type="submit" class="btn btn-primary min-h-11" :aria-disabled="isSubmitting">
        {{ isSubmitting ? 'Logging in…' : 'Log in' }}
      </button>
    </form>
  </main>
</template>
