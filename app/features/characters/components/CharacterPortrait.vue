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
    <span v-else-if="hasError" aria-hidden="true" class="grid size-full place-items-center text-4xl font-medium">
      {{ initial }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { usePortraitVisibility } from '../composables/usePortraitVisibility'

const props = defineProps<{ src?: string, name: string, lazy?: boolean, priority?: boolean }>()
const portrait = useTemplateRef('portrait')
const image = useTemplateRef('image')
const visible = usePortraitVisibility(portrait, props)
const status = ref<'loading' | 'loaded' | 'error'>('loading')
const hasError = computed(() => !props.src || status.value === 'error')
const showImage = computed(() => visible.value && !hasError.value)
const initial = computed(() => props.name.trim().charAt(0) || '?')

watch(() => props.src, () => { status.value = 'loading' })

onMounted(() => {
  // The image may have finished loading before hydration.
  if (image.value?.complete) status.value = image.value.naturalWidth ? 'loaded' : 'error'
})
</script>
