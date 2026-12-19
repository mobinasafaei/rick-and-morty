import { getRateLimit } from '~/core/utils/getRateLimit'

export function useApiError(error: Ref<unknown>) {
  const statusCode = computed(() => isNuxtError(error.value) ? error.value.statusCode : undefined)
  const notFound = computed(() => statusCode.value === 404)
  const rateLimit = computed(() => getRateLimit(error.value))

  function applyResponseHeaders() {
    if (!import.meta.server || !error.value) return

    setResponseStatus(statusCode.value ?? 500)
    const retryAt = rateLimit.value?.retryAt
    if (retryAt) useResponseHeader('Retry-After').value = new Date(retryAt).toUTCString()
  }

  return { statusCode, notFound, rateLimit, applyResponseHeaders }
}
