<template>
  <nav
    v-if="totalPages > 1"
    aria-label="Pagination"
    class="flex items-center justify-between sm:justify-center sm:gap-2 text-base font-medium text-pagination"
  >
    <template v-for="item in links" :key="item.label">
      <span v-if="!item.page && !item.icon" aria-hidden="true" class="w-3 text-center leading-none sm:w-6">…</span>
      <span v-else-if="!item.page && item.icon" class="control cursor-not-allowed" aria-hidden="true">
        <BaseIcon :name="item.icon" />
      </span>
      <NuxtLink
        v-else-if="item.page"
        :to="pagePath(item.page)"
        :aria-label="item.label"
        :aria-current-value="!item.icon && item.page === page ? 'page' : 'false'"
        class="control"
        :class="{ 'text-white': item.icon }"
      >
        <BaseIcon v-if="item.icon" :name="item.icon" />
        <template v-else>{{ item.page }}</template>
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
import type { IconName } from '~/core/constants/icons'
import { getPaginationItems } from '~/core/utils/getPaginationItems'
import BaseIcon from './BaseIcon.vue'

const { modelValue, totalPages, pagePath } = defineProps<{
  modelValue: number
  totalPages: number
  pagePath: (page: number) => string
}>()

interface PaginationLink {
  label: string
  page?: number
  icon?: IconName
}

const page = computed(() => Math.max(1, Math.min(modelValue, totalPages)))
const links = computed<PaginationLink[]>(() => [
  { label: 'First page', page: page.value > 1 ? 1 : undefined, icon: 'chevron-double-left' },
  { label: 'Previous page', page: page.value > 1 ? page.value - 1 : undefined, icon: 'chevron-left' },
  ...getPaginationItems(page.value, totalPages).map(item =>
    typeof item === 'number' ? { label: `Page ${item}`, page: item } : { label: item },
  ),
  { label: 'Next page', page: page.value < totalPages ? page.value + 1 : undefined, icon: 'chevron-right' },
  { label: 'Last page', page: page.value < totalPages ? totalPages : undefined, icon: 'chevron-double-right' },
])
</script>

<style scoped>
@reference "../../assets/css/main.css";

.control {
  @apply inline-flex size-6 shrink-0 leading-none max-[319px]:size-5 items-center justify-center rounded-full transition-colors
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary;
}

a.control {
  @apply hover:bg-surface hover:text-white;
}

a[aria-current="page"] {
  @apply cursor-default bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground;
}
</style>
