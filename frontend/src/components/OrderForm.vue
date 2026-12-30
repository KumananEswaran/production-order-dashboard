<script setup lang="ts">
import { isAxiosError } from 'axios'
import { ref } from 'vue'

import { useOrdersStore } from '@/stores/orders'

const store = useOrdersStore()
const today = new Date().toLocaleDateString('en-CA')
const productName = ref('')
const quantity = ref<number | ''>('')
const dueDate = ref('')
const isSaving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

function readError(error: unknown): string {
  const message = isAxiosError(error) ? error.response?.data?.error : undefined
  return message ?? 'Could not create the order.'
}

function resetFields() {
  productName.value = ''
  quantity.value = ''
  dueDate.value = ''
}

async function handleSubmit() {
  if (isSaving.value) return
  isSaving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await store.createOrder({
      productName: productName.value,
      quantity: Number(quantity.value),
      dueDate: dueDate.value,
    })
    resetFields()
    successMessage.value = 'Order created.'
  } catch (error) {
    errorMessage.value = readError(error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section class="rounded-lg border border-gray-200 p-4" aria-labelledby="new-order-heading">
    <h2 id="new-order-heading" class="mb-3 text-lg font-semibold">New order</h2>

    <form
      class="grid items-end gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]"
      @submit.prevent="handleSubmit"
    >
      <label class="flex flex-col gap-1 text-sm">
        Product Name
        <input
          v-model="productName"
          class="rounded border border-gray-300 px-3 py-2"
          type="text"
          maxlength="200"
          required
        />
      </label>
      <label class="flex flex-col gap-1 text-sm">
        Quantity
        <input
          v-model="quantity"
          class="rounded border border-gray-300 px-3 py-2"
          type="number"
          min="1"
          step="1"
          required
        />
      </label>
      <label class="flex flex-col gap-1 text-sm">
        Due Date
        <input
          v-model="dueDate"
          class="rounded border border-gray-300 px-3 py-2"
          type="date"
          :min="today"
          required
        />
      </label>
      <button
        type="submit"
        class="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white aria-disabled:opacity-50"
        :aria-disabled="isSaving"
      >
        {{ isSaving ? 'Creating…' : 'Create order' }}
      </button>
    </form>

    <p v-if="errorMessage" role="alert" class="mt-3 text-sm text-red-800">{{ errorMessage }}</p>
    <p aria-live="polite" class="mt-3 text-sm text-green-800 empty:mt-0">{{ successMessage }}</p>
  </section>
</template>
