<template>
  <p v-if="hasItems" class="p-2">Loading more…</p>
  <div v-else class="space-y-3 p-4">
    <span class="sr-only">Loading suggestions…</span>
    <div v-for="n in 3" :key="n" class="h-12 rounded-lg bg-input motion-safe:animate-pulse" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ hasItems: boolean }>()
</script>
