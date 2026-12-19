<template>
  <div role="alert" :class="{ 'text-center': rateLimit }">
    <slot :remaining="remaining">
      <p>
        {{ rateLimit ? 'Too many requests. Please wait before trying again.' : message }}
        <span v-if="shownPage">Showing page {{ shownPage }}.</span>
      </p>
      <button type="button" class="text-primary underline" :disabled="pending || remaining !== 0" @click="emit('retry')">
        {{ remaining ? `Try again in ${remaining}s` : 'Try again' }}
      </button>
    </slot>
  </div>
</template>

<script setup lang="ts">
import { useRetryCountdown } from '~/core/composables/useRetryCountdown'
import type { RateLimit } from '~/core/utils/getRateLimit'

const props = defineProps<{ rateLimit?: RateLimit, message?: string, shownPage?: number, pending?: boolean }>()
const emit = defineEmits<{ retry: [] }>()

const { remaining } = useRetryCountdown(() => props.rateLimit?.retryAt)
</script>
