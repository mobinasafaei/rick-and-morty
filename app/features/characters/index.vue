<template>
  <main>
    <div class="pt-3 pb-6 xl:pt-5 2xl:pt-7">
      <CharacterSearch :url-search-query="urlSearchQuery" @search="handleSearch" />
    </div>

    <p v-if="navigationFailed" role="alert">Could not update the results. Please try again.</p>
    <div ref="results" tabindex="-1" class="py-8 outline-none lg:py-6 xl:py-12 2xl:py-16" aria-live="polite">
      <template v-if="pending">
        <p class="sr-only">Loading characters…</p>
        <div :class="gridClasses">
          <CharacterCardSkeleton v-for="index in 20" :key="index" />
        </div>
      </template>
      <CharacterLoadError v-else-if="error && error.statusCode !== 404" @retry="refresh()" />
      <CharacterEmptyState
        v-else-if="!characters?.results.length"
        :page="page"
        :search-query="urlSearchQuery"
        @first-page="page = 1"
        @clear-search="handleSearch('')"
      />
      <template v-else-if="characters">
        <div :class="gridClasses">
          <CharacterCard
            v-for="(character, index) in characters.results"
            :lazy="!initialList || index >= 4"
            :priority="initialList && index === 0"
            :key="character.id"
            :character="character"
          />
        </div>
        <BasePagination v-model="page" :total-pages="characters.info.pages" class="mt-6 lg:mt-10" />
      </template>
    </div>
  </main>
</template>

<script setup lang="ts">
import BasePagination from '~/core/components/BasePagination.vue'
import CharacterCard from './components/CharacterCard.vue'
import CharacterCardSkeleton from './components/CharacterCardSkeleton.vue'
import CharacterEmptyState from './components/CharacterEmptyState.vue'
import CharacterLoadError from './components/CharacterLoadError.vue'
import CharacterSearch from './components/CharacterSearch.vue'
import { useCharacters } from './composables/useCharacters'

const gridClasses = 'grid gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:gap-6 2xl:grid-cols-4'

const route = useRoute()
const router = useRouter()
const { fetchAllCharacters } = useCharacters()

const urlSearchQuery = computed(() => typeof route.query.name === 'string' ? route.query.name.trim() : '')

const navigationFailed = ref(false)
async function navigate(name: string, page: number) {
  navigationFailed.value = false
  try {
    await router.push({ query: { ...route.query, name: name || undefined, page: page > 1 ? String(page) : undefined } })
  } catch {
    navigationFailed.value = true
  }
}

const results = useTemplateRef('results')
const page = computed({
  get() {
    const value = route.query.page
    return typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
      ? Number(value)
      : 1
  },
  set(value: number) {
    return navigate(urlSearchQuery.value, value)
  },
})

const initialList = ref(import.meta.server || useNuxtApp().isHydrating)
watch([page, urlSearchQuery], () => { initialList.value = false }, { once: true })

watch(page, () => {
  results.value?.focus({ preventScroll: true })
  results.value?.scrollIntoView()
}, { flush: 'post' })

function handleSearch(value: string) {
  return navigate(value, 1)
}

const { data: characters, pending, error, refresh } = await useAsyncData(
  () => `characters:${page.value}:${urlSearchQuery.value}`,
  (_, { signal }) => fetchAllCharacters({ page: page.value, name: urlSearchQuery.value || undefined }, signal),
)

if (import.meta.server && error.value && error.value.statusCode !== 404) {
  setResponseStatus(error.value.statusCode ?? 500)
}
</script>
