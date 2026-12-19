export interface RateLimit {
  retryAt?: number
}

// A single manual refresh retries both related resources. Respect the later deadline.
export function getRateLimit(...errors: unknown[]): RateLimit | undefined {
  let limit: RateLimit | undefined
  for (const error of errors) {
    if (!isNuxtError(error) || error.statusCode !== 429) continue
    limit ??= {}
    const retryAt = (error.data as RateLimit | undefined)?.retryAt
    if (typeof retryAt === 'number' && retryAt > (limit.retryAt ?? 0)) limit.retryAt = retryAt
  }
  return limit
}
