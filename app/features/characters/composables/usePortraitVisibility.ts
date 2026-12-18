const threshold = 0.5
const preloadDistance = 350
const mobileTiming = { idle: 80, maxWait: 200 }
const desktopTiming = { idle: 120, maxWait: 300 }

// Shared across mounted portraits only. Nested scroll containers still clip their images.
const targets = new Map<Element, (intersecting: boolean) => void>()
const pending = new Set<() => void>()
let observer: IntersectionObserver | undefined

function onScroll() {
  for (const restart of pending) restart()
}

function observePortrait(target: Element, activate: () => void) {
  observer ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      targets.get(entry.target)?.(entry.intersectionRatio >= threshold)
    }
  }, { threshold, rootMargin: `0px 0px ${preloadDistance}px` })

  const mobile = window.matchMedia('(width < 40rem)')
  let idleTimer: number | undefined
  let maxTimer: number | undefined

  function cancel() {
    window.clearTimeout(idleTimer)
    window.clearTimeout(maxTimer)
    if (pending.delete(restart) && !pending.size) window.removeEventListener('scroll', onScroll, true)
  }

  function stop() {
    cancel()
    observer?.unobserve(target)
    targets.delete(target)
    if (!targets.size) {
      observer?.disconnect()
      observer = undefined
    }
  }

  function show() {
    stop()
    activate()
  }

  function restart() {
    window.clearTimeout(idleTimer)
    idleTimer = window.setTimeout(show, mobile.matches ? mobileTiming.idle : desktopTiming.idle)
  }

  targets.set(target, intersecting => {
    if (!intersecting) return cancel()
    if (pending.has(restart)) return

    if (!pending.size) window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    pending.add(restart)
    // Scrolling postpones idle activation without extending the maximum wait.
    maxTimer = window.setTimeout(show, mobile.matches ? mobileTiming.maxWait : desktopTiming.maxWait)
    restart()
  })
  observer.observe(target)
  return stop
}

export function usePortraitVisibility(
  portrait: Readonly<Ref<HTMLElement | null>>,
  props: { src?: string, lazy?: boolean },
) {
  const activated = ref(false)

  onMounted(() => {
    watch([portrait, () => props.src, () => props.lazy], ([target, src, lazy], _, onCleanup) => {
      activated.value = false
      if (!target || !src || !lazy) return
      if (typeof IntersectionObserver === 'undefined') {
        activated.value = true
        return
      }
      onCleanup(observePortrait(target, () => { activated.value = true }))
    }, { immediate: true })
  })

  return computed(() => !props.lazy || activated.value)
}
