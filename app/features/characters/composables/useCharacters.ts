import { getRateLimit } from '~/core/utils/getRateLimit'
import { useApi } from '~/core/composables/useApi'
import type { Character, CharacterDetails, CharacterQuery, CharacterSummary, CharactersResponse, Episode, Location } from '../character'
import { getResourceId } from '../utils/getResourceId'

function invalidResponse(): never {
    throw createError({ statusCode: 502, statusMessage: 'Invalid character service response' })
}

function validCharacter(item: Character) {
    return Number.isSafeInteger(item?.id) && item.id > 0 && typeof item.name === 'string'
        && item.name.trim().length > 0 && typeof item.species === 'string'
        && ['Alive', 'Dead', 'unknown'].includes(item.status)
}

function toSummary({ id, name, image, status, species }: Character): CharacterSummary {
    return { id, name, image, status, species }
}

export const useCharacters = () => {
    const get = useApi()
    const getCharacter = import.meta.client ? useApi('/api') : get

    async function fetchAllCharacters(query: CharacterQuery, signal: AbortSignal) {
        const request = query.name ? getCharacter : get
        const data = await request<CharactersResponse>('/character', signal, { ...query })
        if (!Array.isArray(data?.results) || !data.results.every(validCharacter)
            || !Number.isSafeInteger(data.info?.pages) || data.info.pages < (data.results.length ? 1 : 0)) {
            invalidResponse()
        }
        const { count, pages } = data.info
        return { info: { count, pages }, results: data.results.map(toSummary) }
    }

    async function fetchEpisodes(urls: string[], signal: AbortSignal) {
        if (!Array.isArray(urls)) invalidResponse()
        if (!urls.length) return []

        const ids = [...new Set(urls.map(url => getResourceId(url, 'episode') ?? invalidResponse()))]
        const data = await get<Episode | Episode[]>(`/episode/${ids.join(',')}`, signal)
        const items = Array.isArray(data) ? data : [data]
        const byId = new Map(items.map(item => [item?.id, item]))
        return ids.map(id => {
            const episode = byId.get(id)
            if (!episode || typeof episode.name !== 'string' || typeof episode.episode !== 'string'
                || typeof episode.air_date !== 'string') invalidResponse()
            const { name, episode: code, air_date } = episode
            return { id, name, episode: code, air_date }
        })
    }

    async function fetchLocation(url: string, signal: AbortSignal) {
        if (url === '') return null
        const id = getResourceId(url, 'location') ?? invalidResponse()
        const item = await get<Location>(`/location/${id}`, signal)
        if (item?.id !== id || typeof item.name !== 'string'
            || typeof item.type !== 'string' || typeof item.dimension !== 'string') invalidResponse()
        const { name, type, dimension } = item
        return { name, type, dimension }
    }

    async function fetchCharacterDetails(id: number, signal: AbortSignal): Promise<CharacterDetails> {
        const character = await getCharacter<Character>(`/character/${id}`, signal)
        if (!validCharacter(character) || character.id !== id) invalidResponse()

        const [episodes, location] = await Promise.allSettled([
            fetchEpisodes(character.episode, signal),
            fetchLocation(character.location?.url, signal),
        ])
        signal.throwIfAborted()
        return {
            character: toSummary(character),
            locationName: character.location?.name,
            episodes: episodes.status === 'fulfilled' ? episodes.value : [],
            location: location.status === 'fulfilled' ? location.value : null,
            relatedResourcesRateLimit: getRateLimit(
                episodes.status === 'rejected' ? episodes.reason : undefined,
                location.status === 'rejected' ? location.reason : undefined,
            ),
            episodesFailed: episodes.status === 'rejected',
            locationFailed: location.status === 'rejected',
        }
    }

    return { fetchAllCharacters, fetchCharacterDetails }
}
