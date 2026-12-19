export function useRetryCountdown(retryAt: () => number | undefined) {
  const remaining = ref<number | undefined>(retryAt() ? undefined : 0)

  function startCountdown(deadline = 0) {
    let timer: ReturnType<typeof setTimeout>

    function tick() {
      const secondsLeft = Math.ceil((deadline - Date.now()) / 1000)
      remaining.value = Math.max(0, secondsLeft)
      if (secondsLeft > 0) timer = setTimeout(tick, 1000)
    }

    onWatcherCleanup(() => clearTimeout(timer))
    tick()
  }

  onMounted(() => {
    watch(retryAt, startCountdown, { immediate: true })
  })

  return { remaining }
}
