<template>
  <NuxtLink
    :to="characterPath(character)"
    :prefetch="false"
    class="flex items-center gap-3 px-4 hover:bg-input aria-selected:bg-input"
  >
    <CharacterPortrait
      ref="portrait"
      thumbnail
      lazy
      :src="character.image"
      :name="character.name"
      class="size-12 shrink-0 bg-image-placeholder"
    />
    <div class="min-w-0 flex-1">
      <div class="truncate font-medium">{{ character.name }}</div>
      <CharacterStatus
        :status="character.status"
        :species="character.species"
        class="max-w-full text-sm [&>span:last-child]:truncate"
      />
    </div>
    <span class="text-sm text-primary max-sm:sr-only">View details</span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { characterPath } from '~/core/utils/urls'
import type { CharacterSummary } from '../../character'
import CharacterPortrait from '../shared/CharacterPortrait.vue'
import CharacterStatus from '../shared/CharacterStatus.vue'

defineProps<{ character: CharacterSummary }>()
const portrait = useTemplateRef<InstanceType<typeof CharacterPortrait>>('portrait')
const canRetry = computed(() => portrait.value?.canRetry)
defineExpose({ canRetry, retry: () => portrait.value?.retry() })
</script>
