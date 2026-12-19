export default defineEventHandler(async event => {
    const id = getRouterParam(event, 'id')
    if (!id || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid character ID' })
    }

    return fetchCharacterApi(event, `/character/${id}`)
})
