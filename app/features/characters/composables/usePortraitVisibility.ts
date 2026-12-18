const maxConcurrent = 3
const scrollDelay = 150
const pending = new Set<() => void>()
const loading = new Set<Element>()
let mounted = 0
let timer: number | undefined

function drain() {
  if (timer !== undefined) return
  for (const start of pending) {
    if (loading.size >= maxConcurrent) break
    pending.delete(start)
    start()
  }
}

function pause() {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    timer = undefined
    drain()
  }, scrollDelay)
}

export function usePortraitVisibility(
  portrait: Readonly<Ref<HTMLElement | null>>,
  props: { src?: string, lazy?: boolean },
  status: Readonly<Ref<'loading' | 'loaded' | 'error'>>,
) {
  const activated = ref(false)

  onMounted(() => {
    // Capture scroll events from the suggestions panel as well as the window.
    if (++mounted === 1) window.addEventListener('scroll', pause, { capture: true, passive: true })

    watch([portrait, () => props.src, () => props.lazy, status], ([target, src, lazy, state], _, onCleanup) => {
      if (state !== 'loading') return
      activated.value = false
      if (!target || !src) return

      let observer: IntersectionObserver | undefined
      const start = () => {
        observer?.disconnect()
        observer = undefined
        loading.add(target)
        activated.value = true
      }

      onCleanup(() => {
        observer?.disconnect()
        observer = undefined
        pending.delete(start)
        // Let all departing cards clean up before filling free slots.
        if (loading.delete(target)) queueMicrotask(drain)
      })

      // Count eager SSR images already in flight before admitting lazy requests.
      if (!lazy) return start()

      if (typeof IntersectionObserver === 'undefined') {
        pending.add(start)
        drain()
        return
      }

      observer = new IntersectionObserver(entries => {
        if (!observer) return
        if (!entries.at(-1)?.isIntersecting) {
          pending.delete(start)
          return
        }
        pending.add(start)
        if (timer === undefined) pause()
      })
      observer.observe(target)
    }, { immediate: true })
  })

  onUnmounted(() => {
    if (--mounted === 0) {
      window.removeEventListener('scroll', pause, true)
      window.clearTimeout(timer)
      timer = undefined
    }
  })

  return computed(() => !props.lazy || activated.value)
}
