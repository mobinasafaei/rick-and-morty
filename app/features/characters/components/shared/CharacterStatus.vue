<template>
  <span class="inline-flex items-center gap-2 text-base font-normal">
    <span
      aria-hidden="true"
      class="size-3 shrink-0 rounded-full"
      :class="statusColors[status]"
    />
    <span>{{ status === 'unknown' ? 'Unknown' : status }}<template v-if="species">-{{ species }}</template></span>
  </span>
</template>

<script setup lang="ts">
import type { CharacterStatus } from '../../character'

defineProps<{ status: CharacterStatus, species?: string }>()

const statusColors: Record<CharacterStatus, string> = {
  Alive: 'bg-alive',
  Dead: 'bg-dead',
  unknown: 'bg-muted',
}
</script>
