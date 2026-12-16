<template>
  <NuxtLink
    :to="`/characters/${character.id}`"
    class="flex min-w-0 flex-col gap-3 rounded-2xl p-4 wrap-anywhere sm:max-2xl:gap-2 sm:max-2xl:p-3 2xl:gap-4
           hover:inset-ring hover:inset-ring-surface active:bg-card-tint
           focus-visible:outline-2 focus-visible:outline-primary"
  >
    <CharacterPortrait
      :src="character.image"
      :name="character.name"
      class="aspect-square w-full bg-image-placeholder"
      :lazy="lazy"
    />
    <h2 class="mt-1 text-xl leading-6 font-bold sm:max-2xl:text-lg/6 2xl:mt-0">{{ character.name }}</h2>
    <CharacterStatus
      :status="character.status"
      :species="character.species"
      class="leading-[19px] sm:max-2xl:text-sm/5"
    />
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Character } from '../character'
import CharacterPortrait from './CharacterPortrait.vue'
import CharacterStatus from './CharacterStatus.vue'

defineProps<{ character: Character, lazy?: boolean }>()
</script>
