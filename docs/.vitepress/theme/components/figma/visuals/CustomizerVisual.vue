<script setup lang="ts">
import { ref } from 'vue';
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
import FigmaCustomizer from '../FigmaCustomizer.vue';
import FigmaPanel from '../FigmaPanel.vue';

const DEFAULTS = { color: '#f67373', strokeWidth: 2, size: 32, nonScalingStroke: false };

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

const style = ref({ ...DEFAULTS });
</script>

<template>
  <FigmaPanel class="customizer-visual">
    <div class="card">
      <span class="card-label">Card</span>
      <div
        class="icons"
        :style="{ color: style.color || undefined }"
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
            :size="style.size"
            :strokeWidth="style.strokeWidth"
            :nonScalingStroke="style.nonScalingStroke"
          />
        </span>
      </div>
    </div>

    <FigmaCustomizer
      v-model:color="style.color"
      v-model:strokeWidth="style.strokeWidth"
      v-model:size="style.size"
      v-model:nonScalingStroke="style.nonScalingStroke"
      class="figma-ui window"
      @reset="style = { ...DEFAULTS }"
    />
  </FigmaPanel>
</template>

<style scoped>
.customizer-visual {
  gap: 16px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.card-label {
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
    height: 340px;
    overflow: clip;
  }

  .card {
    width: 58%;
  }

  .window {
    position: absolute;
    top: 28px;
    right: 20px;
    width: 212px;
  }

  /* The panel cuts these off, so keep them out of the tab order as well. */
  .window :deep(.toggle),
  .window :deep(.reset) {
    visibility: hidden;
  }
}
</style>
