<template>
  <input
    v-model="model"
    class="h-12 w-full min-w-0 rounded-sm bg-input px-4 text-sm leading-[21px] text-white
           placeholder:text-muted outline-hidden transition-colors
           focus-visible:ring-2 focus-visible:ring-primary
           disabled:cursor-not-allowed disabled:opacity-50"
  >
</template>

<script setup lang="ts">
const model = defineModel<string>({ required: true })
</script>
