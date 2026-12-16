<template>
  <form
    role="search"
    class="flex gap-4 rounded-lg bg-background p-4"
    @submit.prevent="submitSearch"
  >
    <BaseInput
      :model-value="draft"
      @update:model-value="updateDraft"
      type="search"
      name="name"
      aria-label="Search for characters"
      placeholder="Search for characters..."
      class="placeholder:text-white!"
    />
    <BaseButton type="submit" aria-label="Search" class="sm:px-4">
      <BaseIcon name="search" :size="14" />
      <span class="hidden text-sm sm:inline">Search</span>
    </BaseButton>
  </form>
</template>

<script setup lang="ts">
import BaseInput from '~/core/components/BaseInput.vue'
import BaseButton from '~/core/components/BaseButton.vue'
import BaseIcon from '~/core/components/BaseIcon.vue'

const props = defineProps<{ name: string }>()
const emit = defineEmits<{ search: [value: string] }>()

const draft = ref(props.name)

watch(() => props.name, (name) => {
  draft.value = name
})

function updateDraft(value: string) {
  draft.value = value
  if (!value && props.name) emit('search', '')
}

function submitSearch() {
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
