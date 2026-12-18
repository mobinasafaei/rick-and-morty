import type { CharacterSummary } from '../character'
import { useCharacters } from './useCharacters'

export function useCharacterSuggestions(suggestionsQuery: Ref<string>) {
  const { fetchAllCharacters } = useCharacters()
  const items = shallowRef<CharacterSummary[]>([])
  const count = ref<number>()
  const pending = ref(false)
  const failed = ref(false)
  let controller: AbortController | undefined
  let page = 1
  let pages = 1

  async function loadMore() {
    if (!controller || pending.value || page > pages) return
    pending.value = true
    failed.value = false
    const { signal } = controller
    try {
      const { results, info } = await fetchAllCharacters({ name: suggestionsQuery.value, page }, signal)
      if (signal.aborted) return
      items.value = items.value.concat(results)
      count.value = info.count
      pages = results.length ? info.pages : 0
      page++
    } catch (error) {
      if (signal.aborted) return
      if (page === 1 && (error as { statusCode?: number }).statusCode === 404) pages = 0
      else failed.value = true
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }

  watch(suggestionsQuery, (query, _, onCleanup) => {
    items.value = []
    count.value = undefined
    failed.value = false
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

  return { items, count, pending, failed, loadMore }
}
