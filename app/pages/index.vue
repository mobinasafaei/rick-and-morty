<script setup lang="ts">
import Characters from '../features/characters/index.vue'
useSeoMeta({ title: "Characters | Rick and Morty" })
</script>

<template>
  <div>
    <div
      aria-hidden="true"
      class="absolute inset-x-0 top-0 -z-10 h-44 overflow-hidden bg-linear-to-r from-background from-[-0.764%] to-background-end to-50% xl:h-46 2xl:h-48"
    >
      <div class="absolute top-[53px] left-[15.3125%] hidden h-[152px] w-[200px] rounded-full bg-primary blur-[80px] lg:block" />
    </div>
    <NuxtErrorBoundary>
      <Characters />
      <template #error="{ clearError }">
        <main role="alert">
          <p>Unable to display characters.</p>
          <button class="text-primary underline" @click="clearError()">Try again</button>
        </main>
      </template>
    </NuxtErrorBoundary>
  </div>
</template>
