import { publicUrls } from '#shared/publicUrls'
export const useApi = (baseURL = publicUrls(useRuntimeConfig().public).apiBase) => {
    const api = $fetch.create({ baseURL, retry: false })

    return async function get<T>(path: string, signal: AbortSignal, query?: Record<string, unknown>): Promise<T> {
        const timeout = AbortSignal.timeout(30_000)
        try {
            return await api<T>(path, { query, signal: AbortSignal.any([signal, timeout]) })
        } catch (error) {
            signal.throwIfAborted()
            const { statusCode, response } = error as { statusCode?: number, response?: Response }
            const delay = response?.headers.get('retry-after')
            const retryAt = delay && /^\d+$/.test(delay) ? Date.now() + Number(delay) * 1000 : Date.parse(delay ?? '')
            throw createError({
                data: statusCode === 429 && Number.isFinite(retryAt) ? { retryAt } : undefined,
                statusCode: timeout.aborted ? 504 : statusCode ?? 502,
                statusMessage: statusCode === 404 ? 'Resource not found' : 'Character service unavailable',
            })
        }
    }
}
