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
            apiBase: 'https://rickandmortyapi.com/api',
        },
    },
})
