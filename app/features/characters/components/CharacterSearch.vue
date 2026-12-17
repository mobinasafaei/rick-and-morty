<template>
  <form
    role="search"
    ref="form"
    @keydown.esc.prevent="close"
    class="relative flex gap-4 rounded-lg bg-background p-4"
    @submit.prevent="submitSearch"
  >
    <BaseInput
      :model-value="draft"
      @update:model-value="updateDraft"
      type="search"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      :aria-expanded="!!query"
      :aria-controls="query ? listId : undefined"
      :aria-activedescendant="dropdown?.activeId"
      @keydown="handleKey"
      @click="reopen"
      name="name"
      aria-label="Search for characters"
      placeholder="Search for characters..."
      class="pr-2 placeholder:text-white!"
    />
    <BaseButton type="submit" aria-label="Search" class="sm:px-4">
      <BaseIcon name="search" :size="14" />
      <span class="hidden text-sm sm:inline">Search</span>
    </BaseButton>
    <CharacterSearchDropdown
      v-if="query"
      ref="dropdown"
      :key="query"
      :name="query"
      :list-id="listId"
    />
  </form>
</template>

<script setup lang="ts">
import CharacterSearchDropdown from './CharacterSearchDropdown.vue'
import BaseInput from '~/core/components/BaseInput.vue'
import BaseButton from '~/core/components/BaseButton.vue'
import BaseIcon from '~/core/components/BaseIcon.vue'

const props = defineProps<{ name: string }>()
const emit = defineEmits<{ search: [value: string] }>()

const draft = ref(props.name)

const listId = useId()
const form = useTemplateRef('form')
const dropdown = useTemplateRef('dropdown')
const query = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

function close() {
  clearTimeout(timer)
  query.value = ''
}

function dismissOutside(event: Event) {
  if (!form.value?.contains(event.target as Node)) close()
}

onMounted(() => {
  document.addEventListener('pointerdown', dismissOutside)
  document.addEventListener('focusin', dismissOutside)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('pointerdown', dismissOutside)
  document.removeEventListener('focusin', dismissOutside)
})

watch(() => props.name, (name) => {
  close()
  draft.value = name
})

function updateDraft(value: string) {
  draft.value = value
  if (!value && props.name) emit('search', '')
  close()
  const name = value.trim()
  if (name.length >= 2) timer = setTimeout(() => { query.value = name }, 400)
}

function reopen() {
  if (draft.value && !query.value) updateDraft(draft.value)
}

function handleKey(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (dropdown.value) dropdown.value.move(event.key === 'ArrowDown' ? 1 : -1)
    else reopen()
  } else if (event.key === 'Enter' && dropdown.value?.selected) {
    event.preventDefault()
    const id = dropdown.value.selected.id
    close()
    navigateTo(`/characters/${id}`)
  }
}

function submitSearch() {
  close()
  draft.value = draft.value.trim()
  emit('search', draft.value)
}
</script>

<style scoped>
input[type="search"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  width: 1rem;
  height: 1rem;
  cursor: pointer;
  background-color: var(--color-primary);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 3l10 10M13 3L3 13' stroke='black' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat;
}
</style>
