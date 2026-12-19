import { siteOrigin } from '~/core/utils/urls'
import { pageTitle, type PageSeo } from '../utils/seo'

export function useCharacterSeo(resolve: (site: string) => PageSeo) {
    const configured = useRuntimeConfig().public.siteUrl
    const site = siteOrigin(configured || useRequestURL().origin)
    const meta = computed(() => resolve(site))
    const socialTitle = () => pageTitle(meta.value.title)

    useSeoMeta({
        title: () => meta.value.title,
        description: () => meta.value.description,
        robots: () => meta.value.canonical ? undefined : 'noindex,follow',
        ogTitle: socialTitle,
        ogDescription: () => meta.value.description,
        ogType: 'website',
        ogUrl: () => meta.value.canonical,
        ogImage: () => meta.value.image,
        ogImageAlt: () => meta.value.imageAlt,
        twitterCard: 'summary',
        twitterTitle: socialTitle,
        twitterDescription: () => meta.value.description,
        twitterImage: () => meta.value.image,
        twitterImageAlt: () => meta.value.imageAlt,
    })

    useHead(() => {
        const { canonical, graph } = meta.value
        return {
            link: canonical ? [{ rel: 'canonical', href: canonical }] : [],
            script: graph ? [{
                type: 'application/ld+json',
                key: 'character-schema',
                innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c'),
            }] : [],
        }
    })
}
