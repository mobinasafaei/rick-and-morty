<template>
  <main class="space-y-8 pb-8 lg:space-y-16 lg:pb-16">
    <CharacterDetailsSkeleton v-if="pending && !details" />
    <CharacterDetailsError
      v-else-if="error || !details"
      :not-found="notFound"
      :rate-limit="characterRateLimit"
      :pending="pending"
      @retry="refresh()"
    />
    <template v-else>
      <CharacterHero :character="details.character" />

      <section>
        <h2 class="mb-5 flex items-center gap-3 text-2xl leading-7 font-medium lg:mb-6">
          <BaseIcon name="episode" class="text-primary" />
          Episodes
        </h2>
        <ul v-if="details.episodes.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          <li v-for="episode in details.episodes" :key="episode.id">
            <DetailCard
              class="h-full"
              :title="episode.name"
              :subtitle="episode.episode.replace('E', ' E')"
              :caption="episode.air_date"
            />
          </li>
        </ul>
        <p v-else-if="details.episodesFailed" role="status">Episode information is unavailable.</p>
        <p v-else>No episode appearances recorded.</p>
      </section>

      <section>
        <h2 class="mb-5 flex items-center gap-3 text-2xl leading-7 font-medium lg:mb-6">
          <BaseIcon name="location" class="text-primary" />
          Locations
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          <DetailCard
            v-if="details.location"
            :title="details.location.name"
            :subtitle="details.location.type"
            :caption="details.location.dimension"
          />
          <DetailCard
            v-else
            title="Last known location"
            :subtitle="details.locationName && details.locationName !== 'unknown' ? details.locationName : 'Unknown'"
          />
        </div>
        <p v-if="details.locationFailed" role="status">Residence details are unavailable.</p>
      </section>
      <BaseLoadError
        v-if="details.relatedResourcesRateLimit"
        :rate-limit="details.relatedResourcesRateLimit"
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
import { useCharacterSeo } from './composables/useCharacterSeo'
import { detailSeo } from './utils/seo'
import BaseIcon from '~/core/components/BaseIcon.vue'
import CharacterDetailsSkeleton from './components/details/CharacterDetailsSkeleton.vue'
import CharacterHero from './components/details/CharacterHero.vue'
import DetailCard from './components/details/DetailCard.vue'
import CharacterDetailsError from './components/details/CharacterDetailsError.vue'
import BaseLoadError from '~/core/components/BaseLoadError.vue'
import { useApiError } from '~/core/composables/useApiError'
import { useCharacters } from './composables/useCharacters'

const props = defineProps<{ id: number }>()
const { fetchCharacterDetails } = useCharacters()
const { data: details, pending, error, refresh } = await useLazyAsyncData(
  () => `character:${props.id}`,
  (_, { signal }) => fetchCharacterDetails(props.id, signal),
)

const { notFound, rateLimit: characterRateLimit, applyResponseHeaders } = useApiError(error)

applyResponseHeaders()

useCharacterSeo(site => {
  if (details.value && !error.value) return detailSeo(site, details.value)
  if (notFound.value) return { title: 'Character not found', description: 'Check the link or search for another character.' }
  return { title: 'Character', description: 'Character details are currently unavailable.' }
})
</script>
