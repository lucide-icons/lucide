<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import {
  bell,
  camera,
  coffee,
  eighthNotes,
  gift,
  globe,
  heart,
  house,
  leaf,
  rocket,
  star,
  sun,
} from '../../../../data/iconNodes';
import { useIconStyle } from '../../../composables/useIconStyle';
import FigmaCustomizer from '../FigmaCustomizer.vue';
import Card from '../../base/Card.vue';
import '../figma.css';

const icons = [
  { name: 'heart', iconNode: heart },
  { name: 'star', iconNode: star },
  { name: 'camera', iconNode: camera },
  { name: 'bell', iconNode: bell },
  { name: 'house', iconNode: house },
  { name: 'coffee', iconNode: coffee },
  { name: 'globe', iconNode: globe },
  { name: 'gift', iconNode: gift },
  { name: 'rocket', iconNode: rocket },
  { name: 'leaf', iconNode: leaf },
  { name: 'eighth-notes', iconNode: eighthNotes },
  { name: 'sun', iconNode: sun },
];

const { color, strokeWidth, size, nonScalingStroke, isCustomized, resetStyle } = useIconStyle();
color.value = '#f67373';
size.value = 32;
</script>

<template>
  <Card class="figma-visual customizer-visual">
    <div class="canvas">
      <span class="canvas-label">Card</span>
      <div
        class="icons"
        :style="{ color }"
      >
        <span
          v-for="(icon, index) in icons"
          :key="icon.name"
          class="icon"
          :class="{ selected: index === 0 }"
        >
          <Icon
            :iconNode="icon.iconNode"
            :name="icon.name"
            :size="size"
            :strokeWidth="strokeWidth"
            :nonScalingStroke="nonScalingStroke"
          />
        </span>
      </div>
    </div>

    <FigmaCustomizer
      v-model:color="color"
      v-model:strokeWidth="strokeWidth"
      v-model:size="size"
      v-model:nonScalingStroke="nonScalingStroke"
      class="figma-ui window"
      :isCustomized="isCustomized"
      @reset="resetStyle"
    />
  </Card>
</template>

<style scoped>
.customizer-visual {
  gap: 16px;
}

.canvas {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.canvas-label {
  font-size: 11px;
  line-height: 18px;
  color: var(--vp-c-text-2);
}

.icons {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 50px;
  place-items: center;
  padding: 11px 20px;
  border-radius: 6px;
  background-color: #fff;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.18);
  color: #1b1b1f;
}

.icon.selected {
  border-radius: 2px;
  outline: 1.5px solid #0d99ff;
  outline-offset: 4px;
}

.window {
  border-radius: 14px;
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.16);
}

html.dark .window {
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.3);
}

/* Stacked wherever the panel is too narrow for both, which includes the two column layout on tablets. */
@media (min-width: 40rem) and (max-width: 47.9988rem), (min-width: 64rem) {
  .customizer-visual {
    min-height: 430px;
  }

  .canvas {
    width: 58%;
  }

  .window {
    position: absolute;
    top: 24px;
    right: 20px;
    width: 212px;
  }
}
</style>
