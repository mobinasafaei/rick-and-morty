<template>
  <div class="space-y-4 text-center">
    <template v-if="page > 1">
      <p>This page has no results.</p>
      <button class="text-primary underline" @click="emit('first-page')">Show first page</button>
    </template>
    <template v-else-if="searchQuery">
      <p class="wrap-anywhere">No characters found for “{{ searchQuery }}”.</p>
      <button class="text-primary underline" @click="emit('clear-search')">Clear search</button>
    </template>
    <p v-else>No characters available.</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  page: number
  searchQuery: string
}>()

const emit = defineEmits<{
  'first-page': []
  'clear-search': []
}>()
</script>
