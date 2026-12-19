<template>
  <article class="flex flex-col gap-4 rounded-2xl bg-card-tint p-4 leading-[19px] wrap-anywhere">
    <h3 class="text-xl leading-6 font-bold">{{ title }}</h3>
    <p class="font-medium text-accent">{{ subtitle }}</p>
    <p v-if="caption" class="text-muted">{{ caption }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{ title: string, subtitle: string, caption?: string }>()
</script>
