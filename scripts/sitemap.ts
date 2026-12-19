import { characterPath, listingPath, type CharacterIdentity } from '../app/core/utils/urls.ts'

interface Listing {
    info: { count: number, pages: number }
    results: CharacterIdentity[]
}

export async function collectUrls(site: string, load: (page: number) => Promise<Listing>) {
    const urls = new Set<string>()
    const characters = new Map<number, string>()
    let pages = 1
    let count = 0
    for (let page = 1; page <= pages; page++) {
        const { info, results } = await load(page)
        if (page === 1) {
            pages = info.pages
            count = info.count
        }
        if (!Number.isSafeInteger(count) || !Number.isSafeInteger(pages) || pages < 1 || pages > count
            || info.pages !== pages || info.count !== count || !Array.isArray(results) || !results.length) {
            throw new Error(`Invalid or changing pagination on page ${page}`)
        }
        urls.add(site + listingPath(page))
        for (const character of results) {
            if (!Number.isSafeInteger(character.id) || !character.name?.trim()) throw new Error('Invalid character')
            const url = site + characterPath(character)
            if (characters.has(character.id) && characters.get(character.id) !== url) {
                throw new Error(`Conflicting names for ID ${character.id}`)
            }
            characters.set(character.id, url)
            urls.add(url)
        }
    }
    if (characters.size !== count) throw new Error(`Incomplete sitemap: ${characters.size} of ${count} characters`)
    return urls
}

export function sitemapXml(urls: Set<string>) {
    const entries = Array.from(urls, url => {
        const escaped = url.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;').replaceAll("'", '&apos;')
        return `  <url><loc>${escaped}</loc></url>`
    })
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries, '</urlset>', '',
    ].join('\n')
}
