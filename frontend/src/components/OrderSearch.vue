<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'

const DELAY_MS = 300

const props = defineProps<{ term: string }>()
const emit = defineEmits<{ search: [term: string] }>()
const value = ref(props.term)
let timer: ReturnType<typeof setTimeout> | undefined

function submit() {
  clearTimeout(timer)
  const term = value.value.trim()
  if (term !== props.term) emit('search', term)
}

function handleInput() {
  clearTimeout(timer)
  timer = setTimeout(submit, DELAY_MS)
}

watch(
  () => props.term,
  (term) => {
    if (term !== value.value.trim()) value.value = term
  },
)

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div role="search">
    <label for="order-search" class="sr-only">Search orders by product name or order ID</label>
    <input
      id="order-search"
      v-model="value"
      class="field"
      type="search"
      maxlength="200"
      placeholder="Search by product or order ID"
      @input="handleInput"
      @keydown.enter="submit"
    />
  </div>
</template>
