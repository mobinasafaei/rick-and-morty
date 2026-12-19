<template>
  <div class="relative overflow-hidden rounded-lg">
    <span
      v-if="src && status === 'loading'"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 motion-safe:animate-pulse motion-safe:bg-white/10"
    />
    <img
      v-if="!hasError"
      :key="portraitSrc"
      ref="image"
      :src="portraitSrc"
      :loading="lazy ? 'lazy' : 'eager'"
      :fetchpriority="priority && !lazy ? 'high' : undefined"
      :decoding="lazy ? 'async' : undefined"
      width="300"
      height="300"
      alt=""
      class="relative size-full object-cover"
      @load="status = 'loaded'"
      @error="status = 'error'"
    >
    <div v-else class="flex size-full flex-col items-center justify-center gap-2">
      <span aria-hidden="true" class="text-4xl font-medium">{{ initial }}</span>
      <button
        v-if="canRetry && !thumbnail"
        type="button"
        :aria-label="`Reload image for ${name}`"
        class="relative z-10 rounded-lg bg-background px-4 py-3 text-sm font-medium text-primary hover:underline focus-visible:outline-2"
        @click="retry"
      >
        Reload image
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { publicUrls } from '#shared/publicUrls'

const avatarBase = publicUrls(useRuntimeConfig().public).apiBase + '/character/avatar/'
const props = defineProps<{ src?: string, name: string, lazy?: boolean, priority?: boolean, thumbnail?: boolean }>()
const { netlifyAvatars } = useAppConfig()
const portraitSrc = computed(() => {
  const { src, thumbnail } = props
  if (import.meta.dev || !netlifyAvatars || !src || !src.startsWith(avatarBase)
      || !/^\d+\.jpeg$/.test(src.slice(avatarBase.length))) return src

  return `/.netlify/images?url=${encodeURIComponent(src)}${thumbnail ? '&w=96' : ''}`
})
const image = useTemplateRef('image')

const status = ref<'loading' | 'loaded' | 'error'>('loading')
const canRetry = computed(() => !!props.src && status.value === 'error')
const hasError = computed(() => !props.src || canRetry.value)
const initial = computed(() => props.name.trim().charAt(0) || '?')

function retry() {
  if (canRetry.value) status.value = 'loading'
}

defineExpose({ canRetry, retry })

watch(portraitSrc, () => { status.value = 'loading' })

onMounted(() => {
  if (image.value?.complete) status.value = image.value.naturalWidth ? 'loaded' : 'error'
})
</script>
