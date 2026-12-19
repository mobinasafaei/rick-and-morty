# Rick and Morty Character Explorer

A responsive, server-rendered character explorer built with Nuxt 4, Vue 3, TypeScript, and Tailwind CSS, using the [Rick and Morty API](https://rickandmortyapi.com/).

Developed as a front-end technical assignment for **Tabdeal Cryptocurrency Exchange**, based on the provided Figma designs.

The project focuses on responsive UI implementation, maintainable architecture, reliable API integration, server-side rendering, and a consistent user experience under different network conditions.

**[Live Demo](https://rick-and-morty-mobina-safaei.netlify.app/) · [API Documentation](https://rickandmortyapi.com/documentation)**

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Design Implementation](#design-implementation)
- [Project Architecture](#project-architecture)
- [Server-Side Rendering](#server-side-rendering)
- [API Integration](#api-integration)
- [Error Handling](#error-handling)
- [Performance Optimizations](#performance-optimizations)
- [SEO](#seo)
- [Accessibility](#accessibility)
- [Technical Decisions](#technical-decisions)
- [Testing and Verification](#testing-and-verification)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)
- [Acknowledgments](#acknowledgments)

---

## Features

### Character Directory

- Responsive character cards with portraits, names, species, and status indicators.
- API-driven pagination with numbered pages and navigation controls.
- Shareable URLs that preserve search queries and pagination.
- Loading skeletons, empty states, and recoverable error states.
- Individual image fallbacks and retry controls.

### Search & Autocomplete

- Search by name across the entire character dataset.
- Debounced suggestions with a 400 ms delay.
- Suggestions available after entering two characters.
- Infinite scrolling within search suggestions.
- Keyboard navigation and selection.
- Direct navigation to a selected character.
- View-all-results functionality.
- Cancellation of outdated requests.
- Search state synchronization with the URL.

### Character Details

- Character profile with portrait, name, species, and status.
- Episode appearances with titles, episode codes, and air dates.
- Last known location, including its type and dimension when available.
- Independent error handling for related resources.
- Responsive loading skeletons.
- Character-specific social sharing metadata.

The API does not provide a dedicated biography or residence history. The character description is therefore presented through available profile information, while the last known location represents the character's place of residence.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| [Nuxt 4](https://nuxt.com/) | Server-side rendering, routing, data fetching and metadata |
| [Vue 3](https://vuejs.org/) | Component-based UI and reactive state management |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe API models and application logic |
| [Tailwind CSS 4](https://tailwindcss.com/) | Responsive layouts and design tokens |
| [Nitro](https://nitro.build/) | Server endpoints and upstream API integration |
| [Vite](https://vite.dev/) | Development and production bundling |
| [Netlify](https://www.netlify.com/) | Deployment, SSR hosting and image delivery |
| [Figma MCP](https://www.figma.com/) | Design inspection and implementation reference |

---

## Getting Started

### Prerequisites

- Node.js 24
- pnpm

The Rick and Morty API does not require an API key.

### Installation

Clone the repository and install dependencies.

```bash
git clone https://github.com/mobinasafaei/rick-and-morty.git

cd rick-and-morty

pnpm install
```

### Environment Variables

Create a local environment file from the provided example.

```bash
cp .env.example .env
```

Configure the following variables.

```dotenv
NUXT_PUBLIC_SITE_URL=http://localhost:3000
NUXT_PUBLIC_API_BASE=https://rickandmortyapi.com/api
```

| Variable | Description |
|---|---|
| `NUXT_PUBLIC_SITE_URL` | Public site origin used for SEO metadata and URL generation |
| `NUXT_PUBLIC_API_BASE` | Base URL of the Rick and Morty REST API |

Both variables are public and must contain valid absolute URLs.

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production

```bash
pnpm build
pnpm preview
```

### Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production SSR build |
| `pnpm preview` | Preview the production build locally |
| `pnpm sitemap:generate` | Manually regenerate the sitemap and robots.txt |

---

## Design Implementation

### Figma Integration

I used **Figma MCP** during development to inspect the supplied design directly, extract layout specifications, and review component dimensions, typography, spacing, and color values.

The design included four reference frames.

| Screen | Reference width |
|---|---:|
| Character listing — Desktop | 1920px |
| Character listing — Mobile | 360px |
| Character details — Desktop | 1920px |
| Character details — Mobile | 360px |

The extracted design specifications were translated into reusable components and Tailwind CSS design tokens.

### Design System

- Centralized color tokens using Tailwind CSS `@theme`.
- Fourteen color values extracted from the supplied design.
- Self-hosted Rubik typography.
- Reusable components for pagination, search, feedback, and character information.
- Responsive spacing, typography, and container sizing.
- Consistent hover, focus, loading, and disabled states.
- CSS-based gradients and decorative elements.

### Responsive Layout

The supplied designs covered desktop and mobile layouts. Intermediate viewport sizes required additional layout decisions to maintain readability, consistent spacing, and usable component dimensions.

| Viewport | Character grid | Episode grid | Character profile |
|---|---:|---:|---|
| Below 640px | 1 column | 1 column | Stacked |
| 640–1023px | 2 columns | 2 columns | Stacked |
| 1024–1279px | 4 columns | 3 columns | Horizontal |
| 1280px and above | 4 columns | 4 columns | Horizontal |

Layouts were reviewed during development at multiple viewport widths, including 360px, 768px, 1024px, 1280px, 1366px, 1440px, and 1920px.

---

## Project Architecture

The project follows a **feature-based architecture**, keeping character-specific functionality together while separating reusable application utilities and UI components.

```text
├── app/
│   ├── assets/
│   │   ├── css/
│   │   └── icons/
│   ├── core/
│   │   ├── components/
│   │   ├── composables/
│   │   └── utils/
│   ├── features/
│   │   └── characters/
│   │       ├── components/
│   │       ├── composables/
│   │       ├── utils/
│   │       ├── character.ts
│   │       └── index.vue
│   ├── pages/
│   │   ├── index.vue
│   │   └── characters/
│   │       └── [id]/
│   │           └── [slug].vue
│   ├── app.vue
│   └── error.vue
├── server/
│   ├── api/
│   │   └── character/
│   └── utils/
├── shared/
├── scripts/
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── nuxt.config.ts
└── netlify.toml
```

### Separation of Concerns

| Directory | Responsibility |
|---|---|
| `pages/` | Route entry points, page composition and route validation |
| `features/` | Domain-specific components, types and application logic |
| `core/` | Reusable UI components, composables and utilities |
| `server/` | Internal API routes and upstream request handling |
| `shared/` | Utilities shared across application and standalone scripts |
| `scripts/` | Static sitemap generation |
| `assets/` | Stylesheets and application assets |
| `public/` | Static files served directly to the browser |

### Composables

Application logic is organized into composables with focused responsibilities.

| Composable | Responsibility |
|---|---|
| `useApi` | HTTP requests, cancellation, timeout and error handling |
| `useApiError` | API error state and rate-limit feedback |
| `useCharacters` | Character requests and related resource orchestration |
| `useCharacterSuggestions` | Autocomplete results, pagination and request cancellation |
| `useCharacterSeo` | Reactive metadata and structured data integration |

Runtime validation and response mapping are separated from request orchestration to keep the fetching logic maintainable.

---

## Server-Side Rendering

Both the character directory and character detail pages use Nuxt's server-side rendering.

Direct visits return HTML containing the requested character information and relevant metadata before JavaScript executes.

### Rendering Strategy

| Page | Implementation |
|---|---|
| Character directory | `useAsyncData` |
| Search results | Server-rendered data based on URL query parameters |
| Paginated results | Server-rendered data for the requested page |
| Character details | `useLazyAsyncData` |

Using `useLazyAsyncData` on the detail page allows client-side navigation to display a loading skeleton while retaining server-rendered content on direct visits.

### Request Lifecycle

```mermaid
flowchart TD
    A[Initial page request] --> B[Nuxt SSR]
    B --> C[Read route parameters]
    C --> D[Fetch API data]
    D --> E[Validate and transform response]
    E --> F[Render HTML and SEO metadata]
    F --> G[Send HTML and Nuxt payload]
    G --> H[Client hydration]
```

Nuxt transfers server-fetched data through its payload, allowing the client to reuse the initial response during hydration.

### URL-Driven State

The submitted search query and current page are stored in the URL.

```text
/
/?page=2
/?name=rick
/?name=rick&page=2
/characters/1/rick-sanchez
```

This supports:

- Shareable search results.
- Browser Back and Forward navigation.
- Refreshing without losing the current search.
- Server-rendered results for direct visits.

Temporary search input and autocomplete state remain local to the search component. Typing a new query updates suggestions without immediately replacing the submitted results.

The current state requirements are handled through Vue reactivity, Nuxt async data, and route parameters, keeping the application independent of an additional global state library.

---

## API Integration

The application consumes the [Rick and Morty REST API](https://rickandmortyapi.com/documentation).

API requests are centralized through reusable composables, with support for request cancellation, runtime validation, parallel fetching, and partial failure recovery.

<details>
<summary><strong>API Endpoints</strong></summary>

| Endpoint | Purpose |
|---|---|
| `/character?page={page}` | Paginated character directory |
| `/character?name={name}&page={page}` | Search and suggestions |
| `/character/{id}` | Character details |
| `/episode/{ids}` | Multiple episode records |
| `/location/{id}` | Location information |

</details>

<details>
<summary><strong>Selective Server-Side Proxying</strong></summary>

Some browser requests are routed through Nitro endpoints to improve error handling and preserve access to upstream HTTP status codes and rate-limit headers.

| Request | Destination |
|---|---|
| Initial server-rendered requests | External API |
| Unfiltered browser listing | External API |
| Browser search and autocomplete | Nitro API route |
| Client-side character lookup | Nitro API route |
| Episode and location requests | External API |

Server-rendered requests access the external API directly, avoiding an additional internal HTTP request.

The Nitro proxy preserves upstream response statuses and forwards `Retry-After` headers when available.

</details>

<details>
<summary><strong>Request Cancellation & Race Conditions</strong></summary>

Autocomplete requests use `AbortController` to cancel outdated requests when the search query changes.

Additional safeguards prevent stale responses from replacing newer suggestions and prevent overlapping pagination requests.

This is particularly important when users type quickly or change their search while a previous request is still pending.

</details>

<details>
<summary><strong>Episode Batching & Parallel Resource Fetching</strong></summary>

A character response contains individual episode URLs. Fetching each episode separately would introduce unnecessary network requests.

The application extracts and deduplicates episode IDs before requesting them through the API's batch endpoint.

```text
/episode/1,2,3,4,5
```

The response is mapped back to the original episode order.

Once the primary character record is available, episodes and location information are requested concurrently.

```mermaid
flowchart TD
    A[Fetch character] --> B[Validate character]
    B --> C[Fetch episodes in one batch]
    B --> D[Fetch location]
    C --> E[Promise.allSettled]
    D --> E
    E --> F[Render available character information]
```

Using `Promise.allSettled` allows each related resource to fail independently. A failed location request leaves the character profile and available episodes visible.

</details>

---

## Error Handling

Error handling is designed around the impact of each failure on the user.

Primary data failures receive page-level feedback, while secondary resource failures preserve available content and provide contextual recovery options.

<details>
<summary><strong>Error Scenarios & Recovery Strategies</strong></summary>

| Scenario | Application behavior |
|---|---|
| Character list request fails | Error feedback with retry action |
| Search returns no matches | Empty state with a clear-search action |
| Suggestions fail | Local feedback and retry |
| Pagination request fails | Previous successful results can be restored |
| Requested page is out of range | 404 with navigation to the first page |
| Invalid character ID | Page-not-found view |
| Character does not exist | Character-specific 404 feedback |
| Episode request fails | Character and location remain available |
| Location request fails | Character and episode information remain available |
| Location is unknown | Available location name or unknown state |
| Portrait fails to load | Character initial and independent image retry |
| Invalid API response | Controlled error response |
| Network timeout | Timeout feedback |
| Rate limit exceeded | Rate-limit feedback and retry countdown when available |
| Outdated search request | Request cancellation without unnecessary error feedback |

</details>

<details>
<summary><strong>Rate Limiting & Retry Strategy</strong></summary>

The external API can temporarily reject requests with HTTP `429`.

When a readable `Retry-After` header is available, the application interprets either the delay or HTTP date, displays a countdown, and temporarily disables the retry action.

Application requests use a 30-second timeout and avoid automatic retries to reduce unnecessary pressure on the upstream service.

</details>

<details>
<summary><strong>Runtime Response Validation</strong></summary>

TypeScript provides compile-time contracts, while runtime validation checks the actual API response before it reaches the UI.

Validation covers character records, pagination metadata, episode information, and location responses.

Malformed primary data is handled as an upstream service error.

</details>

<details>
<summary><strong>HTTP Status Handling</strong></summary>

| Status | Scenario |
|---|---|
| `200` | Successful requests and valid empty first-page searches |
| `404` | Missing characters, invalid character routes and unavailable result pages |
| `429` | Upstream rate-limit responses affecting primary data |
| `502` | Invalid primary API responses or network failures without an HTTP status |
| `504` | Primary request timeout |

Related resource failures are handled independently so that available character information can remain visible.

</details>

---

## Performance Optimizations

Performance improvements focus on reducing asset sizes, optimizing image delivery, and minimizing unnecessary network requests.

<details>
<summary><strong>Font Optimization</strong></summary>

Rubik is self-hosted to reduce dependency on external font services.

The original variable fonts were converted to WOFF2. A dedicated Latin subset was subsequently introduced to reduce the common font download while retaining broader character support through the full font.

| Optimization | Before | After | Reduction |
|---|---:|---:|---:|
| Rubik Regular — TTF to WOFF2 | 353.8 KB | 110.9 KB | 68.7% |
| Rubik Italic — TTF to WOFF2 | 348.9 KB | 115.3 KB | 67% |
| Upright WOFF2 to Latin subset | 110,860 B | 36,400 B | 67.2% |

The font configuration uses variable weights and `font-display: swap`.

</details>

<details>
<summary><strong>Logo Optimization</strong></summary>

The header logo was optimized through multiple format comparisons.

The final implementation uses a lossless WebP asset with an intrinsic resolution of 348 × 108 pixels, displayed at 116 × 36 pixels.

| Asset | File size |
|---|---:|
| Optimized SVG | 151,478 bytes |
| Final lossless WebP | 8,636 bytes |

The final asset is approximately **94.3% smaller** than the intermediate optimized SVG.

These measurements represent asset file sizes recorded during development and do not imply an equivalent improvement in page loading time.

</details>

<details>
<summary><strong>Character Image Optimization</strong></summary>

- Native lazy loading for offscreen portraits.
- Eager loading for the first four listing images.
- High fetch priority for the primary listing portrait and detail hero.
- Reserved image dimensions to reduce layout shifts.
- Independent image failure recovery.
- Smaller thumbnails for autocomplete suggestions.

</details>

<details>
<summary><strong>Netlify Image CDN & Caching</strong></summary>

Eligible character portraits are delivered through Netlify Image CDN in production.

Search suggestions request 96-pixel thumbnails to avoid downloading full-size portraits for small UI elements.

Sampled production image responses returned the following caching policy.

```http
Cache-Control: public, max-age=7776000, immutable
```

This permits browser caching for up to 90 days. The sampled CDN responses also indicated that the images were stored at the edge.

API proxy responses use `Cache-Control: no-store`, keeping their caching behavior independent from image delivery.

</details>

---

## SEO

Both pages include server-rendered metadata generated from the available page content.

- Dynamic page titles and meta descriptions.
- Absolute canonical URLs.
- Open Graph metadata and Twitter Cards.
- Character-specific social preview images.
- JSON-LD structured data.
- Semantic HTML and heading hierarchy.
- Crawlable internal links and pagination.
- Static XML sitemap and robots.txt.
- Indexing protection for Netlify deploy previews.

<details>
<summary><strong>URL Structure & Indexing Strategy</strong></summary>

Character URLs combine the API identifier with a readable slug.

```text
/characters/1/rick-sanchez
/characters/2/morty-smith
```

The numeric ID provides a stable lookup key, while the slug makes the URL descriptive and supports characters with identical names.

Canonical URLs are generated from the fetched character information.

| Route | Indexing | Sitemap |
|---|---|---|
| `/` | Index | Included |
| `/?page=2` | Index | Included |
| `/?page=1` | Canonical to homepage | Excluded |
| `/?name=rick` | Noindex | Excluded |
| `/?name=rick&page=2` | Noindex | Excluded |
| `/characters/1/rick-sanchez` | Index | Included |
| Incorrect character slug | Canonical to correct URL | Excluded |
| Nonexistent character | 404 | Excluded |

</details>

<details>
<summary><strong>Structured Data (JSON-LD)</strong></summary>

| Schema | Purpose |
|---|---|
| `WebSite` | Website identity |
| `CollectionPage` | Character directory |
| `ItemList` | Characters displayed on the current page |
| `WebPage` | Character detail page |
| `Person` | Character entity |
| `BreadcrumbList` | Navigation hierarchy |

Structured data is generated from available page information and included in the server-rendered HTML.

</details>

<details>
<summary><strong>Static Sitemap & Robots.txt</strong></summary>

The sitemap and robots.txt are maintained as version-controlled static assets.

The current sitemap snapshot contains **868 URLs**.

| URL category | Count |
|---|---:|
| Homepage | 1 |
| Additional pagination pages | 41 |
| Character detail pages | 826 |
| **Total** | **868** |

Because the character dataset changes infrequently, sitemap generation is kept independent of normal production builds. This avoids fetching the entire external dataset on every deployment.

Regenerate the files manually when the dataset, domain, or URL structure changes.

```bash
pnpm sitemap:generate
```

Use the production site origin when regenerating these files.

**[Sitemap](https://rick-and-morty-mobina-safaei.netlify.app/sitemap.xml) · [Robots.txt](https://rick-and-morty-mobina-safaei.netlify.app/robots.txt)**

</details>

---

## Accessibility

Accessibility considerations are integrated into shared components and page-level interactions.

- Semantic landmarks and descriptive headings.
- Keyboard-accessible links and controls.
- Visible focus indicators.
- Accessible form labels and button names.
- Combobox keyboard navigation.
- Active suggestion tracking through `aria-activedescendant`.
- Live regions for loading and feedback.
- Current-page indication through `aria-current`.
- Focus management after pagination.
- Reduced-motion support for loading animations.
- Meaningful image alternatives.

---

## Technical Decisions

Several implementation decisions were guided by the scope of the application and the behavior of the external API.

| Challenge | Selected approach | Reasoning |
|---|---|---|
| Preserving search and pagination | URL-driven state | Supports sharing, refresh and browser history |
| Rapid search input | Debouncing and request cancellation | Reduces unnecessary requests and prevents stale results |
| Multiple episode requests | Batch API endpoint | Reduces network requests |
| Independent resource failures | `Promise.allSettled` | Preserves successfully loaded information |
| Browser rate-limit visibility | Selective Nitro proxy | Preserves accessible HTTP status and retry information |
| Image loading complexity | Native lazy loading | Reduces custom scheduling and observer logic |
| State management | Vue reactivity and Nuxt async data | Covers the current application requirements |
| Build reliability | Manually generated static sitemap | Removes sitemap-related upstream requests from deployments |
| Reusable application logic | Feature-based composables and utilities | Keeps responsibilities focused and maintainable |

---

## Testing and Verification

Development included browser testing, production build checks, HTTP response inspection, and targeted regression checks.

The current repository does not include a maintained automated test suite.

---

## Deployment

The application is deployed on Netlify using the Nitro Netlify preset.

| Configuration | Value |
|---|---|
| Hosting | Netlify |
| Node.js | 24 |
| Build command | `pnpm build` |
| Publish directory | `dist` |
| Rendering | SSR |

Production environment configuration:

```dotenv
NUXT_PUBLIC_SITE_URL=https://rick-and-morty-mobina-safaei.netlify.app
NUXT_PUBLIC_API_BASE=https://rickandmortyapi.com/api
```

Both variables must be available to the build and SSR runtime.

Netlify deploy previews and branch deployments use `X-Robots-Tag: noindex` to prevent preview environments from being indexed.

---

## Known Limitations

- Application availability depends on the external Rick and Morty API.
- Upstream rate limits can affect character data and portrait delivery.
- Slow related-resource requests can increase server-rendering latency.
- Some direct browser requests remain subject to upstream CORS policies.
- The static sitemap requires manual regeneration when its contents change.

---

## Acknowledgments

- [Rick and Morty API](https://rickandmortyapi.com/) for character data, portraits, episodes, and locations.
- [Nuxt](https://nuxt.com/)
- [Vue.js](https://vuejs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Netlify](https://www.netlify.com/)
- The original Figma designs supplied as part of the Tabdeal front-end technical assignment.

---

Developed by [Mobina Safaei](https://github.com/mobinasafaei).
