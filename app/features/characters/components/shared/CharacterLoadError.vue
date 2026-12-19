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
import type { RateLimit } from '../../utils/getRateLimit'

const props = defineProps<{ rateLimit?: RateLimit, message?: string, shownPage?: number, pending?: boolean }>()
const emit = defineEmits<{ retry: [] }>()
// Keep a known deadline disabled until hydration can read the client clock.
const remaining = ref<number | undefined>(props.rateLimit?.retryAt ? undefined : 0)

onMounted(() => {
  watch(() => props.rateLimit?.retryAt, (deadline, _, onCleanup) => {
    function tick() {
      remaining.value = Math.max(0, Math.ceil(((deadline ?? 0) - Date.now()) / 1000))
      if (remaining.value) timer = setTimeout(tick, 1000)
    }
    let timer: ReturnType<typeof setTimeout>
    tick()
    onCleanup(() => clearTimeout(timer))
  }, { immediate: true })
})
</script>
