import { useApiError } from '~/core/composables/useApiError'
import { useCharacters } from './useCharacters'

import type { CharacterSummary } from '../character'

export function useCharacterSuggestions(query: Readonly<Ref<string>>) {
  const { fetchCharacters } = useCharacters()

  const items = shallowRef<CharacterSummary[]>([])
  const count = ref<number>()
  const pending = ref(false)
  const error = shallowRef<unknown>()

  const { rateLimit } = useApiError(error)

  let controller: AbortController | undefined
  let nextPage = 1
  let totalPages = 1

  function reset() {
    items.value = []
    count.value = undefined
    error.value = undefined
    pending.value = false

    nextPage = 1
    totalPages = 1
  }

  function handleError(cause: unknown) {
    if (nextPage === 1 && isNuxtError(cause) && cause.statusCode === 404) {
      totalPages = 0
      return
    }

    error.value = cause
  }

  async function loadMore() {
    if (!controller || pending.value || nextPage > totalPages) return

    const { signal } = controller

    pending.value = true
    error.value = undefined

    try {
      const { results, info } = await fetchCharacters(
        { name: query.value, page: nextPage },
        signal,
      )

      if (signal.aborted) return

      items.value = [...items.value, ...results]
      count.value = info.count

      totalPages = results.length ? info.pages : 0
      nextPage++
    } catch (cause) {
      if (!signal.aborted) handleError(cause)
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }

  watch(query, (name, _, onCleanup) => {
    reset()

    if (!name) return

    controller = new AbortController()

    onCleanup(() => {
      controller?.abort()
      controller = undefined
    })

    void loadMore()
  }, { immediate: true })

  return {
    items,
    count,
    pending,
    error,
    rateLimit,
    loadMore,
  }
}
