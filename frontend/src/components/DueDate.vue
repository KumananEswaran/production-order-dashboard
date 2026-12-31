<script setup lang="ts">
import { computed } from 'vue'

const DAY_MS = 86_400_000
const SOON_DAYS = 7
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

const props = defineProps<{ date: string; isDone: boolean }>()

const urgency = computed(() => {
  if (props.isDone) return null
  const today = new Date().toLocaleDateString('en-CA')
  const days = Math.round((Date.parse(props.date) - Date.parse(today)) / DAY_MS)
  if (days < 0) return { label: 'Overdue', style: 'text-danger font-semibold' }
  if (days === 0) return { label: 'Due today', style: 'text-danger font-semibold' }
  const label = days === 1 ? 'Tomorrow' : `in ${days} days`
  return { label, style: days <= SOON_DAYS ? 'text-warning' : 'text-ink-2' }
})
</script>

<template>
  <span class="font-mono whitespace-nowrap">{{ dateFormat.format(new Date(date)) }}</span>
  <span v-if="urgency" class="block text-xs" :class="urgency.style">{{ urgency.label }}</span>
</template>
