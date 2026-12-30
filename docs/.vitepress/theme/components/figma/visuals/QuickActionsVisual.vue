<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import { search, sparkles, star } from '../../../../data/iconNodes';
import FigmaPanel from '../FigmaPanel.vue';

const options = [
  { name: 'search', iconNode: search },
  { name: 'sparkles', iconNode: sparkles },
  { name: 'star', iconNode: star },
];
</script>

<template>
  <FigmaPanel aria-hidden="true">
    <div class="quick-actions">
      <div class="input">
        <span class="chip">Lucide Icons</span>
        <span class="chip">Icon</span>
        s<span class="caret" />
      </div>
      <div
        v-for="(option, index) in options"
        :key="option.name"
        class="option"
        :class="{ active: index === 0 }"
      >
        <span class="thumbnail">
          <Icon
            :iconNode="option.iconNode"
            :name="option.name"
            :size="18"
          />
        </span>
        {{ option.name }}
      </div>
    </div>
  </FigmaPanel>
</template>

<style scoped>
.quick-actions {
  overflow: hidden;
  border-radius: 10px;
  background-color: #1e1e1e;
  box-shadow: 0 20px 40px -24px rgb(0 0 0 / 0.67);
  font-size: 13px;
  line-height: 21px;
  color: #e6e6e6;
}

.input {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid #3a3a3a;
}

.chip {
  padding: 2px 6px;
  border-radius: 4px;
  background-color: #3a3a3a;
}

.caret {
  width: 1px;
  height: 16px;
  margin-left: -6px;
  background-color: #0d99ff;
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
}

.option.active {
  background-color: #0d99ff;
  color: #fff;
}

.thumbnail {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background-color: #fff;
  color: #191919;
}
</style>
