export default defineEventHandler(event => {
    const { name, page = '1' } = getQuery(event)
    if (typeof name !== 'string' || !name.trim() || typeof page !== 'string'
        || !/^[1-9]\d*$/.test(page) || !Number.isSafeInteger(Number(page))) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid character search' })
    }

    return fetchCharacterApi(event, '/character', { name: name.trim(), page: Number(page) })
})
