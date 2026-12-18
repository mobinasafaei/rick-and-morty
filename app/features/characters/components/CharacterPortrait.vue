<template>
  <div
    ref="portrait"
    class="overflow-hidden rounded-lg"
    :class="{ 'motion-safe:animate-pulse': src && status === 'loading' }"
  >
    <img
      v-if="showImage"
      :key="src"
      ref="image"
      :src="src"
      :loading="lazy ? 'lazy' : 'eager'"
      :fetchpriority="priority && !lazy ? 'high' : undefined"
      :decoding="lazy ? 'async' : undefined"
      alt=""
      class="size-full object-cover"
      @load="status = 'loaded'"
      @error="status = 'error'"
    >
    <div v-else-if="hasError" class="flex size-full flex-col items-center justify-center gap-2">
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
import { usePortraitVisibility } from '../composables/usePortraitVisibility'

const props = defineProps<{ src?: string, name: string, lazy?: boolean, priority?: boolean, thumbnail?: boolean }>()
const portrait = useTemplateRef('portrait')
const image = useTemplateRef('image')
const visible = usePortraitVisibility(portrait, props)
const status = ref<'loading' | 'loaded' | 'error'>('loading')
const canRetry = computed(() => !!props.src && status.value === 'error')
const hasError = computed(() => !props.src || canRetry.value)
const showImage = computed(() => visible.value && !hasError.value)
const initial = computed(() => props.name.trim().charAt(0) || '?')

function retry() {
  // Remount the failed image with its original URL and browser cache policy.
  if (canRetry.value) status.value = 'loading'
}

defineExpose({ canRetry, retry })

watch(() => props.src, () => { status.value = 'loading' })

onMounted(() => {
  // The image may have finished loading before hydration.
  if (image.value?.complete) status.value = image.value.naturalWidth ? 'loaded' : 'error'
})
</script>
