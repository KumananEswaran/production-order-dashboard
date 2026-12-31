<script setup lang="ts">
import { onMounted } from 'vue'
import { Toaster } from 'vue-sonner'

import { useAuthStore } from '@/stores/auth'
import DashboardView from '@/views/DashboardView.vue'
import LoginView from '@/views/LoginView.vue'

const auth = useAuthStore()

onMounted(auth.restoreSession)
</script>

<template>
  <p v-if="auth.isRestoring" role="status" class="text-ink-2 p-4 text-sm">Loading…</p>
  <template v-else-if="auth.isSignedIn">
    <header class="bg-surface border-rule border-b">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2">
        <p class="font-mono text-sm font-semibold tracking-widest whitespace-nowrap uppercase">
          Production <span class="text-accent">Orders</span>
        </p>
        <button type="button" class="btn btn-secondary" @click="auth.logout">Log out</button>
      </div>
    </header>
    <DashboardView />
    <Toaster theme="dark" position="bottom-right" />
  </template>
  <LoginView v-else />
</template>
