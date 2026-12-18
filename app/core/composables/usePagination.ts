import type { LocationQueryRaw } from 'vue-router'

interface PaginationOptions {
  scrollToTop?: boolean
  focusTarget?: Readonly<Ref<HTMLElement | null>>
}

export function usePagination({ scrollToTop, focusTarget }: PaginationOptions = {}) {
  const route = useRoute()
  const router = useRouter()

  function navigateToPage(value: number, query: LocationQueryRaw = {}) {
    return router.push({
      query: {
        ...route.query,
        ...query,
        page: value > 1 ? String(value) : undefined,
      },
    })
  }

  const page = computed({
    get() {
      const value = route.query.page
      const isValidPage = typeof value === 'string'
        && /^[1-9]\d*$/.test(value)
        && Number.isSafeInteger(Number(value))

      return isValidPage ? Number(value) : 1
    },
    set(value: number) {
      return navigateToPage(value)
    },
  })

  if (focusTarget || scrollToTop) {
    watch(page, () => {
      focusTarget?.value?.focus({ preventScroll: true })
      if (scrollToTop) window.scrollTo({ top: 0 })
    }, { flush: 'post' })
  }

  return { page, navigateToPage }
}
