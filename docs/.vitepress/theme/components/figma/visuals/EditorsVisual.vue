<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import { calendar, heart, lightbulb, rocket, sparkles, trophy } from '../../../../data/iconNodes';
import Card from '../../base/Card.vue';
import '../figma.css';

const slideItems = [
  { name: 'rocket', iconNode: rocket },
  { name: 'trophy', iconNode: trophy },
  { name: 'calendar', iconNode: calendar },
];

const stickies = [
  { name: 'lightbulb', iconNode: lightbulb, color: '#ffd966' },
  { name: 'heart', iconNode: heart, color: '#9fd4ff' },
];
</script>

<template>
  <Card
    class="figma-visual"
    aria-hidden="true"
  >
    <div class="editors">
      <div class="slides">
        <span class="editor-label">Slides</span>
        <div class="slide">
          <span class="slide-title">Roadmap</span>
          <div
            v-for="item in slideItems"
            :key="item.name"
            class="slide-item"
          >
            <Icon
              :iconNode="item.iconNode"
              :name="item.name"
              :size="18"
              class="slide-icon"
            />
            <span class="line" />
          </div>
        </div>
      </div>

      <div>
        <span class="editor-label">FigJam</span>
        <div class="stickies">
          <div
            v-for="sticky in stickies"
            :key="sticky.name"
            class="sticky"
            :style="{ backgroundColor: sticky.color }"
          >
            <Icon
              :iconNode="sticky.iconNode"
              :name="sticky.name"
              :size="18"
            />
            <span class="line" />
            <span class="line short" />
          </div>
        </div>
      </div>

      <div>
        <span class="editor-label">Buzz</span>
        <div class="post">
          <Icon
            :iconNode="sparkles"
            name="sparkles"
            :size="22"
          />
          <span class="post-title">New release</span>
          <span class="line" />
        </div>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.editors {
  display: grid;
  gap: 14px;
}

.editor-label {
  display: block;
  font-size: 11px;
  line-height: 20px;
  color: var(--vp-c-text-3);
}

.line {
  display: block;
  height: 6px;
  border-radius: 3px;
}

.slide {
  display: flex;
  flex-direction: column;
  gap: 10px;
  aspect-ratio: 16 / 10;
  padding: 16px;
  border-radius: 6px;
  outline: 1px solid var(--vp-c-divider);
  background-color: #fff;
}

html.dark .slide {
  background-color: #2a2a2e;
}

.slide-title {
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 700;
}

.slide-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slide-item .line {
  flex: 1;
  background-color: color-mix(in srgb, var(--vp-c-text-3) 45%, transparent);
}

.slide-icon {
  color: var(--sponsor-accent);
}

.stickies {
  display: flex;
  gap: 8px;
}

.sticky {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  aspect-ratio: 1;
  padding: 10px;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgb(0 0 0 / 0.2);
  color: #1b1b1f;
}

.sticky .line {
  background-color: rgb(0 0 0 / 0.13);
}

.sticky .line.short {
  width: 60%;
}

.post {
  display: grid;
  gap: 8px;
  padding: 14px;
  border-radius: 8px;
  background: linear-gradient(160deg, #f67373, #c75b54);
  color: #fff;
}

.post-title {
  font-size: 14px;
  font-weight: 700;
}

.post .line {
  width: 70%;
  background-color: rgb(255 255 255 / 0.4);
}

@media (min-width: 40rem) {
  .editors {
    grid-template-columns: 1.4fr 1fr;
  }

  .slides {
    grid-row: span 2;
  }
}
</style>
