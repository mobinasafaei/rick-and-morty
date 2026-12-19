<template>
  <section role="alert" class="flex flex-col items-center">
    <div class="relative grid size-18 place-items-center rounded-full bg-surface text-primary">
      <BaseIcon name="search" :size="36" />
      <span aria-hidden="true" class="absolute -translate-x-px -translate-y-px text-xl leading-none">×</span>
    </div>
    <h1 class="mt-6 text-2xl leading-7 font-medium lg:text-[32px] lg:leading-[38px]">Character not found</h1>
    <p class="mt-3 max-w-sm text-pretty text-white/75">Check the link or search for another character.</p>
    <NuxtLink
      to="/"
      class="mt-8 inline-flex h-12 items-center rounded-sm bg-primary px-3 font-medium text-primary-foreground
             transition-colors hover:bg-primary/90 active:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      Show all characters
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
import BaseIcon from '~/core/components/BaseIcon.vue'
</script>
