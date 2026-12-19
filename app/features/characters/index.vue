<template>
  <main>
    <div class="pt-3 pb-6 xl:pt-5 2xl:pt-7">
      <CharacterSearch :url-search-query="urlSearchQuery" @search="handleSearch" />
    </div>

    <div ref="results" tabindex="-1" class="py-8 outline-none lg:py-6 xl:py-12 2xl:py-16" aria-live="polite">
      <p v-if="pending" class="sr-only">Loading characters…</p>
      <CharacterLoadError
        v-if="error && !notFound && !pending"
        class="text-center"
        message="Failed to load characters."
        :rate-limit="rateLimit"
        :shown-page="displayed?.page"
        @retry="refresh()"
      />
      <template v-if="pending && !displayed">
        <div :class="gridClasses">
          <CharacterCardSkeleton v-for="index in 20" :key="index" />
        </div>
      </template>
      <CharacterEmptyState
        v-else-if="!displayed && (!error || notFound)"
        :page="page"
        :search-query="urlSearchQuery"
        @first-page="page = 1"
        @clear-search="handleSearch('')"
      />
      <template v-else-if="displayed">
        <div :class="gridClasses">
          <CharacterCard
            v-for="(character, index) in displayed.data.results"
            :lazy="index >= 4"
            :priority="index === 0"
            :key="character.id"
            :character="character"
          />
        </div>
        <BasePagination
          :model-value="displayed.page"
          :total-pages="displayed.data.info.pages"
          class="mt-6 lg:mt-10"
          @update:model-value="page = $event"
        />
      </template>
    </div>
  </main>
</template>

<script setup lang="ts">
import BasePagination from '~/core/components/BasePagination.vue'
import { usePagination } from '~/core/composables/usePagination'
import CharacterCard from './components/list/CharacterCard.vue'
import CharacterCardSkeleton from './components/list/CharacterCardSkeleton.vue'
import CharacterEmptyState from './components/list/CharacterEmptyState.vue'
import CharacterLoadError from './components/shared/CharacterLoadError.vue'
import CharacterSearch from './components/search/CharacterSearch.vue'
import { getRateLimit } from './utils/getRateLimit'
import { useCharacters } from './composables/useCharacters'

const gridClasses = 'grid gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:gap-6 2xl:grid-cols-4'

const route = useRoute()
const { fetchAllCharacters } = useCharacters()

const urlSearchQuery = computed(() => typeof route.query.name === 'string' ? route.query.name.trim() : '')

const results = useTemplateRef('results')
const { page, navigateToPage } = usePagination({
  scrollToTop: true,
  focusTarget: results,
})

function handleSearch(value: string) {
  return navigateToPage(1, { name: value || undefined })
}

const { data: characters, pending, error, refresh } = await useAsyncData(
  () => `characters:${page.value}:${urlSearchQuery.value}`,
  (_, { signal }) => fetchAllCharacters({ page: page.value, name: urlSearchQuery.value || undefined }, signal),
)

const notFound = computed(() => error.value?.statusCode === 404)
const rateLimit = computed(() => getRateLimit(error.value))

// Retain the last successful page only while navigating within the same search.
const previous = shallowRef<{ page: number, name: string, data: NonNullable<typeof characters.value> }>()
watch(characters, data => {
  if (data) previous.value = { page: page.value, name: urlSearchQuery.value, data }
}, { immediate: true })

const displayed = computed(() => {
  const last = previous.value
  if (notFound.value || last?.name !== urlSearchQuery.value || !last.data.results.length) return
  if (last.page === page.value || pending.value || error.value) return last
})

if (import.meta.server && error.value && !notFound.value) {
  setResponseStatus(error.value.statusCode ?? 500)
  useResponseHeader('Cache-Control').value = 'no-store'
  if (rateLimit.value?.retryAt) useResponseHeader('Retry-After').value = new Date(rateLimit.value.retryAt).toUTCString()
}
</script>
