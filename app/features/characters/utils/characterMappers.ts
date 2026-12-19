import { validateEpisode, validateLocation } from './characterValidators'

import type { Character, CharacterSummary, Episode, Location } from '../character'

export function toCharacterSummary(character: Character): CharacterSummary {
    const { id, name, image, status, species } = character

    return { id, name, image, status, species }
}

export function toEpisodes(data: Episode | Episode[], ids: number[]) {
    const episodes = Array.isArray(data) ? data : [data]
    const episodesById = new Map(episodes.map(item => [item?.id, item]))

    return ids.map(id => {
        const item = episodesById.get(id)
        validateEpisode(item)

        const { name, episode, air_date } = item
        return { id, name, episode, air_date }
    })
}

export function toLocation(item: Location, id: number) {
    validateLocation(item, id)

    const { name, type, dimension } = item
    return { name, type, dimension }
}
