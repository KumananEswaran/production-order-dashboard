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
  <section id="new-order" class="panel p-3" aria-labelledby="new-order-heading">
    <h2 id="new-order-heading" class="sr-only">New order</h2>

    <form
      class="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_9rem_11rem_auto]"
      @submit.prevent="handleSubmit"
    >
      <label class="field-label">
        Product Name
        <input v-model="productName" class="field" type="text" maxlength="200" required />
      </label>
      <label class="field-label">
        Quantity
        <input v-model="quantity" class="field" type="number" min="1" step="1" required />
      </label>
      <label class="field-label">
        Due Date
        <input v-model="dueDate" class="field" type="date" :min="today" required />
      </label>
      <button type="submit" class="btn btn-primary" :aria-disabled="isSaving">
        {{ isSaving ? 'Creating…' : 'Create order' }}
      </button>
    </form>

    <p v-if="errorMessage" role="alert" class="alert mt-3">{{ errorMessage }}</p>
    <p aria-live="polite" class="text-success mt-2 text-sm empty:mt-0">{{ successMessage }}</p>
  </section>
</template>
