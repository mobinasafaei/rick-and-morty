<template>
  <nav
    v-if="totalPages > 1"
    aria-label="Pagination"
    class="flex items-center justify-center gap-0 min-[400px]:gap-1 min-[448px]:gap-2 text-base font-medium text-pagination"
  >
    <button
      type="button"
      class="navigation"
      aria-label="First page"
      :disabled="page === 1"
      @click="model = 1"
    >
      <BaseIcon name="chevron-double-left" />
    </button>
    <button
      type="button"
      class="navigation"
      aria-label="Previous page"
      :disabled="page === 1"
      @click="model = page - 1"
    >
      <BaseIcon name="chevron-left" />
    </button>

    <template v-for="item in items" :key="item">
      <button
        v-if="typeof item === 'number'"
        type="button"
        :aria-label="`Page ${item}`"
        :aria-current="item === page ? 'page' : undefined"
        @click="model = item"
      >
        {{ item }}
      </button>
      <span v-else aria-hidden="true" class="w-3 text-center leading-none sm:w-6">…</span>
    </template>

    <button
      type="button"
      class="navigation"
      aria-label="Next page"
      :disabled="page === totalPages"
      @click="model = page + 1"
    >
      <BaseIcon name="chevron-right" />
    </button>
    <button
      type="button"
      class="navigation"
      aria-label="Last page"
      :disabled="page === totalPages"
      @click="model = totalPages"
    >
      <BaseIcon name="chevron-double-right" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getPaginationItems } from '~/core/utils/getPaginationItems'
import BaseIcon from './BaseIcon.vue'

const model = defineModel<number>({ required: true })
const { totalPages } = defineProps<{ totalPages: number }>()

const page = computed(() => Math.max(1, Math.min(model.value, totalPages)))
const items = computed(() => getPaginationItems(page.value, totalPages))
</script>

<style scoped>
@reference "../../assets/css/main.css";

button {
  @apply inline-flex size-6 shrink-0 cursor-pointer leading-none max-[319px]:size-5 items-center justify-center rounded-full transition-colors
         enabled:hover:bg-surface enabled:hover:text-white
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
         disabled:cursor-not-allowed disabled:text-pagination;
}

button.navigation:enabled {
  @apply text-white;
}

button[aria-current="page"] {
  @apply cursor-default bg-primary text-primary-foreground enabled:hover:bg-primary enabled:hover:text-primary-foreground;
}
</style>
