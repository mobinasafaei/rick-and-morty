<script setup lang="ts">
import Header from "~/core/components/Header.vue";
</script>

<template>
  <div class="overflow-x-clip">
    <div class="page-container" :class="{ 'xl:px-16 xl:max-w-[1736px]': $route.path === '/' }">
      <Header />
      <NuxtPage />
    </div>
  </div>
</template>
