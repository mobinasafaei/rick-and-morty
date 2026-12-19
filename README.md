# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Production SEO and URL migration

Set `NUXT_PUBLIC_API_BASE` in your local `.env` and Netlify environment using the value in `.env.example`. The app and manual sitemap generator share this API endpoint. Use `NUXT_PUBLIC_SITE_URL` to override the production site origin.

### Regenerate the static sitemap and robots.txt

With Node 24, run `pnpm sitemap:generate` when the character roster, names, URL format or domain changes. The command checks the complete API dataset before replacing the files. Review and commit `public/sitemap.xml` and `public/robots.txt` together.

Development, startup and `pnpm build` use the existing public files without regenerating them.

Netlify deploy previews and branch deploys receive an X-Robots-Tag noindex header. Use an equivalent header or access control for preview hosts outside Netlify. Leave the production context set to production. Verify the deployed origin in the canonical links and robots.txt, then submit /sitemap.xml in Search Console.

Character links require both ID and slug. Old ID-only links return 404 by design. Update external links where possible. A stale slug still renders the character and points to the current canonical URL.

### Regression checks

Run `pnpm test` for offline tests. For production HTML checks, export the same site URL used at build time, start the Node build with `node .output/server/index.mjs`, then run `node tests/http.ts http://127.0.0.1:3000`. These checks use the server's configured API and can fail during upstream outages or rate limiting.
