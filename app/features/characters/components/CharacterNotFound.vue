<template>
  <section class="flex flex-col items-center py-12 text-center sm:py-20">
    <p class="text-primary text-8xl leading-none font-bold sm:text-9xl">404</p>
    <h1 class="mt-4 text-xl font-medium sm:text-2xl">Character not found</h1>
    <NuxtLink
      to="/"
      class="mt-8 inline-flex h-12 items-center rounded-sm bg-primary px-5 font-medium text-primary-foreground
             transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      Show all characters
    </NuxtLink>
  </section>
</template>
