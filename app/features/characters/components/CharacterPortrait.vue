<template>
  <div class="overflow-hidden rounded-lg">
    <img
      v-if="src && !failed"
      ref="image"
      :src="src"
      :loading="lazy ? 'lazy' : 'eager'"
      :decoding="lazy ? 'async' : undefined"
      alt=""
      class="size-full object-cover"
      @error="failed = true"
    >
    <span v-else aria-hidden="true" class="grid size-full place-items-center text-4xl font-medium">
      {{ name.trim().charAt(0) }}
    </span>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ src?: string, name: string, lazy?: boolean }>()
const image = useTemplateRef('image')
const failed = ref(false)

watch(() => props.src, () => { failed.value = false })
onMounted(() => {
  // The image may have failed before hydration attached the error listener.
  if (image.value?.complete && !image.value.naturalWidth) failed.value = true
})
</script>
