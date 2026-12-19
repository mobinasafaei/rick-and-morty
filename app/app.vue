<script setup lang="ts">
import Header from "~/core/components/Header.vue";
import { pageTitle, siteName } from '~/features/characters/utils/seo'

useHead({
  titleTemplate: pageTitle,
})
useSeoMeta({ ogSiteName: siteName, ogLocale: 'en_US' })
</script>

<template>
  <div class="overflow-x-clip">
    <div class="page-container">
      <Header />
      <NuxtPage />
    </div>
  </div>
</template>
