import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { siteOrigin } from '../shared/urls.ts'

const site = siteOrigin(process.env.NUXT_PUBLIC_SITE_URL ?? '')
const server = siteOrigin(process.argv[2] ?? '')
const rick = '/characters/1/rick-sanchez'
const morty = '/characters/2/morty-smith'

async function request(path: string, status = 200) {
    const response = await fetch(server + path, { redirect: 'manual', headers: { accept: 'text/html' } })
    assert.equal(response.status, status, path)
    return response.text()
}

const xml = await request('/sitemap.xml')
const robots = await request('/robots.txt')
assert.equal(xml, await readFile('.output/public/sitemap.xml', 'utf8'))
assert.equal(robots, await readFile('.output/public/robots.txt', 'utf8'))
assert.ok(robots.includes('Sitemap: ' + site + '/sitemap.xml'))
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]!)
assert.equal(new Set(urls).size, urls.length)
for (const url of urls) {
    assert.equal(new URL(url).origin, site)
    assert.match(url.slice(site.length), /^\/(?:\?page=(?:[2-9]|[1-9]\d+)|characters\/[1-9]\d*\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/)
}

async function check(path: string, canonical?: string, status = 200) {
    const html = await request(path, status)
    const head = html.split('</head>')[0]!
    const links = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)]
    const schemas = [...head.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    assert.equal(links.length, canonical ? 1 : 0, path)
    assert.equal(schemas.length, links.length)
    assert.equal(head.includes('name="robots" content="noindex,follow"'), !canonical, path)
    assert.equal((head.match(/<title>[^<]+<\/title>/g) ?? []).length, 1)
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1)
    if (canonical) {
        const url = site + canonical
        assert.equal(links[0]?.[1], url)
        assert.ok(urls.includes(url))
        assert.ok(head.includes(`property="og:url" content="${url}"`))
        const graph = JSON.parse(schemas[0]![1]!)['@graph']
        assert.ok(graph.some((node: { url?: string }) => node.url === url))
        const fields = ['description', 'og:title', 'og:description', 'og:type', 'og:url', 'og:site_name',
            'og:locale', 'twitter:title', 'twitter:description', 'twitter:card']
        if (canonical.startsWith('/characters/')) {
            fields.push('og:image', 'og:image:alt', 'twitter:image', 'twitter:image:alt')
            assert.ok(head.includes(canonical === rick ? 'Rick Sanchez' : 'Morty Smith'))
        } else {
            assert.ok(html.includes('href="/?page=2"'))
            assert.ok(html.includes('href="/characters/'))
            assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1)
        }
        for (const field of fields) assert.equal(head.split(`"${field}" content="`).length, 2, field)
    }
    for (const link of html.matchAll(/href="(\/characters\/[^"]+)"/g)) assert.ok(urls.includes(site + link[1]))
    console.log(status, path, canonical ?? 'noindex')
}

await check('/', '/')
await check('/?page=1', '/')
await check('/?name=&utm_source=test&page=2', '/?page=2')
await check('/?page=2', '/?page=2')
await check('/?name=rick')
await check('/?name=rick&page=2')
await check(rick, rick)
await check(morty, morty)
await check('/characters/1/incorrect-slug', rick)
for (const path of ['/characters/1', '/characters/abc/invalid', '/characters/999999/nonexistent', '/?page=99999']) {
    await check(path, undefined, 404)
}
