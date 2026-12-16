export interface ResourceReference {
    name: string
    url: string
}

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown'

export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown'

export interface Character {
    id: number
    name: string
    status: CharacterStatus
    species: string
    type: string
    gender: CharacterGender
    origin: ResourceReference
    location: ResourceReference
    image: string
    episode: string[]
    url: string
    created: string
}

export interface Episode {
    id: number
    name: string
    air_date: string
    episode: string
    characters: string[]
    url: string
    created: string
}

export interface Location {
    id: number
    name: string
    type: string
    dimension: string
    residents: string[]
    url: string
    created: string
}

export interface CharacterDetails {
    character: Character
    episodes: Episode[]
    location: Location | null
    episodesFailed: boolean
    locationFailed: boolean
}

export interface CharacterQuery {
    page?: number
    name?: string
}

export interface PaginationInfo {
    count: number
    pages: number
    next: string | null
    prev: string | null
}

export interface CharactersResponse {
    info: PaginationInfo
    results: Character[]
}
