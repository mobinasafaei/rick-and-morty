export function unwrapResult<T>(result: PromiseSettledResult<T>, fallback: T): { data: T, failed: boolean, error: unknown } {
    if (result.status === 'fulfilled') {
        return {
            data: result.value,
            failed: false,
            error: undefined,
        }
    }

    return {
        data: fallback,
        failed: true,
        error: result.reason,
    }
}
