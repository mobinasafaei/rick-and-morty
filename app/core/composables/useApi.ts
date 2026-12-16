export const useApi = () => {
    const api = $fetch.create({ baseURL: useRuntimeConfig().public.apiBase, retry: false })

    return async function get<T>(path: string, signal: AbortSignal, query?: Record<string, unknown>): Promise<T> {
        const timeout = AbortSignal.timeout(30_000)
        try {
            return await api<T>(path, { query, signal: AbortSignal.any([signal, timeout]) })
        } catch (error) {
            signal.throwIfAborted()
            const { statusCode } = error as { statusCode?: number }
            throw createError({
                statusCode: timeout.aborted ? 504 : statusCode ?? 502,
                statusMessage: statusCode === 404 ? 'Resource not found' : 'Character service unavailable',
            })
        }
    }
}
