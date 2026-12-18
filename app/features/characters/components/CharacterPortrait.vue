<template>
  <div
    ref="portrait"
    class="overflow-hidden rounded-lg"
    :class="{ 'motion-safe:animate-pulse': src && status === 'loading' }"
  >
    <img
      v-if="src && status !== 'error' && (!lazy || visible)"
      :key="src"
      ref="image"
      :src="src"
      :loading="lazy ? 'lazy' : 'eager'"
      :decoding="lazy ? 'async' : undefined"
      alt=""
      class="size-full object-cover"
      @load="status = 'loaded'"
      @error="status = 'error'"
    >
    <span v-else-if="!src || status === 'error'" aria-hidden="true" class="grid size-full place-items-center text-4xl font-medium">
      {{ name.trim().charAt(0) }}
    </span>
  </div>
</template>

<script lang="ts">
// Capture nested scroll events too, including the search dropdown.
const pendingPortraits = new Set<() => void>()

function onScroll() {
  for (const restart of pendingPortraits) restart()
}
</script>

<script setup lang="ts">
const props = defineProps<{ src?: string, name: string, lazy?: boolean }>()
const portrait = useTemplateRef('portrait')
const visible = ref(false)
const image = useTemplateRef('image')
const status = ref<'loading' | 'loaded' | 'error'>('loading')

onMounted(() => {
  watch([() => props.src, () => props.lazy], ([src, lazy], _, onCleanup) => {
    status.value = 'loading'
    visible.value = false
    if (!src || !lazy || !portrait.value) return

    if (typeof IntersectionObserver === 'undefined') {
      visible.value = true
      return
    }

    let idleTimer: ReturnType<typeof setTimeout> | undefined
    let maxWaitTimer: ReturnType<typeof setTimeout> | undefined
    let stopped = false

    function cancel() {
      clearTimeout(idleTimer)
      clearTimeout(maxWaitTimer)
      maxWaitTimer = undefined
      pendingPortraits.delete(restart)
      if (!pendingPortraits.size) window.removeEventListener('scroll', onScroll, true)
    }

    function stop() {
      stopped = true
      cancel()
      observer.disconnect()
    }

    function activate() {
      visible.value = true
      stop()
    }

    function restart() {
      clearTimeout(idleTimer)
      idleTimer = setTimeout(activate, 120)
    }

    const observer = new IntersectionObserver((entries) => {
      if (stopped) return
      for (const entry of entries) {
        if (entry.intersectionRatio < 0.5) {
          cancel()
        } else if (maxWaitTimer === undefined) {
          if (!pendingPortraits.size) window.addEventListener('scroll', onScroll, { capture: true, passive: true })
          pendingPortraits.add(restart)
          // Continuous scrolling only resets the idle timer.
          maxWaitTimer = setTimeout(activate, 300)
          restart()
        }
      }
    }, { threshold: 0.5 })

    observer.observe(portrait.value)
    onCleanup(stop)
  }, { immediate: true })

  // The image may have finished loading before hydration.
  if (image.value?.complete) status.value = image.value.naturalWidth ? 'loaded' : 'error'
})
</script>
