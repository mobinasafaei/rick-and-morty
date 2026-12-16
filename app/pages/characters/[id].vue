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
import CharacterDetails from '~/features/characters/CharacterDetails.vue'

definePageMeta({
  validate({ params }) {
    return typeof params.id === 'string' && /^[1-9]\d*$/.test(params.id) && Number.isSafeInteger(Number(params.id))
  },
})

const route = useRoute()
</script>
