import { getRateLimit } from '../utils/getRateLimit'
import type { CharacterSummary } from '../character'
import { useCharacters } from './useCharacters'

export function useCharacterSuggestions(suggestionsQuery: Ref<string>) {
  const { fetchAllCharacters } = useCharacters()
  const items = shallowRef<CharacterSummary[]>([])
  const count = ref<number>()
  const pending = ref(false)
  const error = shallowRef<unknown>()
  const rateLimit = computed(() => getRateLimit(error.value))
  let controller: AbortController | undefined
  let page = 1
  let pages = 1

  async function loadMore() {
    if (!controller || pending.value || page > pages) return
    pending.value = true
    error.value = undefined
    const { signal } = controller
    try {
      const { results, info } = await fetchAllCharacters({ name: suggestionsQuery.value, page }, signal)
      if (signal.aborted) return
      items.value = items.value.concat(results)
      count.value = info.count
      pages = results.length ? info.pages : 0
      page++
    } catch (cause) {
      if (signal.aborted) return
      if (page === 1 && (cause as { statusCode?: number }).statusCode === 404) pages = 0
      else error.value = cause
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }

  watch(suggestionsQuery, (query, _, onCleanup) => {
    items.value = []
    count.value = undefined
    error.value = undefined
    pending.value = false
    page = 1
    pages = 1
    if (!query) return

    controller = new AbortController()
    onCleanup(() => {
      controller?.abort()
      controller = undefined
    })
    void loadMore()
  }, { immediate: true })

  return { items, count, pending, error, rateLimit, loadMore }
}
