import { useApi } from '~/core/composables/useApi'
import { getRateLimit } from '~/core/utils/getRateLimit'
import { unwrapResult } from '~/core/utils/unwrapResult'
import { toCharacterSummary, toEpisodes, toLocation } from '../utils/characterMappers'
import { getEpisodeIds, getLocationId, validateCharacter, validateCharactersResponse } from '../utils/characterValidators'

import type {
    Character,
    CharacterDetails,
    CharacterQuery,
    CharactersResponse,
    Episode,
    Location,
} from '../character'

export const useCharacters = () => {
    const api = useApi()
    const characterApi = import.meta.client ? useApi('/api') : api

    async function fetchCharacters(
        query: CharacterQuery,
        signal: AbortSignal,
    ) {
        const request = query.name ? characterApi : api
        const data = await request<CharactersResponse>('/character', signal, { ...query })

        validateCharactersResponse(data)

        const { count, pages: totalPages } = data.info

        return {
            info: { count, pages: totalPages },
            results: data.results.map(toCharacterSummary),
        }
    }

    async function fetchEpisodes(urls: string[], signal: AbortSignal) {
        const ids = getEpisodeIds(urls)
        if (!ids.length) return []

        const data = await api<Episode | Episode[]>(
            `/episode/${ids.join(',')}`,
            signal,
        )

        return toEpisodes(data, ids)
    }

    async function fetchLocation(url: string, signal: AbortSignal) {
        if (url === '') return null

        const id = getLocationId(url)
        const location = await api<Location>(`/location/${id}`, signal)

        return toLocation(location, id)
    }

    async function fetchCharacterDetails(
        id: number,
        signal: AbortSignal,
    ): Promise<CharacterDetails> {
        const character = await characterApi<Character>(`/character/${id}`, signal)

        validateCharacter(character, id)

        const [episodesResult, locationResult] = await Promise.allSettled([
            fetchEpisodes(character.episode, signal),
            fetchLocation(character.location?.url, signal),
        ])

        signal.throwIfAborted()

        const episodes = unwrapResult(episodesResult, [])
        const location = unwrapResult(locationResult, null)

        return {
            character: toCharacterSummary(character),
            locationName: character.location?.name,
            episodes: episodes.data,
            location: location.data,
            episodesFailed: episodes.failed,
            locationFailed: location.failed,
            relatedResourcesRateLimit: getRateLimit(episodes.error, location.error),
        }
    }

    return {
        fetchCharacters,
        fetchCharacterDetails,
    }
}
