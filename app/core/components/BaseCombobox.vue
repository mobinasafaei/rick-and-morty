<template>
  <div ref="root" class="relative flex min-w-0 gap-4 p-4" @keydown.esc.prevent="close">
    <BaseInput
      v-model="model"
      v-bind="$attrs"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-activedescendant="activeOptionId"
      @keydown="handleKey"
      @click="requestOpen"
    />
    <slot name="actions" />
    <div
      v-if="open"
      class="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-input bg-background shadow-xl"
    >
      <div
        :id="listId"
        ref="listViewport"
        role="listbox"
        :aria-label="listLabel"
        :aria-busy="pending"
        class="max-h-[min(45dvh,360px)] overflow-y-auto overscroll-contain"
        @scroll="onScroll"
      >
        <slot name="options" :get-option-props="getOptionProps" />
      </div>
      <div role="status" class="text-center text-sm">
        <slot v-if="failed" name="error" />
        <slot v-else-if="pending" name="loading" />
        <slot v-else-if="!items.length" name="empty" />
      </div>
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends { id: string | number }">
import BaseInput from './BaseInput.vue'

defineOptions({ inheritAttrs: false })
const model = defineModel<string>({ required: true })
const props = defineProps<{
  open: boolean
  items: T[]
  listLabel: string
  rowHeight: number
  count?: number
  pending?: boolean
  failed?: boolean
}>()
const emit = defineEmits<{
  open: []
  close: []
  select: [item: T]
  'load-more': []
}>()

const root = useTemplateRef<HTMLElement>('root')
const listViewport = useTemplateRef<HTMLElement>('listViewport')
const listId = useId()
const loadMoreThresholdRows = 3
const activeIndex = ref(-1)
const activeOption = computed(() => props.items[activeIndex.value])
const activeOptionId = computed(() => activeOption.value ? optionId(activeOption.value) : undefined)

function optionId(item: T) {
  return `${listId}-${item.id}`
}

function getOptionProps(item: T, index: number) {
  return {
    id: optionId(item),
    role: 'option',
    tabindex: -1,
    'aria-selected': activeIndex.value === index,
    'aria-posinset': index + 1,
    'aria-setsize': props.count ?? -1,
    style: { height: props.rowHeight + 'px' },
  }
}

watch(() => props.items[0]?.id, () => { activeIndex.value = -1 })
watch(() => props.open, () => { activeIndex.value = -1 })

function close() {
  emit('close')
}

function requestOpen() {
  if (!props.open) emit('open')
}

function dismissOutside(event: Event) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close()
}

onMounted(() => {
  document.addEventListener('pointerdown', dismissOutside)
  document.addEventListener('focusin', dismissOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', dismissOutside)
  document.removeEventListener('focusin', dismissOutside)
})

function handleKey(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (props.open) moveActiveOption(event.key === 'ArrowDown' ? 1 : -1)
    else requestOpen()
  } else if (event.key === 'Enter' && props.open && activeOption.value) {
    event.preventDefault()
    const item = activeOption.value
    close()
    emit('select', item)
  }
}

function onScroll() {
  const viewport = listViewport.value
  if (!viewport) return
  const { scrollTop, clientHeight, scrollHeight } = viewport
  const viewportBottom = scrollTop + clientHeight

  const activeOptionTop = activeIndex.value * props.rowHeight
  const activeOptionBottom = activeOptionTop + props.rowHeight
  const isActiveOptionOutsideViewport =
    activeOptionTop >= viewportBottom || activeOptionBottom <= scrollTop

  if (isActiveOptionOutsideViewport) {
    activeIndex.value = -1
  }

  const remainingHeight = scrollHeight - viewportBottom
  const isNearBottom = remainingHeight <= loadMoreThresholdRows * props.rowHeight

  if (isNearBottom && !props.failed && !props.pending) {
    emit('load-more')
  }
}

function scrollActiveOptionIntoView(viewport: HTMLElement) {
  const optionTop = activeIndex.value * props.rowHeight
  const optionBottom = optionTop + props.rowHeight
  const viewportBottom = viewport.scrollTop + viewport.clientHeight

  if (optionTop < viewport.scrollTop) {
    viewport.scrollTop = optionTop
  } else if (optionBottom > viewportBottom) {
    viewport.scrollTop = optionBottom - viewport.clientHeight
  }
}

function moveActiveOption(direction: 1 | -1) {
  const viewport = listViewport.value
  if (!viewport || !props.items.length) return

  const hasActiveOption = activeIndex.value >= 0
  const nextIndex = hasActiveOption
    ? activeIndex.value + direction
    : Math.ceil(viewport.scrollTop / props.rowHeight)

  activeIndex.value = Math.max(0, Math.min(nextIndex, props.items.length - 1))
  scrollActiveOptionIntoView(viewport)
  onScroll()
}
</script>
