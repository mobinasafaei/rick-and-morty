<template>
  <main class="space-y-8 pb-8 lg:space-y-16 lg:pb-16">
    <CharacterDetailsSkeleton v-if="pending && !details" />
    <div v-else-if="error || !details" class="relative grid min-h-[calc(100svh-6rem)] place-items-center py-10">
      <CharacterDetailsSkeleton backdrop class="absolute inset-0 overflow-hidden opacity-50" />
      <div class="relative w-full max-w-md rounded-2xl bg-background px-5 py-8 text-center shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:p-10">
        <CharacterNotFound v-if="error?.statusCode === 404" />
        <CharacterLoadError v-else v-slot="{ remaining }" :rate-limit="rateLimit" class="flex flex-col items-center">
          <span aria-hidden="true" class="grid size-18 place-items-center rounded-full bg-surface text-4xl font-medium text-primary">!</span>
          <h1 class="mt-6 text-2xl font-medium lg:text-[32px]">
            {{ rateLimit ? 'Too many requests' : 'Couldn’t load character' }}
          </h1>
          <p class="mt-3 text-white/75">
            {{ rateLimit ? 'Please wait before trying again.' : 'Check your connection and try again.' }}
          </p>
          <BaseButton class="mt-8" :disabled="pending || remaining !== 0" @click="refresh()">
            {{ remaining ? `Try again in ${remaining}s` : 'Try again' }}
          </BaseButton>
        </CharacterLoadError>
      </div>
    </div>
    <template v-else>
      <CharacterHero :character="details.character" />

      <section>
        <h2 class="mb-5 flex items-center gap-3 text-2xl leading-7 font-medium lg:mb-6">
          <BaseIcon name="episode" class="text-primary" />
          Episodes
        </h2>
        <div v-if="details.episodes.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          <DetailCard
            v-for="episode in details.episodes"
            :key="episode.id"
            :title="episode.name"
            :subtitle="episode.episode.replace('E', ' E')"
            :caption="episode.air_date"
          />
        </div>
        <p v-else-if="details.episodesFailed" role="status">Episode information is unavailable.</p>
        <p v-else>No episode appearances recorded.</p>
      </section>

      <section>
        <h2 class="mb-5 flex items-center gap-3 text-2xl leading-7 font-medium lg:mb-6">
          <BaseIcon name="location" class="text-primary" />
          Locations
        </h2>
        <div v-if="details.location" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          <DetailCard
            :title="details.location.name"
            :subtitle="details.location.type"
            :caption="details.location.dimension"
          />
        </div>
        <p v-else>Last known location: {{ details.locationName || 'Unknown' }}</p>
        <p v-if="details.locationFailed" role="status">Residence details are unavailable.</p>
      </section>
      <CharacterLoadError
        v-if="details.rateLimit"
        :rate-limit="details.rateLimit"
        :pending="pending"
        @retry="refresh()"
      />
      <button
        v-else-if="details.episodesFailed || details.locationFailed"
        class="text-primary underline"
        :disabled="pending"
        @click="refresh()"
      >
        {{ pending ? 'Refreshing…' : 'Refresh character' }}
      </button>
    </template>
  </main>
</template>

<script setup lang="ts">
import BaseButton from '~/core/components/BaseButton.vue'
import BaseIcon from '~/core/components/BaseIcon.vue'
import CharacterDetailsSkeleton from './components/details/CharacterDetailsSkeleton.vue'
import CharacterHero from './components/details/CharacterHero.vue'
import DetailCard from './components/details/DetailCard.vue'
import CharacterNotFound from './components/details/CharacterNotFound.vue'
import CharacterLoadError from './components/shared/CharacterLoadError.vue'
import { getRateLimit } from './utils/getRateLimit'
import { useCharacters } from './composables/useCharacters'

const props = defineProps<{ id: number }>()
const { fetchCharacterDetails } = useCharacters()
const { data: details, pending, error, refresh } = await useLazyAsyncData(
  () => `character:${props.id}`,
  (_, { signal }) => fetchCharacterDetails(props.id, signal),
)

const rateLimit = computed(() => getRateLimit(error.value))

if (import.meta.server && error.value) {
  setResponseStatus(error.value.statusCode ?? 500)
  if (rateLimit.value?.retryAt) useResponseHeader('Retry-After').value = new Date(rateLimit.value.retryAt).toUTCString()
}

useSeoMeta({
  title: () => error.value?.statusCode === 404
    ? 'Character not found | Rick and Morty'
    : `${details.value?.character.name ?? 'Character'} | Rick and Morty`,
})
</script>
