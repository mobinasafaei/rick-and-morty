<template>
  <div class="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-input bg-background shadow-xl">
    <div
      :id="listId"
      ref="viewport"
      role="listbox"
      aria-label="Character suggestions"
      :aria-busy="pending"
      class="max-h-[min(45dvh,360px)] overflow-y-auto overscroll-contain"
      @scroll="onScroll"
    >
      <div :style="{ height: items.length * rowHeight + 'px', paddingTop: start * rowHeight + 'px' }">
        <NuxtLink
          v-for="(character, index) in visible"
          :id="listId + '-' + character.id"
          :key="character.id"
          :to="`/characters/${character.id}`"
          :prefetch="false"
          role="option"
          tabindex="-1"
          :aria-selected="active === start + index"
          :aria-posinset="start + index + 1"
          :aria-setsize="count ?? -1"
          :style="{ height: rowHeight + 'px' }"
          class="flex items-center gap-3 px-4 hover:bg-input aria-selected:bg-input"
        >
          <CharacterPortrait ref="portraits" thumbnail :src="character.image" :name="character.name" lazy class="size-12 shrink-0 bg-image-placeholder" />
          <div class="min-w-0 flex-1">
            <div class="truncate font-medium">{{ character.name }}</div>
            <CharacterStatus :status="character.status" :species="character.species" class="max-w-full text-sm [&>span:last-child]:truncate" />
          </div>
          <span class="text-sm text-primary max-sm:sr-only">View details</span>
        </NuxtLink>
      </div>
    </div>
    <div role="status" class="text-center text-sm">
      <div v-if="failed" class="p-3">
        Couldn’t load suggestions.
        <button type="button" class="text-primary underline" @click="loadMore">Try again</button>
      </div>
      <template v-else-if="pending">
        <p v-if="items.length" class="p-2">Loading more…</p>
        <div v-else class="space-y-3 p-4">
          <span class="sr-only">Loading suggestions…</span>
          <div v-for="n in 3" :key="n" class="h-12 rounded-lg bg-input motion-safe:animate-pulse" />
        </div>
      </template>
      <p v-else-if="!items.length" class="p-4">No characters found.</p>
    </div>
    <button
      v-if="failedPortraits.length"
      type="button"
      class="w-full border-t border-input p-3 text-sm text-primary hover:bg-input"
      @click="retryImages"
    >
      Reload failed images
    </button>
    <button v-if="items.length" type="submit" class="w-full border-t border-input p-3 font-medium text-primary hover:bg-input">
      View all results<span v-if="count"> ({{ count }})</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import CharacterPortrait from './CharacterPortrait.vue'
import CharacterStatus from './CharacterStatus.vue'
import { useCharacterSuggestions } from '../composables/useCharacterSuggestions'

const props = defineProps<{ name: string, listId: string }>()
const { items, count, pending, failed, loadMore } = useCharacterSuggestions(props.name)
const viewport = useTemplateRef('viewport')
// Keep interactive controls outside the listbox options.
const portraits = useTemplateRef<InstanceType<typeof CharacterPortrait>[]>('portraits')
const failedPortraits = computed(() => portraits.value?.filter(portrait => portrait.canRetry) ?? [])

function retryImages() {
  for (const portrait of failedPortraits.value) portrait.retry()
}

const rowHeight = 72
const buffer = 3
const offset = ref(0)
const active = ref(-1)
const start = computed(() => Math.max(0, Math.floor(offset.value / rowHeight) - buffer))
// The viewport fits at most five full rows plus one partially visible row.
const visible = computed(() => items.value.slice(start.value, start.value + 6 + buffer * 2))
const selected = computed(() => items.value[active.value])
const activeId = computed(() => selected.value ? props.listId + '-' + selected.value.id : undefined)

function onScroll() {
  const box = viewport.value!
  offset.value = box.scrollTop
  const bottom = box.scrollTop + box.clientHeight
  if (active.value * rowHeight >= bottom || (active.value + 1) * rowHeight <= box.scrollTop) {
    active.value = -1
  }
  if (!failed.value && box.scrollHeight - bottom <= buffer * rowHeight) void loadMore()
}

function move(step: number) {
  const box = viewport.value
  if (!box || !items.value.length) return
  const next = active.value < 0 ? Math.ceil(box.scrollTop / rowHeight) : active.value + step
  active.value = Math.max(0, Math.min(next, items.value.length - 1))
  const top = active.value * rowHeight
  if (top < box.scrollTop) box.scrollTop = top
  else if (top + rowHeight > box.scrollTop + box.clientHeight) {
    box.scrollTop = top + rowHeight - box.clientHeight
  }
  onScroll()
}

defineExpose({ move, selected, activeId })
</script>
