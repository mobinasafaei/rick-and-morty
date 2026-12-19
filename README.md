# Rick and Morty Character Explorer

**[Open the live demo](https://rick-and-morty-mobina-safaei.netlify.app)**

Browse the Rick and Morty cast, search by name, and open a character to see their episode appearances and last known location. Nuxt renders both the directory and character pages on the server, so a shared link opens with its own content and metadata.

The route examples below describe the current repository. The live demo may still use older, ID-only character links.

[Getting started](#getting-started) · [Architecture](#architecture) · [Data fetching and recovery](#data-fetching-and-recovery) · [SEO](#seo) · [Testing](#testing) · [Deployment](#deployment)

## Features

- **Browse** a responsive grid of portraits, names, species and status labels. Use numbered links or jump to the first, previous, next or last page.
- **Search the full directory** by name. Type at least two characters and pause for 400 ms to see suggestions. Scroll for more matches, use the arrow keys and Enter to open a character, or press Escape to dismiss the list.
- **Share a search** with its page number, such as `/?name=rick&page=2`. Choose **View all results** to apply the search. Clearing an active search restores the full directory on page one.
- **Explore a character** at a URL such as `/characters/1/rick-sanchez`. Episode cards show the title, season and episode code, and air date. The location card shows the last known place, its type and dimension when available.
- **Recover from interruptions** with loading skeletons, actions for empty results, retry controls and a countdown when the API supplies a retry time. Failed portraits show the character’s initial and can be reloaded separately.

## Getting started

Use **Node.js 24** to match Netlify and run the TypeScript sitemap script directly. Use **pnpm** with the checked-in lockfile. No API key is required.

From the repository root, run `pnpm install`. Create or update `.env` in the same directory with the full API base URL.

```dotenv
NUXT_PUBLIC_API_BASE=https://rickandmortyapi.com/api
```

| Variable | Requirement | Purpose |
| --- | --- | --- |
| `NUXT_PUBLIC_API_BASE` | Required | REST endpoint shared by the app, server routes and sitemap generator. Use the value above without a trailing slash. |
| `NUXT_PUBLIC_SITE_URL` | Optional | Absolute site origin for metadata and sitemap URLs. Defaults to `https://rick-and-morty-mobina-safaei.netlify.app`. |

**If using [.env.example](.env.example)**, fill in `NUXT_PUBLIC_API_BASE` as shown above and remove the empty site URL line. The sitemap generator accepts an omitted site URL but rejects an empty string. Set an explicit origin without a path when deploying to another domain.

Run `pnpm dev` and open [localhost:3000](http://localhost:3000). To preview a production build locally, run `pnpm build` followed by `pnpm preview`.

### Available scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Nuxt in development mode. |
| `pnpm build` | Build the client and SSR server for production. |
| `pnpm preview` | Serve the local production build. |
| `pnpm generate` | Prerender static output. The full application requires server routes for browser searches and character lookups. |
| `pnpm sitemap:generate` | Refresh the tracked sitemap and robots files from the API. |
| `pnpm postinstall` | Prepare Nuxt types and generated files. Runs automatically after installation. |

## Tech stack

| Technology | Role |
| --- | --- |
| Nuxt 4 and Nitro | Server rendering, data loading, metadata and same-origin API routes |
| Vue 3 and Vue Router | Components, reactive state, navigation and query parameters |
| TypeScript | Character models, component contracts and sitemap tooling |
| Tailwind CSS 4 and Vite | Responsive layouts, theme tokens and asset bundling |
| Netlify | SSR hosting and image delivery |

## Architecture

```text
app/
  pages/                 Route entry points, ID validation and error boundaries
  features/characters/   Directory and detail views, UI, types, composables and utilities
  core/
    components/          Shared controls, combobox, pagination and error feedback
    composables/         HTTP client, error handling, retry timers and URL pagination
    utils/               URL builders, page ranges and rate-limit helpers
  assets/                Global styles and SVG icons
server/
  api/character/         Search and single-character endpoints
  utils/                 Upstream request and response handling
scripts/                 Sitemap collection, validation and file generation
public/                  Fonts, logo, robots.txt and sitemap.xml
```

### State and rendering

The URL holds the submitted name and page. The search component keeps the draft and debounced suggestion query local. Editing a nonempty draft leaves the grid unchanged until submission, which resets the page in the same navigation. Refresh, Back and Forward can reconstruct the results without a separate store.

The directory uses `useAsyncData` keyed by page and name. Details use `useLazyAsyncData` keyed by ID. Nuxt can reuse the server payload during hydration while client-side navigation to a character can show a skeleton immediately.

The [pagination helper](app/core/utils/getPaginationItems.ts) keeps both endpoints visible around a moving window of page numbers. The main grid uses links so each page has a URL. Suggestions load incrementally so users can keep typing without leaving the field.

### API boundaries

[useCharacters](app/features/characters/composables/useCharacters.ts) coordinates requests. [Validators](app/features/characters/utils/characterValidators.ts) check required fields, IDs and pagination at runtime. [Mappers](app/features/characters/utils/characterMappers.ts) keep the fields the UI renders, reducing the data Nuxt serializes into the page.

## Data fetching and recovery

| Request | Destination |
| --- | --- |
| Server rendering, including full reloads | Directly to the Rick and Morty API |
| Browser suggestions and submitted name searches | `/api/character?name=rick&page=1` through Nitro |
| Browser lookup of a single character | `/api/character/1` through Nitro |
| Browser requests for unfiltered pages, episodes and locations | Directly to the external API |

Some upstream 429 responses omit CORS headers, so browser code may see only a network error. The [Nitro proxy](server/utils/fetchCharacterApi.ts) preserves the HTTP status and forwards `Retry-After` on errors. It disables caching. Server rendering can read those headers directly and avoids the extra hop.

**Search cancellation.** [useCharacterSuggestions](app/features/characters/composables/useCharacterSuggestions.ts) aborts the previous request with `AbortController` when the query changes or the component unmounts. It checks the signal before applying results, errors or loading state, so a late response cannot overwrite newer suggestions. A pending guard prevents overlapping page loads.

**Partial results.** Once the character is available, the app requests deduplicated episode IDs in one batch and fetches the last known location in parallel. `Promise.allSettled` preserves successful sections if the other request fails. The mapper restores episode order. The character’s own location name provides a fallback when fuller details are unavailable.

**Retries.** App requests have a 30-second timeout and no automatic retries. A readable 429 with a valid `Retry-After` delay or date disables retry until the deadline. Refreshing a character reloads the full record and related sections, trading extra requests for a single recovery path. If pagination fails with a service error, the grid can restore the last successful page for the same search and identify it in the alert.

| Direct page request | Expected HTTP behavior |
| --- | --- |
| First page of a search with no matches | 200 with a clear-search action |
| Out-of-range results page | 404 with a button labeled **Show first page** |
| Invalid or missing character | 404 with a way back to the directory |
| Invalid primary response or network failure without a status | 502 |
| App request timeout for primary data | 504 |

## SEO

The server renders dynamic titles, descriptions, Open Graph tags and Twitter summary cards. Character pages include the portrait when a valid image URL is available.

- **Directory pages** have individual canonical URLs. Page one resolves to `/`. JSON-LD describes the collection and its linked items, with a `WebSite` entry on the first page.
- **Search results** use `noindex,follow` and omit the canonical link and JSON-LD. This keeps arbitrary name queries out of the index while preserving links to characters.
- **Character pages** use the ID for lookup and a name slug for readability. A stale slug still renders and points to the current canonical URL. ID-only routes return 404. JSON-LD describes the page, character and breadcrumb trail.

### Maintaining the sitemap

[public/sitemap.xml](public/sitemap.xml) lists unfiltered directory pages and characters. [public/robots.txt](public/robots.txt) points crawlers to the sitemap. Both files are version-controlled, so normal builds and startup can serve them without fetching the entire roster.

When characters are added, removed or renamed, or when the domain or URL format changes, run the following with the intended production origin.

```bash
pnpm sitemap:generate
```

The [generator](scripts/generate.ts) reads every API page and [checks](scripts/sitemap.ts) pagination consistency, conflicting character URLs and the final unique character count before replacing the files. Review and commit both outputs together.

## Accessibility and performance

- Each view has a main landmark and a page heading. Status labels accompany color indicators. Pagination has named links, visible focus styles and a current-page indicator. Page changes focus the results and scroll to the top.
- The [combobox](app/core/components/BaseCombobox.vue) keeps focus in the input and identifies the active option with `aria-activedescendant`. Live regions announce loading and feedback. Skeleton animations respect reduced-motion preferences.
- Square portrait containers reserve space while images load. The first four grid images load eagerly. The first portrait and detail hero receive high fetch priority. Remaining cards and suggestion thumbnails use native lazy loading.
- Netlify Image CDN serves eligible avatars and requests 96-pixel thumbnails for suggestions. Local development uses the original images. A WebP logo and a self-hosted Latin subset of Rubik reduce initial asset sizes.

## Testing

The repository currently has no automated test suite or test script. After building and starting the local preview, use these manual regression checks.

| Check | Expected result |
| --- | --- |
| Inspect the document response for `/?name=rick&page=2` and `/characters/1/rick-sanchez` | The HTML contains results or character content inside `<main>` before JavaScript runs. Only the detail page has a canonical link in this pair. |
| Type `rick`, then change to `morty` while the first request is pending | Suggestions match the latest query. Arrow keys move the selection, Escape dismisses it and Enter opens a selected character. |
| Submit `rick`, change pages, reload, go Back and clear the input | The URL and results stay in sync. Clearing returns to the unfiltered first page. |
| Reload `/characters/1/old-name`, `/characters/1` and `/?page=99999` | The first points to the current canonical slug. The other two return HTTP 404. |
| Block `*/episode/*` in browser developer tools and open a character from the grid | The character and available location remain visible. Unblock the request and choose **Refresh character** to recover. |

## Deployment

[netlify.toml](netlify.toml) sets Node.js 24, the Nitro `netlify` preset, `pnpm build` and the `dist` publish directory. It enables `NETLIFY_AVATARS` and restricts remote image URLs to the API’s avatar pattern.

Set `NUXT_PUBLIC_API_BASE` in Netlify and override the site origin if needed. After deployment, compare the canonical origin with `/robots.txt` and `/sitemap.xml`. Submit the production sitemap in Search Console.

[Nuxt configuration](nuxt.config.ts) adds `X-Robots-Tag: noindex` to route responses for Netlify’s `deploy-preview` and `branch-deploy` contexts. Configure equivalent protection for previews hosted elsewhere.

## Known limitations

- Direct visits depend on upstream availability. SSR waits for related requests to settle, so a slow episode or location response can delay the initial HTML.
- Direct browser requests can still encounter CORS restrictions. Portrait requests can be rate-limited independently of character data.
- The static sitemap reflects the last successful regeneration. Changes to the live directory can appear before its URLs are updated.

## Acknowledgments

[The Rick and Morty API](https://rickandmortyapi.com/documentation) provides character data, portraits, episodes and locations. The interface uses the locally bundled [Rubik typeface](public/fonts/Rubik/README.txt).
