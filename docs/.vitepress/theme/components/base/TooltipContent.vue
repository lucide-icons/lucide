<script setup lang="ts">
import { ref, toRef } from 'vue';
import { useFloating, offset, shift } from '@floating-ui/vue';

const props = defineProps<{
  reference: HTMLElement | null;
  title: string;
}>();

const tooltip = ref<HTMLElement | null>(null);
const { floatingStyles } = useFloating(toRef(props, 'reference'), tooltip, {
  middleware: [shift(), offset(8)],
  transform: false,
});
</script>

<template>
  <div
    ref="tooltip"
    class="tooltip"
    :style="floatingStyles"
  >
    {{ title }}
  </div>
</template>

<style scoped>
.tooltip {
  display: block;
  font-size: 12px;
  line-height: 20px;
  font-weight: 400;
  background: var(--vp-c-brand-dark);
  color: white;
  z-index: 99;
  white-space: nowrap;
  padding: 2px 8px;
  border-radius: 4px;
  box-shadow: var(--vp-shadow-1);
  pointer-events: none;
}

.tooltip-enter-active,
.tooltip-leave-active {
  transition: cubic-bezier(0.19, 1, 0.22, 1) 0.2s;
  transition-property: opacity, transform;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
