<script setup lang="ts">
import { onMounted } from 'vue'

import { useAuthStore } from '@/stores/auth'
import DashboardView from '@/views/DashboardView.vue'
import LoginView from '@/views/LoginView.vue'

const auth = useAuthStore()

onMounted(auth.restoreSession)
</script>

<template>
  <p v-if="auth.isRestoring" role="status" class="p-4 text-sm text-gray-600">Loading…</p>
  <template v-else-if="auth.isSignedIn">
    <header class="mx-auto flex max-w-5xl justify-end px-4 pt-4">
      <button type="button" class="text-sm underline" @click="auth.logout">Log out</button>
    </header>
    <DashboardView />
  </template>
  <LoginView v-else />
</template>
