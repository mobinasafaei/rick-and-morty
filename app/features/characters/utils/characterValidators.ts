import { getResourceId } from './getResourceId'

import type { Character, CharactersResponse, Episode, Location } from '../character'

function invalidResponse(): never {
    throw createError({
        statusCode: 502,
        statusMessage: 'Invalid character service response',
    })
}

function isValidCharacter(character: Character): boolean {
    return Number.isSafeInteger(character?.id)
        && character.id > 0
        && typeof character.name === 'string'
        && character.name.trim().length > 0
        && typeof character.species === 'string'
        && ['Alive', 'Dead', 'unknown'].includes(character.status)
}

export function validateCharactersResponse(data: CharactersResponse): void {
    const { results, info } = data ?? {}

    if (
        !Array.isArray(results)
        || !results.every(isValidCharacter)
        || !Number.isSafeInteger(info?.pages)
        || info.pages < (results.length ? 1 : 0)
    ) {
        invalidResponse()
    }
}

export function validateCharacter(character: Character, id: number) {
    if (!isValidCharacter(character) || character.id !== id) invalidResponse()
}

export function getEpisodeIds(urls: string[]) {
    if (!Array.isArray(urls)) invalidResponse()

    const ids = urls.map(url => getResourceId(url, 'episode') ?? invalidResponse())
    return [...new Set(ids)]
}

export function getLocationId(url: string) {
    return getResourceId(url, 'location') ?? invalidResponse()
}

export function validateEpisode(item: Episode | undefined): asserts item is Episode {
    if (
        !item
        || typeof item.name !== 'string'
        || typeof item.episode !== 'string'
        || typeof item.air_date !== 'string'
    ) {
        invalidResponse()
    }
}

export function validateLocation(item: Location, id: number) {
    if (
        item?.id !== id
        || typeof item.name !== 'string'
        || typeof item.type !== 'string'
        || typeof item.dimension !== 'string'
    ) {
        invalidResponse()
    }
}
