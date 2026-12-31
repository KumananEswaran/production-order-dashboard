<script setup lang="ts">
import { ref } from 'vue'

import { api } from '@/api'
import type { Recommendation } from '@/types/order'

const recommendations = ref<Recommendation[] | null>(null)
const isLoading = ref(false)
const hasError = ref(false)

async function handleClick() {
  if (isLoading.value) return
  isLoading.value = true
  hasError.value = false
  recommendations.value = null

  try {
    const { data } = await api.post<{ recommendations: Recommendation[] }>('/orders/recommendation')
    recommendations.value = data.recommendations
  } catch {
    hasError.value = true
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <button
    type="button"
    class="btn btn-secondary w-full sm:w-auto"
    :aria-disabled="isLoading"
    @click="handleClick"
  >
    {{ isLoading ? 'Thinking…' : 'What should we work on first?' }}
  </button>

  <p v-if="hasError" role="alert" class="alert order-last w-full">
    The AI recommendation is unavailable right now. Please try again.
  </p>

  <div aria-live="polite" class="order-last w-full empty:-mt-3">
    <section v-if="recommendations" class="panel border-accent/40 p-3" aria-label="AI suggestion">
      <h2 class="text-accent font-mono text-xs tracking-widest uppercase">AI suggestion</h2>
      <p v-if="!recommendations.length" class="mt-2 text-sm">There are no open orders.</p>
      <ol v-else class="divide-rule marker:text-accent mt-1 list-decimal divide-y pl-5 text-sm">
        <li v-for="item in recommendations" :key="item.orderId" class="py-2 pl-1">
          <strong>Order {{ item.orderId }}, {{ item.productName }}:</strong> {{ item.reason }}
        </li>
      </ol>
    </section>
  </div>
</template>
