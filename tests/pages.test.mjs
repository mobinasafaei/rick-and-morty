// Run after pnpm build with node --test tests/pages.test.mjs
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'

const host = '127.0.0.1'
const character = {
    id: 1, name: 'Rick', created: 'UNUSED_CHARACTER_DATE', species: 'Human', status: 'Alive',
    episode: ['/episode/1'], location: { name: 'Earth', url: '/location/2' },
}

function fixture(req, res) {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost')
    function send(status, data = { error: 'PRIVATE_UPSTREAM_ERROR' }) {
        res.writeHead(status, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(data))
    }
    switch (pathname) {
        case '/character':
            if (searchParams.get('page') === '99') return send(404)
            switch (searchParams.get('name')) {
                case 'missing': return send(404)
                case 'broken': return send(200, {})
                case 'down': return send(500)
                case 'busy': return send(503)
                default: return send(200, { results: [character], info: { pages: 1 } })
            }
        case '/character/1': return send(200, character)
        case '/character/2': return send(200, { ...character, id: 2, episode: [null] })
        case '/character/3': return send(200, { ...character, id: 3, location: { url: '/episode/2' } })
        case '/character/4': return send(200, { ...character, id: 4, location: { name: 'Earth', url: '/location/99' } })
        case '/episode/1': return send(200, { id: 1, name: 'Pilot', characters: ['UNUSED_CAST_URL'], episode: 'S01E01', air_date: 'Today' })
        case '/location/2': return send(200, { id: 2, name: 'Earth', residents: ['UNUSED_RESIDENT_URL'], type: 'Planet', dimension: 'C-137' })
        default: return send(404)
    }
}

async function listen(server) {
    server.listen(0, host)
    await once(server, 'listening')
    return server.address().port
}

test('production page responses', { timeout: 30000 }, async t => {
    const api = createServer(fixture)
    const apiPort = await listen(api)
    t.after(() => api.close())
    const socket = createServer()
    const port = await listen(socket)
    socket.close()
    await once(socket, 'close')
    const app = spawn(process.execPath, ['.output/server/index.mjs'], {
        env: {
            ...process.env, NITRO_HOST: host, NITRO_PORT: String(port),
            NUXT_PUBLIC_API_BASE: `http://${host}:${apiPort}`,
        },
        stdio: ['ignore', 'pipe', 'inherit'],
    })
    t.after(() => { app.kill() })
    await once(app.stdout, 'data', { signal: AbortSignal.timeout(10000) })

    for (const [path, status, ...messages] of [
        ['/', 200, 'href="/characters/1"', 'Rick'],
        ['/?name=missing', 200, 'No characters found', 'Clear search'],
        ['/?name=Rick&page=99', 200, 'Show first page'],
        ['/?name=broken', 502, 'Failed to load characters', 'Try again'],
        ['/?name=down', 500, 'Failed to load characters'],
        ['/?name=busy', 503, 'Failed to load characters'],
        ['/characters/1', 200, 'Rick', 'Pilot', 'C-137'],
        ['/characters/2', 200, 'Episode information is unavailable', 'C-137'],
        ['/characters/3', 200, 'Pilot', 'Last known location: Unknown', 'Residence details are unavailable'],
        ['/characters/4', 200, 'Pilot', 'Last known location: Earth', 'Residence details are unavailable'],
        ['/characters/404', 404, 'Character not found'],
    ]) {
        await t.test(path, async () => {
            const response = await fetch(`http://${host}:${port}${path}`)
            const html = await response.text()
            assert.equal(response.status, status)
            assert(!html.includes('PRIVATE_UPSTREAM_ERROR'))
            assert.doesNotMatch(html, /UNUSED_CHARACTER_DATE|UNUSED_CAST_URL|UNUSED_RESIDENT_URL/)
            const markup = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1]
            assert(markup, 'Expected server-rendered page content')
            for (const message of messages) assert(markup.includes(message), message)
        })
    }
})
