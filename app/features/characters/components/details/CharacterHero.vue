<template>
  <header class="relative flex flex-col gap-4 pt-9 pb-8 lg:flex-row lg:items-center lg:gap-12 lg:pt-[68px] lg:pb-16">
    <div
      aria-hidden="true"
      class="absolute -top-15 bottom-0 -z-10 left-1/2 w-screen -translate-x-1/2 overflow-hidden
             bg-linear-to-r from-background to-background-end to-50%"
    >
      <div class="absolute top-46 -left-10 h-38 w-50 rounded-full bg-primary blur-[80px] lg:top-26 lg:left-[15%]" />
    </div>
    <CharacterPortrait
      priority
      :src="character.image"
      :name="character.name"
      class="size-45 shrink-0 bg-hero-tint lg:size-60"
    />
    <div class="flex flex-col gap-4 wrap-anywhere">
      <h1 class="text-2xl leading-7 font-medium lg:text-[32px] lg:leading-[38px]">{{ character.name }}</h1>
      <CharacterStatus :status="character.status" :species="character.species" class="leading-[19px]" />
    </div>
  </header>
</template>

<script setup lang="ts">
import type { CharacterSummary } from '../../character'
import CharacterPortrait from '../shared/CharacterPortrait.vue'
import CharacterStatus from '../shared/CharacterStatus.vue'

defineProps<{ character: CharacterSummary }>()
</script>
