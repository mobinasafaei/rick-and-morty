<template>
  <NuxtErrorBoundary :key="String(route.params.id)">
    <CharacterDetails :id="Number(route.params.id)" />
    <template #error="{ clearError }">
      <main role="alert">
        <p>Unable to display this character.</p>
        <button class="text-primary underline" @click="clearError()">Try again</button>
      </main>
    </template>
  </NuxtErrorBoundary>
</template>

<script setup lang="ts">
import { validId } from '~/core/utils/urls'
import CharacterDetails from '~/features/characters/CharacterDetails.vue'

definePageMeta({
  validate({ params }) {
    return validId(params.id)
  },
})

const route = useRoute()
</script>
