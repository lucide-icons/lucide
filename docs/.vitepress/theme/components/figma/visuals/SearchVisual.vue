<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import {
  arrowBigRight,
  arrowDownRight,
  arrowDownUp,
  arrowRight,
  arrowRightFromLine,
  arrowRightLeft,
  arrowRightToLine,
  arrowUpRight,
  chevronDown,
  chevronsRight,
  circleArrowRight,
  cornerDownRight,
  moveRight,
  search,
  squareArrowRight,
  x,
} from '../../../../data/iconNodes';
import FigmaPanel from '../FigmaPanel.vue';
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
  <FigmaPanel
    class="search-visual"
    aria-hidden="true"
  >
    <div class="figma-ui window">
      <div class="figma-ui-toolbar">
        <div class="figma-ui-field query">
          <Icon
            :iconNode="search"
            name="search"
            :size="12"
          />
          <span>arrow right<span class="caret" /></span>
          <Icon
            :iconNode="x"
            name="x"
            :size="12"
            class="clear"
          />
        </div>
        <div class="figma-ui-sort">
          <Icon
            :iconNode="arrowDownUp"
            name="arrow-down-up"
            :size="12"
          />
          Relevance
          <Icon
            :iconNode="chevronDown"
            name="chevron-down"
            :size="12"
          />
        </div>
      </div>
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
  </FigmaPanel>
</template>

<style scoped>
.search-visual {
  padding: 20px;
}

.window {
  border-radius: 12px;
}

.query {
  flex: 1;
  box-shadow: inset 0 0 0 1px var(--vp-c-brand-3);
}

.caret {
  display: inline-block;
  width: 1px;
  height: 12px;
  margin-left: 6px;
  background-color: currentColor;
  vertical-align: -2px;
}

.clear {
  margin-left: auto;
}

.results {
  padding: 8px;
}
</style>
