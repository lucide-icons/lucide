<script setup vapor>
import { useIconAttrs } from './useLucideIcon';

defineOptions({ inheritAttrs: false });
const props = defineProps(['icon']);
const icon = useIconAttrs(() => props.icon);

// Stable per-position symbols cannot collide with caller-supplied string or number keys.
const positions = [];
const shapeKey = (key, index) => key ?? (positions[index] ??= Symbol());
</script>

<template>
  <svg
    v-bind="icon.svgAttrs"
    :class="$attrs.class"
  >
    <!-- Native branches for Lucide's seven shapes avoid resolving global components by name. -->
    <template
      v-for="([tag, attributes], index) in icon.children"
      :key="shapeKey(attributes.key, index)"
    >
      <path
        v-if="tag === 'path'"
        v-bind="attributes"
      />
      <line
        v-else-if="tag === 'line'"
        v-bind="attributes"
      />
      <polygon
        v-else-if="tag === 'polygon'"
        v-bind="attributes"
      />
      <polyline
        v-else-if="tag === 'polyline'"
        v-bind="attributes"
      />
      <circle
        v-else-if="tag === 'circle'"
        v-bind="attributes"
      />
      <ellipse
        v-else-if="tag === 'ellipse'"
        v-bind="attributes"
      />
      <rect
        v-else-if="tag === 'rect'"
        v-bind="attributes"
      />
    </template>
    <slot />
  </svg>
</template>
