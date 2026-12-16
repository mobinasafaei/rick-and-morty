export function getResourceId(url: unknown, resource: 'episode' | 'location'): number | null {
    if (typeof url !== 'string') return null
    try {
        const { protocol, pathname } = new URL(url, 'https://rickandmortyapi.com')
        if (protocol !== 'https:' && protocol !== 'http:') return null
        const match = pathname.match(/^\/(?:api\/)?(episode|location)\/([1-9]\d*)\/?$/)
        if (!match || match[1] !== resource) return null
        const id = Number(match[2])
        return Number.isSafeInteger(id) ? id : null
    } catch {
        return null
    }
}
