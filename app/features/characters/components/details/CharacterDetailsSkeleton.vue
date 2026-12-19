<template>
  <div :role="backdrop ? undefined : 'status'" :aria-hidden="backdrop">
    <span v-if="!backdrop" class="sr-only">Loading character…</span>
    <div aria-hidden="true" class="space-y-8 lg:space-y-16" :class="{ 'motion-safe:animate-pulse': !backdrop }">
      <div class="flex flex-col gap-4 pt-9 pb-8 lg:flex-row lg:items-center lg:gap-12 lg:pt-[68px] lg:pb-16">
        <div class="size-45 shrink-0 rounded-lg bg-image-placeholder lg:size-60" />
        <div class="flex flex-col gap-4">
          <div class="h-7 w-48 rounded bg-image-placeholder lg:h-[38px] lg:w-64" />
          <div class="flex h-[19px] items-center gap-2">
            <div class="size-3 rounded-full bg-surface" />
            <div class="h-3 w-28 rounded bg-surface" />
          </div>
        </div>
      </div>

      <div v-for="count in [4, 1]" :key="count">
        <div class="mb-5 h-7 w-36 rounded bg-image-placeholder lg:mb-6" />
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          <div v-for="index in count" :key="index" class="flex flex-col gap-4 rounded-2xl bg-card-tint p-4">
            <div class="h-6 w-3/4 rounded bg-image-placeholder" />
            <div class="h-[19px] w-1/3 rounded bg-surface" />
            <div class="h-[19px] w-1/2 rounded bg-surface" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ backdrop?: boolean }>()
</script>
