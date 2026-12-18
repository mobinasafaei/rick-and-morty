<template>
  <main>
    <div class="pt-3 pb-6 xl:pt-5 2xl:pt-7">
      <CharacterSearch :name="name" @search="handleSearch" />
    </div>

    <p v-if="navigationFailed" role="alert">Could not update the results. Please try again.</p>
    <div ref="results" tabindex="-1" class="py-8 outline-none lg:py-6 xl:py-12 2xl:py-16" aria-live="polite">
      <template v-if="pending">
        <p class="sr-only">Loading characters…</p>
        <div :class="gridClasses">
          <CharacterCardSkeleton v-for="index in 20" :key="index" />
        </div>
      </template>
      <div v-else-if="error && error.statusCode !== 404" role="alert" class="text-center">
        <p>Failed to load characters.</p>
        <button class="text-primary underline" @click="refresh()">Try again</button>
      </div>
      <div v-else-if="!characters?.results.length" class="space-y-4 text-center">
        <template v-if="page > 1">
          <p>This page has no results.</p>
          <button class="text-primary underline" @click="page = 1">Show first page</button>
        </template>
        <template v-else-if="name">
          <p class="wrap-anywhere">No characters found for “{{ name }}”.</p>
          <button class="text-primary underline" @click="handleSearch('')">Clear search</button>
        </template>
        <p v-else>No characters available.</p>
      </div>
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
import CharacterSearch from './components/CharacterSearch.vue'
import { useCharacters } from './composables/useCharacters'

const gridClasses = 'grid gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:gap-6 2xl:grid-cols-4'

const route = useRoute()
const router = useRouter()
const { fetchAllCharacters } = useCharacters()

const name = computed(() => typeof route.query.name === 'string' ? route.query.name.trim() : '')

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
    return navigate(name.value, value)
  },
})

const initialList = ref(import.meta.server || useNuxtApp().isHydrating)
watch([page, name], () => { initialList.value = false }, { once: true })

watch(page, () => {
  results.value?.focus({ preventScroll: true })
  results.value?.scrollIntoView()
}, { flush: 'post' })

function handleSearch(value: string) {
  return navigate(value, 1)
}

const { data: characters, pending, error, refresh } = await useAsyncData(
  () => `characters:${page.value}:${name.value}`,
  (_, { signal }) => fetchAllCharacters({ page: page.value, name: name.value || undefined }, signal),
)

if (import.meta.server && error.value && error.value.statusCode !== 404) {
  setResponseStatus(error.value.statusCode ?? 500)
}
</script>
