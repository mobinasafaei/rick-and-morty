<template>
  <main>
    <h1 class="sr-only">{{ listingTitle(page, urlSearchQuery) }}</h1>
    <div class="pt-3 pb-6 xl:pt-5 2xl:pt-7">
      <CharacterSearch :url-search-query="urlSearchQuery" @search="handleSearch" />
    </div>

    <div ref="results" tabindex="-1" class="py-8 outline-none lg:py-6 xl:py-12 2xl:py-16" aria-live="polite">
      <p v-if="pending" class="sr-only">Loading characters…</p>
      <BaseLoadError
        v-if="error && !notFound && !pending"
        class="text-center"
        message="Failed to load characters."
        :rate-limit="rateLimit"
        :shown-page="displayed?.page"
        @retry="refresh()"
      />
      <template v-if="pending">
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
        <ul :class="gridClasses">
          <li v-for="(character, index) in displayed.data.results" :key="character.id" class="min-w-0">
            <CharacterCard
              :lazy="index >= 4"
              :priority="index === 0"
              :character="character"
            />
          </li>
        </ul>
        <BasePagination
          :model-value="displayed.page"
          :total-pages="displayed.data.info.pages"
          class="my-6 max-sm:mx-auto max-sm:w-full max-sm:max-w-[312px] lg:my-10"
          :page-path="value => listingPath(value, urlSearchQuery)"
        />
      </template>
    </div>
  </main>
</template>

<script setup lang="ts">
import { listingPath } from '~/core/utils/urls'
import { useCharacterSeo } from './composables/useCharacterSeo'
import { listingSeo, listingTitle } from './utils/seo'
import BasePagination from '~/core/components/BasePagination.vue'
import { usePagination } from '~/core/composables/usePagination'
import CharacterCard from './components/list/CharacterCard.vue'
import CharacterCardSkeleton from './components/list/CharacterCardSkeleton.vue'
import CharacterEmptyState from './components/list/CharacterEmptyState.vue'
import BaseLoadError from '~/core/components/BaseLoadError.vue'
import CharacterSearch from './components/search/CharacterSearch.vue'
import { useApiError } from '~/core/composables/useApiError'
import { useCharacters } from './composables/useCharacters'

const gridClasses = 'grid gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:gap-6 2xl:grid-cols-4'

const route = useRoute()
const { fetchCharacters } = useCharacters()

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
  (_, { signal }) => fetchCharacters({ page: page.value, name: urlSearchQuery.value || undefined }, signal),
)

const { notFound, rateLimit, applyResponseHeaders } = useApiError(error)

const previous = shallowRef<{ page: number, name: string, data: NonNullable<typeof characters.value> }>()
watch(characters, data => {
  if (data) previous.value = { page: page.value, name: urlSearchQuery.value, data }
}, { immediate: true })

const displayed = computed(() => {
  const last = previous.value
  if (notFound.value || last?.name !== urlSearchQuery.value || !last.data.results.length) return
  if (last.page === page.value || error.value) return last
})

const missingPage = computed(() => page.value > 1 && (notFound.value || characters.value?.results.length === 0))

if (import.meta.server) {
  if (missingPage.value) setResponseStatus(404)
  else if (error.value && (!notFound.value || !urlSearchQuery.value)) {
    if (notFound.value) setResponseStatus(502)
    else applyResponseHeaders()
    useResponseHeader('Cache-Control').value = 'no-store'
  }
}

useCharacterSeo(site => {
  if (missingPage.value) return { title: 'Page not found', description: 'This page has no results.' }
  if (error.value && !(notFound.value && urlSearchQuery.value)) {
    return { title: 'Characters unavailable', description: 'Unable to load characters.' }
  }
  return listingSeo(site, page.value, urlSearchQuery.value, characters.value?.results ?? [])
})
</script>
