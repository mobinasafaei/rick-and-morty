<template>
  <div class="relative grid min-h-[calc(100svh-6rem)] place-items-center py-10">
    <CharacterDetailsSkeleton backdrop class="absolute inset-0 overflow-hidden opacity-50" />
    <div class="relative w-full max-w-md rounded-2xl bg-background px-5 py-8 text-center shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:p-10">
      <CharacterNotFound v-if="notFound" />
      <BaseLoadError v-else v-slot="{ remaining }" :rate-limit="rateLimit" class="flex flex-col items-center">
        <span aria-hidden="true" class="grid size-18 place-items-center rounded-full bg-surface text-4xl font-medium text-primary">!</span>
        <h1 class="mt-6 text-2xl font-medium lg:text-[32px]">
          {{ rateLimit ? 'Too many requests' : 'Couldn’t load character' }}
        </h1>
        <p class="mt-3 text-white/75">
          {{ rateLimit ? 'Please wait before trying again.' : 'Check your connection and try again.' }}
        </p>
        <BaseButton class="mt-8" :disabled="pending || remaining !== 0" @click="emit('retry')">
          {{ remaining ? `Try again in ${remaining}s` : 'Try again' }}
        </BaseButton>
      </BaseLoadError>
    </div>
  </div>
</template>

<script setup lang="ts">
import BaseButton from '~/core/components/BaseButton.vue'
import CharacterDetailsSkeleton from './CharacterDetailsSkeleton.vue'
import CharacterNotFound from './CharacterNotFound.vue'
import BaseLoadError from '~/core/components/BaseLoadError.vue'
import type { RateLimit } from '~/core/utils/getRateLimit'

defineProps<{
  notFound: boolean
  rateLimit?: RateLimit
  pending: boolean
}>()

const emit = defineEmits<{ retry: [] }>()
</script>
