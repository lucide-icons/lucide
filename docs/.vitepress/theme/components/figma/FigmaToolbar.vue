<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import { arrowDownUp, chevronDown, search, x } from '../../../data/iconNodes';
import './figma.css';

defineProps<{
  placeholder?: string;
  query?: string;
}>();
</script>

<template>
  <div class="figma-ui-toolbar">
    <slot />
    <div
      class="field"
      :class="{ active: query }"
    >
      <Icon
        :iconNode="search"
        name="search"
        :size="12"
      />
      <template v-if="query">
        <span>{{ query }}<span class="caret" /></span>
        <Icon
          :iconNode="x"
          name="x"
          :size="12"
          class="clear"
        />
      </template>
      <span
        v-else
        class="placeholder"
        >{{ placeholder }}</span
      >
    </div>
    <div class="sort">
      <Icon
        :iconNode="arrowDownUp"
        name="arrow-down-up"
        :size="12"
      />
      <span class="sort-label">Relevance</span>
      <Icon
        :iconNode="chevronDown"
        name="chevron-down"
        :size="12"
      />
    </div>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 24px;
  padding: 0 6px;
  border-radius: 5px;
  background-color: var(--figma-ui-field);
  white-space: nowrap;
}

.field.active {
  box-shadow: inset 0 0 0 1px var(--vp-c-brand-3);
}

.field svg {
  flex: none;
  color: var(--figma-ui-text-2);
}

.placeholder {
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--figma-ui-text-2);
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

.sort {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--figma-ui-border);
  border-radius: 5px;
  font-weight: 500;
}

@media (max-width: 29.9988rem) {
  .sort-label {
    overflow: hidden;
    max-width: 28px;
    text-overflow: ellipsis;
  }
}
</style>
