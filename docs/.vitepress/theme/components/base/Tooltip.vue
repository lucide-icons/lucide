<script setup lang="ts">
import { ref } from 'vue';
import TooltipContent from './TooltipContent.vue';

defineProps<{
  title: string;
}>();

const reference = ref<HTMLElement | null>(null);
// Positioning forces a layout, so with a tooltip on every icon in the grid it has to wait for a hover
const isOpen = ref(false);
</script>

<template>
  <span
    ref="reference"
    class="reference"
    @mouseenter="isOpen = true"
    @mouseleave="isOpen = false"
  >
    <slot />
  </span>
  <Transition name="tooltip">
    <TooltipContent
      v-if="isOpen"
      :reference="reference"
      :title="title"
    />
  </Transition>
</template>
