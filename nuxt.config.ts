import { publicUrls } from './shared/publicUrls'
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
    hooks: {
        'build:before'() {
            publicUrls({ siteUrl: process.env.NUXT_PUBLIC_SITE_URL, apiBase: process.env.NUXT_PUBLIC_API_BASE })
        },
    },
    runtimeConfig: {
        public: {
            siteUrl: '',
            apiBase: '',
        },
    },
})
