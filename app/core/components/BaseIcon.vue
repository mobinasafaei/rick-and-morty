<template>
  <span
    aria-hidden="true"
    class="inline-block shrink-0 align-middle bg-current mask-contain mask-center mask-no-repeat"
    :style="iconStyle"
  />
</template>

<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { icons, type IconName } from '~/core/constants/icons'

const { name, size = 24 } = defineProps<{
  name: IconName
  size?: number
}>()

const iconStyle = computed<CSSProperties>(() => ({
  width: `${size}px`,
  height: `${size}px`,
  maskImage: `url("${icons[name]}")`,
}))
</script>
