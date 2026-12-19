<template>
  <form method="get" action="/" role="search" class="rounded-lg bg-background" @submit.prevent="submitSearch">
    <BaseCombobox
      :model-value="inputValue"
      :open="!!query"
      :items="items"
      :count="count"
      :pending="pending"
      :failed="!!error"
      :row-height="72"
      list-label="Character suggestions"
      type="search"
      name="name"
      aria-label="Search for characters"
      placeholder="Search for characters..."
      class="pr-2 placeholder:text-white!"
      @update:model-value="updateInputValue"
      @open="scheduleSuggestions(inputValue)"
      @close="resetSuggestions"
      @select="navigateTo(characterPath($event))"
      @load-more="loadMore"
    >
      <template #actions>
        <BaseButton type="submit" aria-label="Search" class="sm:px-4">
          <BaseIcon name="search" :size="14" />
          <span class="hidden text-sm sm:inline">Search</span>
        </BaseButton>
      </template>

      <template #options="{ getOptionProps }">
        <CharacterSuggestionItem
          v-for="(character, index) in items"
          ref="suggestions"
          :key="character.id"
          :character="character"
          v-bind="getOptionProps(character, index)"
        />
      </template>

      <template #error>
        <BaseLoadError
          class="p-3"
          message="Couldn’t load suggestions."
          :rate-limit="rateLimit"
          @retry="loadMore"
        />
      </template>
      <template #loading>
        <CharacterSuggestionsLoading :has-items="items.length > 0" />
      </template>
      <template #empty>
        <CharacterSuggestionsEmptyState />
      </template>

      <template #footer>
        <button
          v-if="failedSuggestions.length"
          type="button"
          class="w-full border-t border-input p-3 text-sm text-primary hover:bg-input"
          @click="retryFailedImages"
        >
          Reload failed images
        </button>
        <button v-if="items.length" type="submit" class="w-full border-t border-input p-3 font-medium text-primary hover:bg-input">
          View all results<span v-if="count"> ({{ count }})</span>
        </button>
      </template>
    </BaseCombobox>
  </form>
</template>

<script setup lang="ts">
import { characterPath } from '~/core/utils/urls'
import BaseCombobox from '~/core/components/BaseCombobox.vue'
import BaseButton from '~/core/components/BaseButton.vue'
import BaseIcon from '~/core/components/BaseIcon.vue'
import CharacterSuggestionItem from './CharacterSuggestionItem.vue'
import CharacterSuggestionsEmptyState from './CharacterSuggestionsEmptyState.vue'
import BaseLoadError from '~/core/components/BaseLoadError.vue'
import CharacterSuggestionsLoading from './CharacterSuggestionsLoading.vue'
import { useCharacterSuggestions } from '../../composables/useCharacterSuggestions'

const props = defineProps<{ urlSearchQuery: string }>()
const emit = defineEmits<{ search: [value: string] }>()

const inputValue = ref(props.urlSearchQuery)
const query = ref('')
const { items, count, pending, error, rateLimit, loadMore } = useCharacterSuggestions(query)
const suggestions = useTemplateRef<InstanceType<typeof CharacterSuggestionItem>[]>('suggestions')
const failedSuggestions = computed(() => suggestions.value?.filter(item => item.canRetry) ?? [])

function retryFailedImages() {
  for (const item of failedSuggestions.value) item.retry()
}

let timer: ReturnType<typeof setTimeout> | undefined

function resetSuggestions() {
  clearTimeout(timer)
  query.value = ''
}

onBeforeUnmount(() => clearTimeout(timer))

watch(() => props.urlSearchQuery, (urlSearchQuery) => {
  resetSuggestions()
  inputValue.value = urlSearchQuery
})

function scheduleSuggestions(value: string) {
  resetSuggestions()
  const trimmedInput = value.trim()
  if (trimmedInput.length >= 2) {
    timer = setTimeout(() => { query.value = trimmedInput }, 400)
  }
}

function updateInputValue(value: string) {
  inputValue.value = value
  const shouldClearAppliedSearch = value === '' && props.urlSearchQuery !== ''
  if (shouldClearAppliedSearch) emit('search', '')
  scheduleSuggestions(value)
}

function submitSearch() {
  resetSuggestions()
  inputValue.value = inputValue.value.trim()
  emit('search', inputValue.value)
}
</script>

<style scoped>
:deep(input[type="search"])::-webkit-search-cancel-button {
  -webkit-appearance: none;
  width: 1rem;
  height: 1rem;
  cursor: pointer;
  background-color: var(--color-primary);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 3l10 10M13 3L3 13' stroke='black' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat;
}
</style>
