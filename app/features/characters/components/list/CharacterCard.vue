<template>
  <article
    class="relative flex min-w-0 flex-col gap-3 rounded-2xl p-4 wrap-anywhere sm:max-xl:gap-2 sm:max-xl:p-3 xl:gap-4
           hover:inset-ring hover:inset-ring-surface active:bg-card-tint"
  >
    <CharacterPortrait
      :src="character.image"
      :name="character.name"
      class="aspect-square w-full bg-image-placeholder"
      :lazy="lazy"
      :priority="priority"
    />
    <h2 class="mt-1 text-xl leading-6 font-bold sm:max-xl:text-lg/6 xl:mt-0">
      <NuxtLink
        :to="characterPath(character)"
        class="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary"
      >
        {{ character.name }}
      </NuxtLink>
    </h2>
    <CharacterStatus
      :status="character.status"
      :species="character.species"
      class="leading-[19px] sm:max-xl:text-sm/5"
    />
  </article>
</template>

<script setup lang="ts">
import { characterPath } from '~/core/utils/urls'
import type { CharacterSummary } from '../../character'
import CharacterPortrait from '../shared/CharacterPortrait.vue'
import CharacterStatus from '../shared/CharacterStatus.vue'

defineProps<{ character: CharacterSummary, lazy: boolean, priority?: boolean }>()
</script>
