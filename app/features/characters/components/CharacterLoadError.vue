<template>
  <div role="alert" class="text-center">
    <p>Failed to load characters.</p>
    <button class="text-primary underline" @click="emit('retry')">Try again</button>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>
