<template>
  <div class="p-3">
    Couldn’t load suggestions.
    <button type="button" class="text-primary underline" @click="emit('retry')">Try again</button>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>
