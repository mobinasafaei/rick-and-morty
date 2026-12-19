import { characterPath, listingCanonical } from '~/core/utils/urls'
import type { CharacterDetails, CharacterSummary } from '../character'

export const siteName = 'Rick and Morty Characters'

export function pageTitle(title?: string | null) {
    if (!title) return siteName
    return title === siteName || title.startsWith(siteName + ' – Page ') ? title : `${title} | ${siteName}`
}

export interface PageSeo {
    title: string
    description: string
    canonical?: string
    image?: string
    imageAlt?: string
    graph?: object[]
}

export function listingTitle(page: number, name: string) {
    const title = name ? `Search Results for "${name}"` : siteName
    return page > 1 ? `${title} – Page ${page}` : title
}

export function listingSeo(site: string, page: number, name: string, results: CharacterSummary[]): PageSeo {
    const title = listingTitle(page, name)
    const intro = page > 1 ? `Explore page ${page} of the Rick and Morty character directory.` : 'Browse Rick and Morty characters.'
    const description = name
        ? `Find Rick and Morty characters matching "${name}"${page > 1 ? ` on page ${page}` : ''}.`
        : `${intro} Find species, status, last known locations and episode appearances.`
    const canonical = listingCanonical(site, page, name)
    if (!canonical) return { title, description }

    const website = { '@id': site + '/#website' }
    const list = { '@id': canonical + '#characters' }
    return {
        title, description, canonical,
        graph: [
            ...page === 1 ? [{ '@type': 'WebSite', ...website, name: siteName, url: site + '/' }] : [],
            {
                '@type': 'CollectionPage', '@id': canonical + '#page', url: canonical,
                name: title, description, isPartOf: website, mainEntity: list,
            },
            {
                '@type': 'ItemList', ...list, numberOfItems: results.length,
                itemListElement: results.map((character, index) => ({
                    '@type': 'ListItem', position: index + 1,
                    name: character.name, url: site + characterPath(character),
                })),
            },
        ],
    }
}

export function detailSeo(site: string, details: CharacterDetails): PageSeo {
    const { character, location, locationName } = details
    const { name, species, status } = character
    const place = location?.name || locationName
    const canonical = site + characterPath(character)
    const image = /^https?:\/\//i.test(character.image) ? character.image : undefined
    const description = [
        `${name} in Rick and Morty.`,
        species && species.toLowerCase() !== 'unknown' && `Species: ${species}.`,
        status !== 'unknown' && `Status: ${status}.`,
        place && place.toLowerCase() !== 'unknown' && `Last known location: ${place}.`,
        details.episodes.length > 0 && 'Explore episode appearances.',
    ].filter(Boolean).join(' ')
    const entity = { '@id': canonical + '#character' }
    const breadcrumb = { '@id': canonical + '#breadcrumb' }
    return {
        title: name, description, canonical, image, imageAlt: image ? name : undefined,
        graph: [
            {
                '@type': 'WebPage', '@id': canonical + '#page', url: canonical, name, description,
                isPartOf: { '@id': site + '/#website' }, mainEntity: entity, breadcrumb,
            },
            { '@type': 'Person', ...entity, name, url: canonical, image, description },
            {
                '@type': 'BreadcrumbList', ...breadcrumb,
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: siteName, item: site + '/' },
                    { '@type': 'ListItem', position: 2, name, item: canonical },
                ],
            },
        ],
    }
}
