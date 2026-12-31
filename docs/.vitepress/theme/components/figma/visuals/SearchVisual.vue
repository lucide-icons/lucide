<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import {
  arrowBigRight,
  arrowDownRight,
  arrowRight,
  arrowRightFromLine,
  arrowRightLeft,
  arrowRightToLine,
  arrowUpRight,
  chevronsRight,
  circleArrowRight,
  cornerDownRight,
  moveRight,
  squareArrowRight,
} from '../../../../data/iconNodes';
import FigmaToolbar from '../FigmaToolbar.vue';
import Card from '../../base/Card.vue';
import '../figma.css';

const results = [
  { name: 'arrow-right', iconNode: arrowRight },
  { name: 'arrow-big-right', iconNode: arrowBigRight },
  { name: 'arrow-right-left', iconNode: arrowRightLeft },
  { name: 'arrow-right-from-line', iconNode: arrowRightFromLine },
  { name: 'arrow-right-to-line', iconNode: arrowRightToLine },
  { name: 'circle-arrow-right', iconNode: circleArrowRight },
  { name: 'square-arrow-right', iconNode: squareArrowRight },
  { name: 'move-right', iconNode: moveRight },
  { name: 'arrow-up-right', iconNode: arrowUpRight },
  { name: 'arrow-down-right', iconNode: arrowDownRight },
  { name: 'corner-down-right', iconNode: cornerDownRight },
  { name: 'chevrons-right', iconNode: chevronsRight },
];
</script>

<template>
  <Card
    class="figma-visual"
    aria-hidden="true"
  >
    <div class="figma-ui window">
      <FigmaToolbar query="arrow right" />
      <div class="figma-ui-grid results">
        <div class="figma-ui-heading">Best matches</div>
        <span
          v-for="(icon, index) in results"
          :key="icon.name"
          class="figma-ui-icon"
          :class="{ active: index === 0 }"
        >
          <Icon
            :iconNode="icon.iconNode"
            :name="icon.name"
          />
        </span>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.window {
  border-radius: 12px;
}

.results {
  padding: 8px;
}
</style>
