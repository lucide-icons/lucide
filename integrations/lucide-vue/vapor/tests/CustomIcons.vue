<script setup vapor lang="ts">
import { ref } from 'vue';
import { Icon, createLucideIcon, type LucideIconNode } from '@lucide/vue/experimental/vapor';

const line: LucideIconNode[] = [['line', { x1: 1, x2: 23, y1: 1, y2: 23 }]];
const dot: LucideIconNode[] = [['circle', { cx: 12, cy: 12, r: 1 }]];
const Slash = createLucideIcon('CustomSlash', line);
const changed = ref(false);
</script>

<template>
  <Slash
    role="img"
    aria-labelledby="label"
    @click="changed = true"
  >
    <title id="label">Custom slash</title>
  </Slash>
  <Icon
    name="Custom"
    :icon-node="changed ? line : dot"
    size="1em"
    absolute-stroke-width
  />
</template>
