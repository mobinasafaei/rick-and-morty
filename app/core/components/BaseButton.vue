<template>
  <button
    :type="type"
    class="inline-flex h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center gap-2
           rounded-sm bg-primary px-3 text-base font-medium text-primary-foreground
           transition-colors enabled:hover:bg-primary/90 enabled:active:bg-primary/80
           focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
           disabled:cursor-not-allowed disabled:opacity-50"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
const { type = 'button' } = defineProps<{
  type?: 'button' | 'submit' | 'reset'
}>()
</script>
