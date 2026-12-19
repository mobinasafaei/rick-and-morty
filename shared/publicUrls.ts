function requiredUrl(name: string, value: unknown, originOnly = false) {
    if (value == null || value === '') throw new Error(`${name} is required`)

    const url = typeof value === 'string' && /^https?:\/\/[^/\\\s?#@]+(?:\/[^\\\s?#]*)?$/i.test(value)
        ? URL.parse(value)
        : null
    if (!url || (originOnly && url.pathname !== '/')) {
        const format = originOnly ? 'origin without a path' : 'base URL'
        throw new Error(`${name} must be an absolute HTTP(S) ${format} without credentials, query or fragment`)
    }
    return originOnly ? url.origin : url.href.replace(/\/+$/, '')
}

export function publicUrls(config: { siteUrl?: unknown, apiBase?: unknown }) {
    return {
        siteUrl: requiredUrl('NUXT_PUBLIC_SITE_URL', config.siteUrl, true),
        apiBase: requiredUrl('NUXT_PUBLIC_API_BASE', config.apiBase),
    }
}
