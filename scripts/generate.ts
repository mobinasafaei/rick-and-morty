import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { productionSiteUrl, siteOrigin } from '../app/core/utils/urls.ts'
import { collectUrls, sitemapXml } from './sitemap.ts'

const site = siteOrigin(process.env.NUXT_PUBLIC_SITE_URL ?? productionSiteUrl)
const base = process.env.NUXT_PUBLIC_API_BASE
if (!base) throw new Error('Set NUXT_PUBLIC_API_BASE in .env before generating the sitemap')

async function loadPage(page: number) {
    for (let attempt = 0; ; attempt++) {
        let response: Response
        const backoff = 1000 * 2 ** attempt
        try {
            response = await fetch(`${base}/character?page=${page}`, { signal: AbortSignal.timeout(30000) })
        } catch (error) {
            if (attempt >= 3) throw new Error(`Sitemap request failed on page ${page}`, { cause: error })
            await wait(backoff)
            continue
        }
        if (response.ok) return response.json()
        await response.body?.cancel()
        const retry = response.headers.get('retry-after') ?? ''
        const delay = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now()
        if (attempt >= 3 || (response.status !== 429 && response.status < 500) || delay > 120000) {
            throw new Error(`Sitemap page ${page}: HTTP ${response.status}. Retry-After: ${retry || 'unspecified'}`)
        }
        await wait(Math.max(backoff, delay || 0))
    }
}

const urls = await collectUrls(site, loadPage)
const xml = sitemapXml(urls)
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`

// Finish both writes before publishing either file. Roll back robots if the second rename fails.
const previous = await readFile('public/robots.txt').catch(error => {
    if (error.code !== 'ENOENT') throw error
})
const dir = await mkdtemp('public/.sitemap-')
try {
    await writeFile(`${dir}/sitemap.xml`, xml)
    await writeFile(`${dir}/robots.txt`, robots)
    await rename(`${dir}/robots.txt`, 'public/robots.txt')
    try {
        await rename(`${dir}/sitemap.xml`, 'public/sitemap.xml')
    } catch (error) {
        if (previous) await writeFile('public/robots.txt', previous)
        else await rm('public/robots.txt')
        throw error
    }
} finally {
    await rm(dir, { recursive: true, force: true })
}
console.log(`Generated public/sitemap.xml (${urls.size} URLs) and public/robots.txt for ${site}`)
