import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'

const host = '127.0.0.1'

async function listen(server) {
    server.listen(0, host)
    await once(server, 'listening')
    return server.address().port
}

export async function startApp(t, fixture) {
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

    return `http://${host}:${port}`
}
