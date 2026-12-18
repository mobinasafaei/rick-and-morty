// Run after pnpm build with Google Chrome installed.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { startApp } from './start-app.mjs'

function fixture(req, res) {
    const url = new URL(req.url, 'http://localhost')
    const offset = (url.searchParams.has('name') ? 40 : 0) + (url.searchParams.get('page') === '2' ? 20 : 0)
    const results = Array.from({ length: 20 }, (_, i) => {
        const id = offset + i + 1
        return { id, name: 'Rick ' + id, image: '/img/' + id, status: 'Alive', species: 'Human', episode: [], location: { name: 'Earth', url: '' } }
    })
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(url.pathname === '/character/1' ? results[0] : { results, info: { pages: 2, count: 40 } }))
}

test('portrait loading', async t => {
    const base = await startApp(t, fixture)
    const browser = await chromium.launch({ channel: 'chrome' })
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(6000)
    const requests = []
    const failNext = new Set([2, 42])
    await page.route('**/img/*', route => {
        const id = Number(route.request().url().split('/').pop())
        requests.push(id)
        if (failNext.delete(id)) return route.fulfill({ status: 429 })
        return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="green"/></svg>' })
    })
    const response = await page.goto(base)
    const html = await response.text()
    assert.equal(html.match(/fetchpriority="high"/g)?.length, 1)
    assert.equal(html.match(/<img [^>]*loading="eager"/g)?.length, 4)
    const card = id => page.locator(`main article:has(a[href="/characters/${id}"])`)
    const portrait = id => card(id).locator('div').first()
    await portrait(2).getByText('R', { exact: true }).waitFor()
    assert.equal((await portrait(2).boundingBox()).height, (await portrait(1).boundingBox()).height)
    assert.equal(await portrait(1).evaluate(el => el.classList.contains('motion-safe:animate-pulse')), false)
    assert.equal(await portrait(9).evaluate(el => getComputedStyle(el).animationName), 'none')
    assert.deepEqual(requests.slice().sort(), [1, 2, 3, 4])

    const reload = page.getByRole('button', { name: 'Reload image for Rick 2', exact: true })
    await reload.click()
    await portrait(2).locator('img').waitFor()
    assert.equal(requests.filter(id => id === 2).length, 2)
    assert.equal(page.url(), base + '/')

    // Cross a row too quickly to activate it, then stay on a later row.
    await card(9).evaluate(el => el.scrollIntoView())
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => {
        document.querySelector('main article:has(a[href="/characters/15"])').scrollIntoView()
        resolve()
    }))))
    // Keep resetting the idle timer until the maximum wait activates the portrait.
    await page.evaluate(() => {
        window.scrollTimer = setInterval(() => window.dispatchEvent(new Event('scroll')), 25)
    })
    await portrait(15).locator('img').waitFor({ timeout: 2000 })
    await page.evaluate(() => clearInterval(window.scrollTimer))
    assert(!requests.includes(9))
    await page.setViewportSize({ width: 740, height: 360 })
    await card(9).evaluate(el => el.scrollIntoView())
    await portrait(9).locator('img').waitFor()

    await page.getByLabel('Next page').click()
    await card(21).waitFor()
    await page.evaluate(() => window.scrollTo(0, 0))
    await portrait(21).locator('img[loading="lazy"]').waitFor()
    assert(!requests.includes(31))
    assert.equal(await portrait(21).locator('img').getAttribute('fetchpriority'), null)

    await page.setViewportSize({ width: 1280, height: 740 })
    await page.getByRole('combobox').fill('Rick')
    const dropdown = page.getByRole('listbox')
    await dropdown.locator('img[src="/img/41"]').waitFor()
    await page.getByRole('button', { name: 'Reload failed images' }).click()
    await dropdown.locator('img[src="/img/42"]').waitFor()
    assert.equal(requests.filter(id => id === 41).length, 1)
    assert.equal(requests.filter(id => id === 42).length, 2)
    const options = dropdown.getByRole('option')
    assert.equal(await options.count(), 20)
    assert(!requests.includes(51))
    await dropdown.evaluate(el => { el.scrollTop = 720 })
    await dropdown.locator('img[src="/img/51"]').waitFor()

    await page.getByRole('combobox').press('ArrowDown')
    assert.equal(await options.nth(10).getAttribute('aria-selected'), 'true')
    await dropdown.evaluate(el => { el.scrollTop = el.scrollHeight })
    await options.nth(39).waitFor({ state: 'attached' })
    assert.equal(await options.count(), 40)
    assert.equal(await options.first().getAttribute('href'), '/characters/41')
    assert(!requests.includes(80))

    failNext.add(1)
    await page.goto(base + '/characters/1')
    await page.getByRole('button', { name: 'Reload image for Rick 1' }).press('Enter')
    await page.locator('header img[src="/img/1"][fetchpriority="high"]').waitFor()
})
