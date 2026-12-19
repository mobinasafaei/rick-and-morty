export const productionSiteUrl = 'https://rick-and-morty-mobina-safaei.netlify.app'

export interface CharacterIdentity {
    id: number
    name: string
}

export function validId(value: unknown): boolean {
    return typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
}

export function slugify(name: string) {
    return name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
        .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'character'
}

export function characterPath({ id, name }: CharacterIdentity) {
    if (!validId(String(id))) throw new RangeError('Invalid character ID')
    return `/characters/${id}/${slugify(name)}`
}

export function listingPath(page: number, name = '') {
    const query = new URLSearchParams()
    if (name.trim()) query.set('name', name.trim())
    if (page > 1) query.set('page', String(page))
    return query.size ? `/?${query}` : '/'
}

export function listingCanonical(site: string, page: number, name = '') {
    return name.trim() ? undefined : site + listingPath(page)
}

export function siteOrigin(value: string) {
    if (!/^https?:\/\/[^/?#]+\/?$/i.test(value)) throw new Error('Set NUXT_PUBLIC_SITE_URL to the absolute site origin')
    const url = new URL(value)
    if (url.username || url.password || url.pathname !== '/') {
        throw new Error('Set NUXT_PUBLIC_SITE_URL to the absolute site origin')
    }
    return url.origin
}
