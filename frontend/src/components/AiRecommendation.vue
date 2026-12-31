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
  <section class="rounded-lg border border-blue-200 bg-blue-50 p-4" aria-label="AI planning">
    <button
      type="button"
      class="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white aria-disabled:opacity-50"
      :aria-disabled="isLoading"
      @click="handleClick"
    >
      {{ isLoading ? 'Thinking…' : 'What should we work on first?' }}
    </button>

    <p v-if="hasError" role="alert" class="mt-3 text-sm text-red-800">
      The AI recommendation is unavailable right now. Please try again.
    </p>

    <div aria-live="polite">
      <p v-if="recommendations && !recommendations.length" class="mt-3 text-sm">
        There are no open orders.
      </p>
      <template v-else-if="recommendations">
        <ol class="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li v-for="item in recommendations" :key="item.orderId">
            <strong>Order {{ item.orderId }}, {{ item.productName }}:</strong> {{ item.reason }}
          </li>
        </ol>
      </template>
    </div>
  </section>
</template>
