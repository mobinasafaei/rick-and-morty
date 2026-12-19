import { productionSiteUrl } from './app/core/utils/urls'
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
    app: {
        head: {
            htmlAttrs: {
                lang: 'en',
            },
        },
    },
    ssr: true,
    routeRules: ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT ?? '')
        ? { '/**': { headers: { 'X-Robots-Tag': 'noindex' } } }
        : {},
    appConfig: { netlifyAvatars: process.env.NETLIFY_AVATARS === "true" },
    compatibilityDate: '2025-07-15',
    devtools: {enabled: true},
    css: ['~/assets/css/main.css'],
    vite: {
        plugins: [
            tailwindcss(),
        ],
    },
    runtimeConfig: {
        public: {
            siteUrl: process.env.NUXT_PUBLIC_SITE_URL || productionSiteUrl,
            apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
        },
    },
})
