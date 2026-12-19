<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const title = computed(() => props.error.statusCode === 404 ? 'Page not found' : 'Page unavailable')
useSeoMeta({ title: () => title.value, robots: 'noindex,follow' })
</script>

<template>
  <main class="page-container py-16">
    <h1 class="mb-6 text-2xl font-medium">{{ title }}</h1>
    <NuxtLink to="/" class="text-primary underline">Show all characters</NuxtLink>
  </main>
</template>
