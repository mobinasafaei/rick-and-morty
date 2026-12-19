import { publicUrls } from '#shared/publicUrls'
import type { H3Event } from 'h3'

// Cloudflare's 429 responses can omit CORS headers, hiding the status from browser fetch.
export async function fetchCharacterApi(event: H3Event, path: string, query?: { name: string, page: number }) {
    setResponseHeader(event, 'Cache-Control', 'no-store')
    const response = await $fetch.raw(path, {
        query,
        baseURL: publicUrls(useRuntimeConfig(event).public).apiBase,
        retry: false,
        ignoreResponseError: true,
        timeout: 30_000,
    })
    if (!response.ok) {
        const retryAfter = response.headers.get('retry-after')
        if (retryAfter) event.node.res.setHeader('Retry-After', retryAfter)
        throw createError({ statusCode: response.status, statusMessage: 'Character lookup failed' })
    }
    return response._data
}
