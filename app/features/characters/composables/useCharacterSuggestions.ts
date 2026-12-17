import type { CharacterSummary } from '../character'
import { useCharacters } from './useCharacters'

// Each dropdown instance owns one query and its paginated requests.
export function useCharacterSuggestions(name: string) {
  const { fetchAllCharacters } = useCharacters()
  const items = shallowRef<CharacterSummary[]>([])
  const count = ref<number>()
  const pending = ref(false)
  const failed = ref(false)
  const controller = new AbortController()
  let page = 1
  let pages = 1

  async function loadMore() {
    if (pending.value || page > pages) return
    pending.value = true
    failed.value = false
    const { signal } = controller
    try {
      const { results, info } = await fetchAllCharacters({ name, page }, signal)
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
      pending.value = false
    }
  }

  onBeforeUnmount(() => controller.abort())
  void loadMore()
  return { items, count, pending, failed, loadMore }
}
