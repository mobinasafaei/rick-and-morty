import { test } from 'node:test'
import assert from 'node:assert/strict'
import { characterPath, listingCanonical, listingPath, siteOrigin, slugify, validId } from '../shared/urls.ts'
import { collectUrls, sitemapXml } from '../scripts/sitemap.ts'

const site = siteOrigin('https://characters.test/')
const rick = { id: 1, name: 'Rick Sanchez' }
const morty = { id: 2, name: 'Morty Smith' }

test('character URLs normalize names deterministically', () => {
    assert.equal(characterPath(rick), '/characters/1/rick-sanchez')
    assert.equal(characterPath(morty), '/characters/2/morty-smith')
    assert.equal(slugify("  Héllo --- Mr. O’Neil's & Co.! "), 'hello-mr-oneils-co')
    assert.equal(slugify(' ... % / '), 'character')
})

test('only positive safe decimal IDs are accepted', () => {
    assert.ok(validId('1'))
    for (const id of ['0', '01', '-1', '1e3', 'abc', '1.2', '9007199254740992', ['1']]) {
        assert.ok(!validId(id))
    }
    assert.throws(() => characterPath({ ...rick, id: -1 }))
})

test('listing canonical excludes searches and redundant parameters', () => {
    assert.equal(listingCanonical(site, 1, ' '), site + '/')
    assert.equal(listingCanonical(site, 2), site + '/?page=2')
    assert.equal(listingCanonical(site, 2, 'rick'), undefined)
    assert.equal(listingPath(2, 'Rick & Morty'), '/?name=Rick+%26+Morty&page=2')
    assert.throws(() => siteOrigin(''))
    assert.throws(() => siteOrigin(site + '/path'))
})

test('sitemap follows pagination, deduplicates results and detects missing data', async () => {
    const info = { pages: 2, count: 2 }
    const urls = await collectUrls(site, async page => ({ info, results: page === 1 ? [rick] : [rick, morty] }))
    assert.deepEqual([...urls], ['/', characterPath(rick), '/?page=2', characterPath(morty)].map(path => site + path))
    await assert.rejects(collectUrls(site, async () => ({ info, results: [rick] })), /Incomplete/)
    assert.match(sitemapXml(new Set([site + '/<&>"\''])), /&lt;&amp;&gt;&quot;&apos;/)
})
